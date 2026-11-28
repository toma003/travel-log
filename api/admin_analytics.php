<?php
header('Content-Type: application/json');
require_once '../config/db.php';
require_once '../includes/admin_guard.php';

require_admin(true);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

try {
    // 1. Core moderation & engagement counts
    $approvedCount = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE approval_status = 'approved'")->fetchColumn();
    $rejectedCount = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE approval_status = 'rejected'")->fetchColumn();
    $pendingCount  = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE approval_status = 'pending'")->fetchColumn();
    $privateCount  = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE visibility = 'private' AND approval_status != 'rejected'")->fetchColumn();

    $decidedTotal = $approvedCount + $rejectedCount;
    $approvalRate = $decidedTotal > 0 ? round(($approvedCount / $decidedTotal) * 100, 1) : 100.0;

    $publicLiveCount = (int) $pdo->query("SELECT COUNT(*) FROM memories WHERE visibility = 'public' AND approval_status = 'approved'")->fetchColumn();
    $totalReactions  = (int) $pdo->query("SELECT COUNT(*) FROM memory_reactions")->fetchColumn();
    $totalComments   = (int) $pdo->query("SELECT COUNT(*) FROM memory_comments")->fetchColumn();
    $avgEngagement   = $publicLiveCount > 0 ? round(($totalReactions + $totalComments) / $publicLiveCount, 1) : 0.0;

    $activeExplorers = (int) $pdo->query("
        SELECT COUNT(DISTINCT user_id) FROM (
            SELECT user_id FROM memories WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            UNION
            SELECT user_id FROM memory_comments WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            UNION
            SELECT user_id FROM memory_reactions WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        ) active_union
    ")->fetchColumn();

    $openReports = (int) $pdo->query("SELECT COUNT(*) FROM memory_reports WHERE status = 'pending'")->fetchColumn();

    // 2. Last 14 days activity trend (memories vs new users)
    $days = [];
    for ($i = 13; $i >= 0; $i--) {
        $dateKey = date('Y-m-d', strtotime("-{$i} days"));
        $days[$dateKey] = [
            'date'     => $dateKey,
            'label'    => date('M j', strtotime($dateKey)),
            'stories'  => 0,
            'signups'  => 0
        ];
    }

    $storyTrendStmt = $pdo->query("
        SELECT DATE(created_at) AS d, COUNT(*) AS cnt
        FROM memories
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
        GROUP BY DATE(created_at)
    ");
    foreach ($storyTrendStmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if (isset($days[$row['d']])) {
            $days[$row['d']]['stories'] = (int) $row['cnt'];
        }
    }

    $userTrendStmt = $pdo->query("
        SELECT DATE(created_at) AS d, COUNT(*) AS cnt
        FROM users
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
        GROUP BY DATE(created_at)
    ");
    foreach ($userTrendStmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if (isset($days[$row['d']])) {
            $days[$row['d']]['signups'] = (int) $row['cnt'];
        }
    }

    // 3. Top destinations
    $locStmt = $pdo->query("
        SELECT location_name, COUNT(*) AS story_count
        FROM memories
        WHERE location_name IS NOT NULL AND TRIM(location_name) != ''
        GROUP BY location_name
        ORDER BY story_count DESC
        LIMIT 6
    ");
    $topLocations = $locStmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Top engaged public stories
    $topStoriesStmt = $pdo->query("
        SELECT
            m.id,
            m.title,
            m.location_name,
            u.full_name AS author_name,
            (SELECT COUNT(*) FROM memory_reactions r WHERE r.memory_id = m.id) AS reactions,
            (SELECT COUNT(*) FROM memory_comments c WHERE c.memory_id = m.id) AS comments
        FROM memories m
        INNER JOIN users u ON u.id = m.user_id
        WHERE m.visibility = 'public' AND m.approval_status = 'approved'
        ORDER BY (reactions + comments) DESC, m.id DESC
        LIMIT 5
    ");
    $topStories = $topStoriesStmt->fetchAll(PDO::FETCH_ASSOC);

    // 5. Top contributors
    $topUsersStmt = $pdo->query("
        SELECT
            u.id,
            u.full_name,
            u.location,
            COUNT(m.id) AS total_stories,
            SUM(CASE WHEN m.approval_status = 'approved' THEN 1 ELSE 0 END) AS approved_stories
        FROM users u
        INNER JOIN memories m ON m.user_id = u.id
        GROUP BY u.id, u.full_name, u.location
        ORDER BY total_stories DESC, approved_stories DESC
        LIMIT 5
    ");
    $topContributors = $topUsersStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'kpis' => [
            'approval_rate'    => $approvalRate,
            'avg_engagement'   => $avgEngagement,
            'active_explorers' => $activeExplorers,
            'open_reports'     => $openReports
        ],
        'status_breakdown' => [
            'approved' => $approvedCount,
            'pending'  => $pendingCount,
            'rejected' => $rejectedCount,
            'private'  => $privateCount
        ],
        'timeline'         => array_values($days),
        'top_locations'    => $topLocations,
        'top_stories'      => $topStories,
        'top_contributors' => $topContributors
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to load analytics data.']);
}