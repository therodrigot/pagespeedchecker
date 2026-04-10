<?php
header('Content-Type: application/json');
require_once dirname(__DIR__) . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // List URLs
    $stmt = $db->query("SELECT * FROM urls ORDER BY created_at DESC");
    $urls = $stmt->fetchAll();
    
    // Fetch latest results for each URL
    foreach ($urls as &$url) {
        $stmt = $db->prepare("SELECT * FROM pagespeed_results WHERE url_id = ? AND strategy = 'desktop' ORDER BY checked_at DESC LIMIT 1");
        $stmt->execute([$url['id']]);
        $url['latest_desktop'] = $stmt->fetch();
        
        $stmt = $db->prepare("SELECT * FROM pagespeed_results WHERE url_id = ? AND strategy = 'mobile' ORDER BY checked_at DESC LIMIT 1");
        $stmt->execute([$url['id']]);
        $url['latest_mobile'] = $stmt->fetch();
    }
    
    echo json_encode($urls);
    exit;
}

if ($method === 'POST') {
    // Add new URL
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['url'])) {
        http_response_code(400);
        echo json_encode(['error' => 'URL is required']);
        exit;
    }
    
    $url = filter_var($data['url'], FILTER_VALIDATE_URL);
    if (!$url) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid URL']);
        exit;
    }
    
    $frequency = $data['frequency'] ?? 'daily';
    
    try {
        $stmt = $db->prepare("INSERT INTO urls (url, frequency) VALUES (?, ?)");
        $stmt->execute([$url, $frequency]);
        echo json_encode(['success' => true, 'id' => $db->lastInsertId()]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to insert URL. It might already exist.']);
    }
    exit;
}

if ($method === 'DELETE') {
    // Delete URL
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID is required']);
        exit;
    }
    
    try {
        $stmt = $db->prepare("DELETE FROM urls WHERE id = ?");
        $stmt->execute([$data['id']]);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete URL.']);
    }
    exit;
}
