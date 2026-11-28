<?php
require_once 'config/db.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit();
}

$fullName   = $_SESSION['full_name'] ?? $_SESSION['user_name'] ?? 'Explorer';
$today_date = date('l, M j, Y');
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Submissions — Travel Log</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/notifications.css">
    <link rel="stylesheet" href="css/my_submissions.css?v=1">
    <link rel="stylesheet" href="css/warning_banner.css?v=1">
</head>

<body class="dashboard-body" data-logged-in="1">

    <?php
    $active_nav      = 'submissions';
    $nav_user_name   = $fullName;
    $nav_search_id   = 'submissionsSearch';
    $nav_search_hint = 'Search your submitted stories...';
    $nav_cta_type    = 'link';
    $nav_cta_href    = 'dashboard.php';
    $nav_cta_label   = '+ New Memory';
    include 'includes/app_navbar.php';
    include 'includes/warning_banner.php';
    ?>

    <main class="submissions-shell">

        <section class="welcome-banner">
            <div class="welcome-banner-top">
                <span class="banner-eyebrow">SUBMISSION TRACKER &bull; <?php echo htmlspecialchars($today_date); ?></span>
            </div>
            <div class="submissions-hero">
                <div>
                    <h1 class="banner-heading">My Submissions</h1>
                    <p class="banner-subtitle">Track the review status of your public travel stories and view moderator feedback.</p>
                </div>
                <div class="submissions-stats-row">
                    <div class="sub-stat-pill">
                        <span class="sub-stat-num" id="statTotal">00</span>
                        <span class="sub-stat-lbl">Total Posts</span>
                    </div>
                    <div class="sub-stat-pill is-pending">
                        <span class="sub-stat-num" id="statPending">00</span>
                        <span class="sub-stat-lbl">Pending</span>
                    </div>
                    <div class="sub-stat-pill is-approved">
                        <span class="sub-stat-num" id="statApproved">00</span>
                        <span class="sub-stat-lbl">Approved</span>
                    </div>
                    <div class="sub-stat-pill is-rejected">
                        <span class="sub-stat-num" id="statRejected">00</span>
                        <span class="sub-stat-lbl">Rejected</span>
                    </div>
                </div>
            </div>
        </section>

        <section class="submissions-panel">
            <div class="submissions-toolbar">
                <div>
                    <h2 class="serif-title">Story Review Status</h2>
                    <p class="section-subtitle">Public stories require admin approval before appearing in the Community feed.</p>
                </div>
                <div class="submissions-tabs" id="submissionStatusTabs">
                    <button type="button" class="sub-tab active" data-status="all">All</button>
                    <button type="button" class="sub-tab" data-status="pending">Pending</button>
                    <button type="button" class="sub-tab" data-status="approved">Approved</button>
                    <button type="button" class="sub-tab" data-status="rejected">Rejected</button>
                </div>
            </div>

            <div class="submissions-table-wrap">
                <table class="submissions-table">
                    <thead>
                        <tr>
                            <th>Story</th>
                            <th>Visibility</th>
                            <th>Status</th>
                            <th>Admin Note</th>
                            <th>Visit Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="submissionsTableBody">
                        <tr>
                            <td colspan="6" class="sub-empty-cell">Loading your submissions...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

    </main>

    <script src="js/notifications.js"></script>
    <script src="js/my_submissions.js?v=1"></script>
</body>

</html>