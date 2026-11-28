<?php
header('Content-Type: application/json');
require_once '../config/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET') {
        $memory_id = filter_var($_GET['memory_id'] ?? 0, FILTER_VALIDATE_INT);
        if (!$memory_id || $memory_id <= 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid memory ID.']);
            exit();
        }

        $memStmt = $pdo->prepare("SELECT id, user_id FROM memories WHERE id = ? AND visibility = 'public' LIMIT 1");
        $memStmt->execute([$memory_id]);
        $memRow = $memStmt->fetch(PDO::FETCH_ASSOC);
        if (!$memRow) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Public memory not found.']);
            exit();
        }
        $storyAuthorId = (int) $memRow['user_id'];

        $stmt = $pdo->prepare("
            SELECT
                c.id,
                c.memory_id,
                c.user_id,
                c.parent_comment_id,
                c.body,
                c.created_at,
                u.full_name AS author_name,
                u.avatar_path AS author_avatar
            FROM memory_comments c
            INNER JOIN users u ON u.id = c.user_id
            WHERE c.memory_id = ?
            ORDER BY c.id ASC
        ");
        $stmt->execute([$memory_id]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $topLevel = [];
        $byId = [];

        foreach ($rows as $row) {
            $item = [
                'id'                => (int) $row['id'],
                'memory_id'         => (int) $row['memory_id'],
                'user_id'           => (int) $row['user_id'],
                'parent_comment_id' => $row['parent_comment_id'] !== null ? (int) $row['parent_comment_id'] : null,
                'body'              => $row['body'],
                'created_at'        => $row['created_at'],
                'author_name'       => $row['author_name'] ?: 'Explorer',
                'author_avatar'     => $row['author_avatar'] ?: '',
                'replies'           => []
            ];
            $byId[$item['id']] = $item;
        }

        foreach ($byId as $id => $item) {
            if ($item['parent_comment_id'] === null) {
                $topLevel[$id] = $item;
            } elseif (isset($topLevel[$item['parent_comment_id']])) {
                $topLevel[$item['parent_comment_id']]['replies'][] = $item;
            }
        }

        echo json_encode([
            'success'         => true,
            'memory_id'       => $memory_id,
            'story_author_id' => $storyAuthorId,
            'comments'        => array_values($topLevel),
            'comment_count'   => count($rows)
        ]);
        exit();
    }

    if ($method === 'POST') {
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Please log in to comment.']);
            exit();
        }

        $user_id = (int) $_SESSION['user_id'];
        $input = json_decode(file_get_contents('php://input'), true);
        $rawInput = is_array($input) ? $input : $_POST;

        $memory_id = filter_var($rawInput['memory_id'] ?? 0, FILTER_VALIDATE_INT);
        $parent_id_raw = $rawInput['parent_comment_id'] ?? null;
        $parent_comment_id = ($parent_id_raw !== null && $parent_id_raw !== '')
            ? filter_var($parent_id_raw, FILTER_VALIDATE_INT)
            : null;
        $body = trim((string) ($rawInput['body'] ?? ''));

        if (!$memory_id || $memory_id <= 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid memory ID.']);
            exit();
        }

        if ($body === '') {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Comment cannot be empty.']);
            exit();
        }

        if (mb_strlen($body) > 600) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Comment must be 600 characters or fewer.']);
            exit();
        }

        $memStmt = $pdo->prepare("SELECT id, user_id FROM memories WHERE id = ? AND visibility = 'public' LIMIT 1");
        $memStmt->execute([$memory_id]);
        $memRow = $memStmt->fetch(PDO::FETCH_ASSOC);
        if (!$memRow) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Public memory not found.']);
            exit();
        }
        $storyOwnerId = (int) $memRow['user_id'];

        $resolvedParentId = null;
        $targetCommentOwnerId = null;
        if ($parent_comment_id !== null) {
            if (!$parent_comment_id || $parent_comment_id <= 0) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Invalid parent comment ID.']);
                exit();
            }

            $parentStmt = $pdo->prepare("
                SELECT id, user_id, parent_comment_id
                FROM memory_comments
                WHERE id = ? AND memory_id = ?
                LIMIT 1
            ");
            $parentStmt->execute([$parent_comment_id, $memory_id]);
            $parentRow = $parentStmt->fetch(PDO::FETCH_ASSOC);

            if (!$parentRow) {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Parent comment not found on this story.']);
                exit();
            }

            $targetCommentOwnerId = (int) $parentRow['user_id'];

            // Keep replies attached to the top-level comment to maintain 1-level nesting
            $resolvedParentId = $parentRow['parent_comment_id'] !== null
                ? (int) $parentRow['parent_comment_id']
                : (int) $parentRow['id'];
        }

        $insStmt = $pdo->prepare("
            INSERT INTO memory_comments (memory_id, user_id, parent_comment_id, body)
            VALUES (?, ?, ?, ?)
        ");
        $insStmt->execute([$memory_id, $user_id, $resolvedParentId, $body]);
        $newId = (int) $pdo->lastInsertId();

        // Create notifications (skip self-notifications and avoid duplicate recipients)
        $notifStmt = $pdo->prepare("
            INSERT INTO notifications (user_id, actor_id, memory_id, comment_id, type)
            VALUES (?, ?, ?, ?, ?)
        ");

        if ($resolvedParentId === null) {
            if ($storyOwnerId !== $user_id) {
                $notifStmt->execute([$storyOwnerId, $user_id, $memory_id, $newId, 'comment']);
            }
        } else {
            $notifiedUsers = [];
            if ($targetCommentOwnerId !== null && $targetCommentOwnerId !== $user_id) {
                $notifStmt->execute([$targetCommentOwnerId, $user_id, $memory_id, $newId, 'reply']);
                $notifiedUsers[$targetCommentOwnerId] = true;
            }
            if ($storyOwnerId !== $user_id && !isset($notifiedUsers[$storyOwnerId])) {
                $notifStmt->execute([$storyOwnerId, $user_id, $memory_id, $newId, 'reply']);
            }
        }

        $fetchStmt = $pdo->prepare("
            SELECT
                c.id,
                c.memory_id,
                c.user_id,
                c.parent_comment_id,
                c.body,
                c.created_at,
                u.full_name AS author_name,
                u.avatar_path AS author_avatar
            FROM memory_comments c
            INNER JOIN users u ON u.id = c.user_id
            WHERE c.id = ?
            LIMIT 1
        ");
        $fetchStmt->execute([$newId]);
        $createdRow = $fetchStmt->fetch(PDO::FETCH_ASSOC);

        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM memory_comments WHERE memory_id = ?");
        $countStmt->execute([$memory_id]);
        $commentCount = (int) $countStmt->fetchColumn();

        http_response_code(201);
        echo json_encode([
            'success'       => true,
            'comment'       => [
                'id'                => (int) $createdRow['id'],
                'memory_id'         => (int) $createdRow['memory_id'],
                'user_id'           => (int) $createdRow['user_id'],
                'parent_comment_id' => $createdRow['parent_comment_id'] !== null ? (int) $createdRow['parent_comment_id'] : null,
                'body'              => $createdRow['body'],
                'created_at'        => $createdRow['created_at'],
                'author_name'       => $createdRow['author_name'] ?: 'Explorer',
                'author_avatar'     => $createdRow['author_avatar'] ?: '',
                'replies'           => []
            ],
            'comment_count' => $commentCount
        ]);
        exit();
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error handling comments.']);
}