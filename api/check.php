<?php
header('Content-Type: application/json');
set_time_limit(180);
require_once dirname(__DIR__) . '/db.php';

$postData = json_decode(file_get_contents('php://input'), true);
$urlId = $postData['id'] ?? null;

if (!$urlId) {
    http_response_code(400);
    echo json_encode(['error' => 'URL ID is required']);
    exit;
}

// Fetch url
$stmt = $db->prepare("SELECT * FROM urls WHERE id = ?");
$stmt->execute([$urlId]);
$urlRecord = $stmt->fetch();

if (!$urlRecord) {
    http_response_code(404);
    echo json_encode(['error' => 'URL not found']);
    exit;
}

function fetchPageSpeed($url, $strategy) {
    $apiUrl = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=" . urlencode($url) . "&strategy=" . $strategy . "&category=performance&category=accessibility&category=best-practices&category=seo&key=" . API_KEY;
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_TIMEOUT, 120); // Set timeout
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode !== 200) {
        return null;
    }
    
    $data = json_decode($response, true);
    if (!isset($data['lighthouseResult']['categories'])) {
        return null;
    }
    
    $categories = $data['lighthouseResult']['categories'];
    
    return [
        'performance' => isset($categories['performance']['score']) ? $categories['performance']['score'] * 100 : null,
        'accessibility' => isset($categories['accessibility']['score']) ? $categories['accessibility']['score'] * 100 : null,
        'best_practices' => isset($categories['best-practices']['score']) ? $categories['best-practices']['score'] * 100 : null,
        'seo' => isset($categories['seo']['score']) ? $categories['seo']['score'] * 100 : null,
    ];
}

$reqStrategy = $postData['strategy'] ?? null;
$strategies = $reqStrategy ? [$reqStrategy] : ['desktop', 'mobile'];

$success = false;
foreach ($strategies as $strategy) {
    $metrics = fetchPageSpeed($urlRecord['url'], $strategy);
    
    if ($metrics) {
        $insertStmt = $db->prepare("
            INSERT INTO pagespeed_results (url_id, strategy, performance_score, accessibility_score, best_practices_score, seo_score)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $insertStmt->execute([
            $urlRecord['id'],
            $strategy,
            $metrics['performance'],
            $metrics['accessibility'],
            $metrics['best_practices'],
            $metrics['seo']
        ]);
        $success = true;
    }
}

if ($success) {
    $updateStmt = $db->prepare("UPDATE urls SET last_checked = CURRENT_TIMESTAMP WHERE id = ?");
    $updateStmt->execute([$urlRecord['id']]);
    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to retrieve metrics from PageSpeed Insights.']);
}
