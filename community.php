<?php
require_once 'config/db.php';

$is_logged_in = isset($_SESSION['user_id']);
$current_user_id = $is_logged_in ? (int) $_SESSION['user_id'] : 0;
$fullName = $_SESSION['full_name'] ?? $_SESSION['user_name'] ?? 'Explorer';
$today_date = date('l, M j, Y');
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Travel Community — Travel Log</title>

    <!-- Google Fonts: Playfair Display & Plus Jakarta Sans -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <!-- Leaflet.js CSS -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

    <!-- Separated Modular Stylesheets -->
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/sidebar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/dashboard/map.css?v=1">
    <link rel="stylesheet" href="css/dashboard/memories.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/community.css?v=2">
    <link rel="stylesheet" href="css/modal.css?v=4">
    <link rel="stylesheet" href="css/community_social.css">
    <link rel="stylesheet" href="css/report_modal.css?v=2">
    <?php if ($is_logged_in): ?>
        <link rel="stylesheet" href="css/notifications.css">
    <?php endif; ?>
    <link rel="stylesheet" href="css/responsive.css?v=1">
</head>

<body
    class="dashboard-body <?php echo !$is_logged_in ? 'guest-readonly' : ''; ?>"
    data-logged-in="<?php echo $is_logged_in ? '1' : '0'; ?>"
    data-user-id="<?php echo $current_user_id; ?>"
>
    <script>
        window.CURRENT_USER_ID = <?php echo $current_user_id; ?>;
        window.IS_LOGGED_IN = <?php echo $is_logged_in ? 'true' : 'false'; ?>;
    </script>

    <?php
    $active_nav      = 'community';
    $nav_user_name   = $fullName;
    $nav_search_id   = 'communitySearch';
    $nav_search_hint = 'Search places, stories, explorers...';
    $nav_cta_type    = 'link';
    $nav_cta_href    = 'dashboard.php';
    $nav_cta_label   = '+ Share a Story';
    include 'includes/app_navbar.php';
    ?>

    <main class="community-shell">

        <?php if (!$is_logged_in): ?>
            <div class="guest-preview-banner">
                <span>👀 <strong>Preview Mode:</strong> You're browsing public journeys as a guest. <a href="register.php">Create a free account</a> or <a href="login.php">log in</a> to like, comment, report, and pin your own trips.</span>
            </div>
        <?php endif; ?>

        <!-- Hero Banner -->
        <section class="welcome-banner">
            <div class="welcome-banner-top">
                <span class="banner-eyebrow">TRAVEL COMMUNITY &bull; <?php echo htmlspecialchars($today_date); ?></span>
            </div>

            <div class="community-hero">
                <div class="community-hero-text">
                    <h1 class="banner-heading">Explore Public Journeys</h1>
                    <p class="banner-subtitle">Discover real destinations, ratings, and admin-approved travel stories shared by fellow Travel Log explorers.</p>
                </div>

                <div class="community-stats-row">
                    <div class="c-stat-pill">
                        <span class="c-stat-num" id="commStatStories">00</span>
                        <span class="c-stat-lbl">Public Stories</span>
                    </div>
                    <div class="c-stat-pill">
                        <span class="c-stat-num" id="commStatExplorers">00</span>
                        <span class="c-stat-lbl">Explorers</span>
                    </div>
                    <div class="c-stat-pill">
                        <span class="c-stat-num" id="commStatAvgRating">5.0 ★</span>
                        <span class="c-stat-lbl">Avg Rating</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Shared Community Map -->
        <section class="map-section">
            <div class="section-header">
                <div>
                    <h2 class="serif-title">Community Map</h2>
                    <p class="section-subtitle">Click any pin to preview an approved public destination shared by the community.</p>
                </div>
                <span class="badge-soft" id="communityPinCount">0 public pins</span>
            </div>
            <div class="map-wrapper">
                <div id="communityMap"></div>
            </div>
        </section>

        <!-- Shared Stories Feed (Left Sidebar + Right Cards Grid) -->
        <section class="community-feed-layout">

            <!-- Left Filter Sidebar (Matches dashboard.php) -->
            <aside class="community-sidebar">
                <div class="sidebar-card">
                    <span class="sidebar-label">EXPLORE BY VIBE</span>
                    <div class="filter-pill-group" id="communityVibeBar">
                        <button type="button" class="filter-pill active" data-vibe="all">All</button>
                        <button type="button" class="filter-pill" data-vibe="Mountains">⛰️ Mountains</button>
                        <button type="button" class="filter-pill" data-vibe="Beach">🌊 Beach</button>
                        <button type="button" class="filter-pill" data-vibe="City">🏙️ City</button>
                        <button type="button" class="filter-pill" data-vibe="Roadtrip">🚗 Roadtrip</button>
                        <button type="button" class="filter-pill" data-vibe="Food">🍜 Food</button>
                        <button type="button" class="filter-pill" data-vibe="Nature">🌿 Nature</button>
                        <button type="button" class="filter-pill" data-vibe="Photography">📷 Photography</button>
                        <button type="button" class="filter-pill add-vibe-pill" id="communityOpenAddVibeBtn">+ Add vibe</button>
                    </div>

                    <!-- Slim Inline Creator (Hidden until "+ Add vibe" is clicked) -->
                    <div class="inline-vibe-creator hidden" id="communityInlineVibeCreator">
                        <input type="text" id="communitySidebarVibeInput" placeholder="e.g., Tea Gardens" maxlength="24">
                        <button type="button" class="vibe-confirm-btn" id="communitySaveVibeBtn" title="Add">✓</button>
                        <button type="button" class="vibe-cancel-btn" id="communityCancelVibeBtn" title="Cancel">✕</button>
                    </div>
                </div>

                <div class="sidebar-card">
                    <span class="sidebar-label">MINIMUM RATING</span>
                    <select id="communityRatingFilter" class="dash-select" aria-label="Filter by rating">
                        <option value="0">All Ratings</option>
                        <option value="5">★ 5 Only</option>
                        <option value="4">★ 4 &amp; Above</option>
                        <option value="3">★ 3 &amp; Above</option>
                    </select>
                </div>

                <div class="sidebar-card">
                    <span class="sidebar-label">SORT STORIES</span>
                    <select id="communitySortFilter" class="dash-select" aria-label="Sort stories">
                        <option value="newest">Newest First</option>
                        <option value="highest_rated">Highest Rated</option>
                        <option value="oldest">Oldest First</option>
                        <option value="az">A–Z (Title)</option>
                    </select>
                </div>
            </aside>

            <!-- Right Stories Column -->
            <div class="community-feed-main">
                <div class="section-header">
                    <div>
                        <h2 class="serif-title">Shared Stories</h2>
                        <p class="section-subtitle">Browse approved public travel postcards and read full stories from fellow explorers.</p>
                    </div>
                </div>

                <!-- Public Cards Grid -->
                <div class="community-grid" id="communityGrid">
                    <p class="community-loading-msg">Loading public travel memories...</p>
                </div>

                <!-- Empty Filter State -->
                <div class="empty-state hidden" id="communityEmptyState">
                    <div class="empty-icon">🌍</div>
                    <h3>No matching community stories</h3>
                    <p>Try clearing your search or switching to another vibe or rating filter.</p>
                </div>
            </div>

        </section>

    </main>

    <?php if (file_exists('includes/report_modal.php')) include 'includes/report_modal.php'; ?>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script type="module" src="js/community.js?v=4"></script>
    <script src="js/community_social.js"></script>
    <script src="js/report_story.js?v=1"></script>
    <?php if ($is_logged_in): ?>
        <script src="js/notifications.js"></script>
    <?php else: ?>
        <script>
            document.addEventListener('click', (e) => {
                const blocked = e.target.closest('.reaction-btn, .like-btn, .comment-submit-btn, [data-action="react"], [data-action="like"]');
                if (blocked) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    if (confirm('Create a free Travel Log account or log in to react and comment on stories. Go to Login now?')) {
                        window.location.href = 'login.php';
                    }
                }
            }, true);

            document.addEventListener('submit', (e) => {
                if (e.target.closest('.comment-form, #commentForm')) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    window.location.href = 'login.php';
                }
            }, true);
        </script>
    <?php endif; ?>
</body>

</html>