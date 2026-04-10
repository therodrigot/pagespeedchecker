<?php
require_once __DIR__ . '/db.php';

// Create URLs table
$db->exec("CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL UNIQUE,
    frequency TEXT NOT NULL DEFAULT 'daily', -- 'daily', 'weekly'
    last_checked DATETIME DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)");

// Create results table
$db->exec("CREATE TABLE IF NOT EXISTS pagespeed_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url_id INTEGER NOT NULL,
    strategy TEXT NOT NULL, -- 'desktop' or 'mobile'
    performance_score REAL,
    accessibility_score REAL,
    best_practices_score REAL,
    seo_score REAL,
    checked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
)");

echo "Database initialized successfully.\n";
