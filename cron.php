<?php
require_once __DIR__ . '/db.php';

echo "Starting PageSpeed Checker Cron...\n";

// Fetch URLs that need to be checked
// "daily" -> older than 24 hours
// "weekly" -> older than 7 days
// OR last_checked is NULL
$stmt = $db->query("
    SELECT * FROM urls 
    WHERE last_checked IS NULL 
    OR (frequency = 'daily' AND last_checked <= datetime('now', '-1 day'))
    OR (frequency = 'weekly' AND last_checked <= datetime('now', '-7 days'))
");
$urls = $stmt->fetchAll();

if (empty($urls)) {
    echo "No URLs need checking right now.\n";
    exit;
}

function fetchPageSpeed($url, $strategy) {
    $apiUrl = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=" . urlencode($url) . "&strategy=" . $strategy . "&category=performance&category=accessibility&category=best-practices&category=seo&key=" . API_KEY;
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode !== 200) {
        $err = isset($response) ? substr($response, 0, 500) : 'Unknown error';
        echo "    API Request failed (HTTP " . $httpCode . "): " . $err . "\n";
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

foreach ($urls as $urlRecord) {
    echo "Checking URL: {$urlRecord['url']}\n";
    
    foreach (['desktop', 'mobile'] as $strategy) {
        echo "  Strategy: {$strategy}...\n";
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
            echo "    Metrics recorded successfully.\n";
        } else {
            echo "    Failed to fetch metrics.\n";
        }
        
        sleep(2); // Sleep to respect API rate limits somewhat
    }
    
    $updateStmt = $db->prepare("UPDATE urls SET last_checked = CURRENT_TIMESTAMP WHERE id = ?");
    $updateStmt->execute([$urlRecord['id']]);
}

echo "Cron completed.\n";
