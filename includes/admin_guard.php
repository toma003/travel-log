<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function require_admin(bool $json = false): array
{
    global $pdo;

    if (!isset($_SESSION['user_id'])) {
        if ($json) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            exit();
        }
        header('Location: login.php');
        exit();
    }

    $userId = (int) $_SESSION['user_id'];
    $stmt = $pdo->prepare("SELECT id, full_name, email, role FROM users WHERE id = ? LIMIT 1");
    $stmt->execute([$userId]);
    $adminUser = $stmt->fetch(PDO::FETCH_ASSOC);

    $dbRole = strtolower((string) ($adminUser['role'] ?? 'user'));
    $_SESSION['role'] = $dbRole;

    if (!$adminUser || $dbRole !== 'admin') {
        if ($json) {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['success' => false, 'message' => 'Forbidden: Admin access required.']);
            exit();
        }
        header('Location: dashboard.php');
        exit();
    }

    if (empty($_SESSION['user_name']) && !empty($adminUser['full_name'])) {
        $_SESSION['user_name'] = $adminUser['full_name'];
    }

    return $adminUser;
}