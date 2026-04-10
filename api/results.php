<?php
header('Content-Type: application/json');
require_once dirname(__DIR__) . '/db.php';

$urlId = $_GET['url_id'] ?? null;

if (!$urlId) {
    http_response_code(400);
    echo json_encode(['error' => 'url_id is required']);
    exit;
}

try {
    $stmt = $db->prepare("SELECT * FROM pagespeed_results WHERE url_id = ? ORDER BY checked_at ASC");
    $stmt->execute([$urlId]);
    $results = $stmt->fetchAll();
    
    echo json_encode($results);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch results']);
}
