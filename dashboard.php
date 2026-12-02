<?php
session_start();
require_once 'config/db.php';

// Redirect to login if user is not authenticated
if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$user_id = $_SESSION['user_id'];
$user_name = $_SESSION['user_name'] ?? 'Explorer';
$first_name = ucfirst(strtolower(explode(' ', trim($user_name))[0]));
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Journal — Travel Log</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/dashboard/layout.css?v=1">
    <link rel="stylesheet" href="css/dashboard/sidebar.css?v=1">
    <link rel="stylesheet" href="css/dashboard/banner.css?v=1">
    <link rel="stylesheet" href="css/dashboard/map.css?v=1">
    <link rel="stylesheet" href="css/dashboard/memories.css?v=1">
    <link rel="stylesheet" href="css/app_navbar.css?v=1">
    <link rel="stylesheet" href="css/modal.css?v=4">
    <link rel="stylesheet" href="css/memory_modal.css?v=5">
    <link rel="stylesheet" href="css/notifications.css">
    <link rel="stylesheet" href="css/warning_banner.css?v=1">
    <link rel="stylesheet" href="css/responsive.css?v=2">
    <!-- Minimal journal redesign (keep LAST) -->
    <link rel="stylesheet" href="css/journal.css?v=1">
</head>

<body class="dashboard-body journal-page">

    <?php
    $active_nav      = 'journal';
    $nav_user_name   = $user_name;
    $nav_search_id   = 'searchInput';
    $nav_search_hint = 'Search places, stories, tags...';
    $nav_cta_type    = 'button';
    $nav_cta_id      = 'openNewMemoryBtn';
    $nav_cta_label   = '+ New Memory';
    include 'includes/app_navbar.php';
    include 'includes/warning_banner.php';
    ?>

    <main class="jr-shell">

        <!-- Header: greeting, view switcher and footprint stats -->
        <header class="jr-head">
            <!-- .welcome-banner is what filters.js hides in "Full map" view.
                 The view switcher stays OUTSIDE it so you can always switch back. -->
            <div class="welcome-banner jr-intro">
                <div class="jr-title-block">
                    <h1 class="jr-title">Welcome back, <?php echo htmlspecialchars($first_name); ?>.</h1>
                    <p class="jr-sub">Every place you have saved, in one view.</p>
                </div>


            <!-- Footprint: one strip, four cells -->
            <div class="jr-stats" aria-label="Your footprint">
                <div class="jr-stat jr-stat-lead">
                    <span class="jr-stat-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    </span>
                    <span class="jr-stat-num" id="statMemories">00</span>
                    <span class="jr-stat-label">Stories</span>
                </div>
                <div class="jr-stat">
                    <span class="jr-stat-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    </span>
                    <span class="jr-stat-num" id="statPlaces">00</span>
                    <span class="jr-stat-label">Places</span>
                </div>
                <div class="jr-stat">
                    <span class="jr-stat-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                    </span>
                    <span class="jr-stat-num" id="statPhotos">00</span>
                    <span class="jr-stat-label">Photos</span>
                </div>
                <div class="jr-stat">
                    <span class="jr-stat-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                    </span>
                    <span class="jr-stat-num" id="statCountries">00</span>
                    <span class="jr-stat-label">Countries</span>
                </div>
            </div>
            </div>

            <div class="view-switcher" role="group" aria-label="Journal view">
                <button type="button" class="view-btn active" data-view="all">Journal &amp; Map</button>
                <button type="button" class="view-btn" data-view="cards">Memories only</button>
                <button type="button" class="view-btn" data-view="map">Full map</button>
            </div>
        </header>

        <!-- Filters -->
        <div class="jr-filters" role="region" aria-label="Filter memories">
            <div class="tag-filter-list" id="tagFilterList">
                <button type="button" class="filter-pill active" data-tag="all">All</button>
                <button type="button" class="filter-pill" data-tag="Mountains">Mountains</button>
                <button type="button" class="filter-pill" data-tag="Beach">Beach</button>
                <button type="button" class="filter-pill" data-tag="City">City</button>
                <button type="button" class="filter-pill" data-tag="Roadtrip">Roadtrip</button>
                <button type="button" class="filter-pill" data-tag="Food">Food</button>
                <button type="button" class="filter-pill" data-tag="Nature">Nature</button>
                <button type="button" class="filter-pill" data-tag="Photography">Photography</button>
                <button type="button" class="filter-pill add-vibe-pill" id="openAddVibeBtn">+ Add vibe</button>
            </div>

            <div class="jr-selects">
                <select id="yearFilter" class="dash-select" aria-label="Filter by year">
                    <option value="all">All years</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>

            <div class="inline-vibe-creator hidden" id="inlineVibeCreator">
                <input type="text" id="sidebarVibeInput" placeholder="e.g., Tea Gardens" maxlength="24">
                <button type="button" class="vibe-confirm-btn" id="saveSidebarVibeBtn" title="Add">✓</button>
                <button type="button" class="vibe-cancel-btn" id="cancelSidebarVibeBtn" title="Cancel">✕</button>
            </div>
        </div>

        <!-- Memories (left) + map that stays in view (right) -->
        <div class="jr-split">

            <section class="memories-section" id="memoriesSection">

                <div class="jr-toolbar">
                    <div class="rating-filter-list" id="ratingFilterList">
                        <button type="button" class="filter-pill active" data-rating="0">All</button>
                        <button type="button" class="filter-pill" data-rating="5">5★</button>
                        <button type="button" class="filter-pill" data-rating="4">4★+</button>
                        <button type="button" class="filter-pill" data-rating="3">3★+</button>
                    </div>

                    <div class="memories-toolbar">
                        <div class="layout-toggle" role="group" aria-label="Layout view">
                            <button type="button" class="layout-btn active" data-layout="grid" title="Grid view" aria-label="Grid view">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="3" width="7" height="7" rx="1" />
                                    <rect x="14" y="3" width="7" height="7" rx="1" />
                                    <rect x="3" y="14" width="7" height="7" rx="1" />
                                    <rect x="14" y="14" width="7" height="7" rx="1" />
                                </svg>
                            </button>
                            <button type="button" class="layout-btn" data-layout="list" title="List view" aria-label="List view">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="8" y1="6" x2="21" y2="6" />
                                    <line x1="8" y1="12" x2="21" y2="12" />
                                    <line x1="8" y1="18" x2="21" y2="18" />
                                    <circle cx="4" cy="6" r="1" />
                                    <circle cx="4" cy="12" r="1" />
                                    <circle cx="4" cy="18" r="1" />
                                </svg>
                            </button>
                        </div>

                        <select id="sortFilter" class="dash-select small-select" aria-label="Sort memories">
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="highest_rated">Highest rated</option>
                            <option value="updated">Recently updated</option>
                            <option value="az">Title A–Z</option>
                        </select>
                    </div>
                </div>

                <!-- Cards are rendered here by js/dashboard/memories.js -->
                <div class="memories-grid" id="memoriesGrid">
                    <div class="jr-skeleton"></div>
                    <div class="jr-skeleton"></div>
                    <div class="jr-skeleton"></div>
                    <div class="jr-skeleton"></div>
                </div>

                <div class="empty-state hidden" id="emptyState">
                    <div class="empty-icon"></div>
                    <h3>No memories yet</h3>
                    <p>Every journey starts with one pin. Add your first destination.</p>
                    <button type="button" class="btn-primary-green" id="emptyNewMemoryBtn">+ Log your first trip</button>
                </div>
            </section>

            <aside class="map-section jr-map-col" id="mapSection" aria-label="Your journey map">
                <div class="map-wrapper">
                    <span class="pin-counter jr-map-count" id="mapPinCount">0 pins dropped</span>

                    <div class="map-empty-state" id="mapEmptyState">
                        <h3 class="map-empty-title">Your map is empty.</h3>
                        <p class="map-empty-text">Each place you save becomes a pin here.</p>
                        <button type="button" class="btn-primary-green" id="mapEmptyAddBtn">+ Add your first memory</button>
                    </div>

                    <div id="journeyMap" class="hidden"></div>
                </div>
            </aside>

        </div>
    </main>

    <!-- Modal include hook -->
    <?php if (file_exists('includes/memory_modal.php')) include 'includes/memory_modal.php'; ?>

    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="js/map.js?v=2"></script>
    <script type="module" src="js/dashboard.js?v=9"></script>
    <script src="js/notifications.js"></script>
    <script src="js/dashboard_auto_edit.js?v=1"></script>

</body>

</html>