<?php
header('Content-Type: application/json');
require_once '../config/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

if (($_SERVER['REQUEST_METHOD'] ?? 'POST') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

$userId = (int) $_SESSION['user_id'];

try {
    $stmt = $pdo->prepare("
        UPDATE users
        SET warning_acknowledged = 1
        WHERE id = ?
    ");
    $stmt->execute([$userId]);

    echo json_encode([
        'success' => true,
        'message' => 'Warning acknowledged.'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to acknowledge warning.']);
}