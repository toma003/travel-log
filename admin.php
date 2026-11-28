<?php
require_once 'config/db.php';
require_once 'includes/admin_guard.php';

$adminUser = require_admin(false);
$fullName  = $adminUser['full_name'] ?? $_SESSION['full_name'] ?? $_SESSION['user_name'] ?? 'Admin';
$today_date = date('l, M j, Y');

$active_nav      = 'admin';
$nav_user_name   = $fullName;
$nav_search_id   = 'adminSearchInput';
$nav_search_hint = 'Search stories, comments, users, reports...';
$nav_cta_type    = 'link';
$nav_cta_href    = 'community.php';
$nav_cta_label   = 'View Feed';
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Moderation — Travel Log</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/notifications.css">
    <link rel="stylesheet" href="css/admin.css?v=2">
    <link rel="stylesheet" href="css/admin_analytics.css?v=1">
    <link rel="stylesheet" href="css/responsive.css?v=2">
</head>

<body class="dashboard-body" data-admin-id="<?php echo (int) $adminUser['id']; ?>">

    <?php include 'includes/app_navbar.php'; ?>

    <main class="admin-shell">

        <section class="welcome-banner">
            <div class="welcome-banner-top">
                <span class="banner-eyebrow">PLATFORM MODERATION &bull; <?php echo htmlspecialchars($today_date); ?></span>
            </div>

            <div class="admin-hero">
                <div>
                    <h1 class="banner-heading">Admin Control Panel</h1>
                    <p class="banner-subtitle">Review pending travel stories, manage visibility, handle community reports, and moderate comments or roles.</p>
                </div>
            </div>
        </section>

        <!-- 5 Summary KPI Cards -->
        <section class="admin-stats-grid" aria-label="Platform statistics">
            <div class="admin-stat-card" data-jump-tab="users">
                <span class="admin-stat-num" id="adminStatUsers">00</span>
                <span class="admin-stat-label">Total Users</span>
            </div>
            <div class="admin-stat-card" data-jump-tab="memories" data-status-filter="all">
                <span class="admin-stat-num" id="adminStatMemories">00</span>
                <span class="admin-stat-label">Total Stories</span>
            </div>
            <div class="admin-stat-card" data-jump-tab="memories" data-status-filter="pending">
                <span class="admin-stat-num" id="adminStatPending">00</span>
                <span class="admin-stat-label">Pending Approval</span>
            </div>
            <div class="admin-stat-card" data-jump-tab="memories" data-status-filter="approved">
                <span class="admin-stat-num" id="adminStatPublic">00</span>
                <span class="admin-stat-label">Public Stories</span>
            </div>
            <div class="admin-stat-card" data-jump-tab="comments">
                <span class="admin-stat-num" id="adminStatComments">00</span>
                <span class="admin-stat-label">Total Comments</span>
            </div>
        </section>

        <!-- Section Tabs -->
        <div class="admin-toolbar">
            <div class="admin-tabs" role="tablist">
                <button type="button" class="admin-tab-btn active" data-tab="memories" role="tab">Stories</button>
                <button type="button" class="admin-tab-btn" data-tab="reports" role="tab">Reports</button>
                <button type="button" class="admin-tab-btn" data-tab="comments" role="tab">Comments</button>
                <button type="button" class="admin-tab-btn" data-tab="users" role="tab">Users</button>
                <button type="button" class="admin-tab-btn" data-tab="analytics" role="tab">Analytics</button>
            </div>
        </div>

        <!-- Stories Moderation Panel -->
        <section class="admin-panel-card" data-panel="memories">
            <div class="admin-panel-head">
                <h2>Stories Moderation</h2>

                <div class="admin-filters">
                    <div class="admin-status-group" role="group" aria-label="Approval status filter">
                        <button type="button" class="admin-filter-btn active" data-status="all">All</button>
                        <button type="button" class="admin-filter-btn" data-status="pending">Pending</button>
                        <button type="button" class="admin-filter-btn" data-status="approved">Approved</button>
                        <button type="button" class="admin-filter-btn" data-status="rejected">Rejected</button>
                    </div>

                    <select id="adminVisibilityFilter" class="admin-select" aria-label="Filter by visibility">
                        <option value="all">All Visibility</option>
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                    </select>

                    <select id="adminSortOrder" class="admin-select" aria-label="Sort stories">
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="visit_desc">Visit Date (Newest)</option>
                    </select>
                </div>
            </div>

            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Story</th>
                            <th>Author</th>
                            <th>Status</th>
                            <th>Visibility</th>
                            <th>Visit Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adminMemoriesBody">
                        <tr><td colspan="6" class="admin-empty-cell">Loading stories...</td></tr>
                    </tbody>
                </table>
            </div>
        </section>

        <!-- Community Reports Panel -->
        <section class="admin-panel-card hidden" data-panel="reports">
            <div class="admin-panel-head">
                <h2>Community Reports</h2>
            </div>
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Story</th>
                            <th>Reporter</th>
                            <th>Reason &amp; Details</th>
                            <th>Status</th>
                            <th>Reported</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adminReportsBody">
                        <tr><td colspan="6" class="admin-empty-cell">Loading reports...</td></tr>
                    </tbody>
                </table>
            </div>
        </section>

        <!-- Comments Moderation Panel -->
        <section class="admin-panel-card hidden" data-panel="comments">
            <div class="admin-panel-head">
                <h2>Comments &amp; Replies Moderation</h2>
            </div>
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Member</th>
                            <th>Message</th>
                            <th>Story</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adminCommentsBody">
                        <tr><td colspan="5" class="admin-empty-cell">Loading comments...</td></tr>
                    </tbody>
                </table>
            </div>
        </section>

        <!-- Users Management Panel -->
        <section class="admin-panel-card hidden" data-panel="users">
            <div class="admin-panel-head">
                <h2>Explorers &amp; Roles</h2>
            </div>
            <div class="admin-table-wrap">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Explorer</th>
                            <th>Location</th>
                            <th>Stories</th>
                            <th>Role</th>
                            <th>Joined</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adminUsersBody">
                        <tr><td colspan="6" class="admin-empty-cell">Loading users...</td></tr>
                    </tbody>
                </table>
            </div>
        </section>

        <!-- Platform Analytics Panel -->
        <section class="admin-panel-card hidden" data-panel="analytics">
            <div class="admin-panel-head">
                <h2>Platform Analytics</h2>
                <button type="button" class="admin-btn" id="anaRefreshBtn">Refresh Data</button>
            </div>

            <div class="analytics-kpi-grid">
                <div class="analytics-kpi-card">
                    <span class="analytics-kpi-label">Approval Rate</span>
                    <span class="analytics-kpi-value" id="anaApprovalRate">100%</span>
                    <span class="analytics-kpi-hint">Approved vs. rejected decisions</span>
                </div>
                <div class="analytics-kpi-card">
                    <span class="analytics-kpi-label">Avg. Engagement</span>
                    <span class="analytics-kpi-value" id="anaAvgEngagement">0.0</span>
                    <span class="analytics-kpi-hint">Reactions + comments per public post</span>
                </div>
                <div class="analytics-kpi-card">
                    <span class="analytics-kpi-label">Active Explorers</span>
                    <span class="analytics-kpi-value" id="anaActiveUsers">00</span>
                    <span class="analytics-kpi-hint">Posted or interacted in last 30 days</span>
                </div>
                <div class="analytics-kpi-card">
                    <span class="analytics-kpi-label">Open Reports</span>
                    <span class="analytics-kpi-value" id="anaOpenReports">00</span>
                    <span class="analytics-kpi-hint">Pending community flags</span>
                </div>
            </div>

            <div class="analytics-charts-grid">
                <div class="analytics-box">
                    <div class="analytics-box-head">
                        <h3>14-Day Activity Trend</h3>
                        <span class="analytics-box-sub">New stories vs. new signups</span>
                    </div>
                    <div class="analytics-canvas-wrap">
                        <canvas id="anaGrowthChart"></canvas>
                    </div>
                </div>

                <div class="analytics-box">
                    <div class="analytics-box-head">
                        <h3>Story Status Distribution</h3>
                        <span class="analytics-box-sub">Moderation &amp; visibility split</span>
                    </div>
                    <div class="analytics-canvas-wrap">
                        <canvas id="anaStatusChart"></canvas>
                    </div>
                </div>
            </div>

            <div class="analytics-box" style="margin-bottom: 22px;">
                <div class="analytics-box-head">
                    <h3>Top Travel Destinations</h3>
                    <span class="analytics-box-sub">Ranked by story count &amp; share</span>
                </div>
                <div class="dest-rank-list" id="anaDestinationsList">
                    <p class="admin-empty-cell">Click Analytics tab to load...</p>
                </div>
            </div>

            <div class="analytics-tables-grid">
                <div class="analytics-box">
                    <div class="analytics-box-head">
                        <h3>Top Engaged Public Stories</h3>
                        <span class="analytics-box-sub">By reactions &amp; comments</span>
                    </div>
                    <table class="analytics-mini-table">
                        <thead>
                            <tr>
                                <th>Story</th>
                                <th>Author</th>
                                <th>Engagement</th>
                            </tr>
                        </thead>
                        <tbody id="anaTopStoriesBody">
                            <tr><td colspan="3" class="admin-empty-cell">Click Analytics tab to load...</td></tr>
                        </tbody>
                    </table>
                </div>

                <div class="analytics-box">
                    <div class="analytics-box-head">
                        <h3>Top Contributors</h3>
                        <span class="analytics-box-sub">Most active storytellers</span>
                    </div>
                    <table class="analytics-mini-table">
                        <thead>
                            <tr>
                                <th>Explorer</th>
                                <th>Published</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody id="anaTopUsersBody">
                            <tr><td colspan="3" class="admin-empty-cell">Click Analytics tab to load...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

    </main>

    <?php include 'includes/admin_review_modal.php'; ?>
    <?php include 'includes/admin_report_modal.php'; ?>

    <div class="admin-toast hidden" id="adminToast" role="status" aria-live="polite"></div>

    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
    <script src="js/notifications.js"></script>
    <script src="js/admin_review_modal.js?v=2"></script>
    <script src="js/admin_report_modal.js?v=1"></script>
    <script src="js/admin.js"></script>
    <script src="js/admin_analytics.js?v=1"></script>
</body>

</html>
