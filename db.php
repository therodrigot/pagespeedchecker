<?php
require_once __DIR__ . '/config.php';

try {
    $db = new PDO('sqlite:' . DB_PATH);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    // Explicitly enable foreign keys for SQLite
    $db->exec('PRAGMA foreign_keys = ON;');
} catch (PDOException $e) {
    die("Database Connection failed: " . $e->getMessage());
}
