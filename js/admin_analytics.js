/* ==========================================================================
   ADMIN ANALYTICS MODULE
   Depends on: Chart.js CDN, api/admin_analytics.php, css/admin_analytics.css
   ========================================================================== */

(function () {
    const ANALYTICS_API = 'api/admin_analytics.php';
    let growthChart = null;
    let statusChart = null;
    let isLoaded = false;

    function escapeText(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function renderKpis(kpis) {
        const set = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        set('anaApprovalRate', `${Number(kpis.approval_rate ?? 100).toFixed(1)}%`);
        set('anaAvgEngagement', `${Number(kpis.avg_engagement ?? 0).toFixed(1)}`);
        set('anaActiveUsers', String(parseInt(kpis.active_explorers || 0, 10)).padStart(2, '0'));
        set('anaOpenReports', String(parseInt(kpis.open_reports || 0, 10)).padStart(2, '0'));
    }

    function renderGrowthChart(timeline) {
        const canvas = document.getElementById('anaGrowthChart');
        if (!canvas || typeof window.Chart === 'undefined') return;

        const labels = timeline.map((d) => d.label);
        const stories = timeline.map((d) => Number(d.stories || 0));
        const signups = timeline.map((d) => Number(d.signups || 0));

        if (growthChart) growthChart.destroy();

        growthChart = new window.Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'New Stories',
                        data: stories,
                        borderColor: '#1f5f3b',
                        backgroundColor: 'rgba(31, 95, 59, 0.14)',
                        fill: true,
                        tension: 0.35,
                        borderWidth: 2.5,
                        pointRadius: 3
                    },
                    {
                        label: 'New Explorers',
                        data: signups,
                        borderColor: '#d97706',
                        backgroundColor: 'rgba(217, 119, 6, 0.12)',
                        fill: false,
                        tension: 0.35,
                        borderWidth: 2.2,
                        pointRadius: 3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { precision: 0 }
                    }
                }
            }
        });
    }

    function renderStatusChart(breakdown) {
        const canvas = document.getElementById('anaStatusChart');
        if (!canvas || typeof window.Chart === 'undefined') return;

        if (statusChart) statusChart.destroy();

        statusChart = new window.Chart(canvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Approved', 'Pending', 'Rejected', 'Private'],
                datasets: [
                    {
                        data: [
                            Number(breakdown.approved || 0),
                            Number(breakdown.pending || 0),
                            Number(breakdown.rejected || 0),
                            Number(breakdown.private || 0)
                        ],
                        backgroundColor: ['#1f5f3b', '#f59e0b', '#dc2626', '#94a3b8'],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '64%',
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    function renderTopDestinations(locations) {
        const container = document.getElementById('anaDestinationsList');
        if (!container) return;

        if (!Array.isArray(locations) || locations.length === 0) {
            container.innerHTML = `<p class="admin-empty-cell">No destinations logged yet.</p>`;
            return;
        }

        const totalStories = locations.reduce((sum, item) => sum + Number(item.story_count || 0), 0);
        const maxCount = Math.max(...locations.map((item) => Number(item.story_count || 0)), 1);

        container.innerHTML = locations.map((loc, index) => {
            const rawName = String(loc.location_name || 'Unknown Place').trim();
            const parts = rawName.split(',').map((p) => p.trim()).filter(Boolean);
            const primaryPlace = parts[0] || rawName;
            const subRegion = parts.slice(1).join(', ') || 'Travel Destination';

            const count = Number(loc.story_count || 0);
            const barWidth = Math.max(8, Math.round((count / maxCount) * 100));
            const sharePct = totalStories > 0 ? Math.round((count / totalStories) * 100) : 0;
            const isTop = index === 0;

            return `
                <div class="dest-rank-item">
                    <div class="dest-rank-top">
                        <div class="dest-rank-left">
                            <span class="dest-rank-num ${isTop ? 'is-top' : ''}">#${index + 1}</span>
                            <div class="dest-rank-info" title="${escapeText(rawName)}">
                                <span class="dest-rank-name">${escapeText(primaryPlace)}</span>
                                <span class="dest-rank-sub">${escapeText(subRegion)}</span>
                            </div>
                        </div>
                        <div class="dest-rank-meta">
                            <span class="dest-rank-count">${count} ${count === 1 ? 'story' : 'stories'}</span>
                            <span class="dest-rank-pct">${sharePct}%</span>
                        </div>
                    </div>
                    <div class="dest-progress-track">
                        <div class="dest-progress-fill" style="width: ${barWidth}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderTables(topStories, topContributors) {
        const storiesBody = document.getElementById('anaTopStoriesBody');
        if (storiesBody) {
            if (!Array.isArray(topStories) || topStories.length === 0) {
                storiesBody.innerHTML = `<tr><td colspan="3" class="admin-empty-cell">No published stories yet.</td></tr>`;
            } else {
                storiesBody.innerHTML = topStories.map((s) => `
                    <tr>
                        <td>
                            <strong>${escapeText(s.title)}</strong>
                            <span class="admin-subtext">${escapeText(s.location_name || '')}</span>
                        </td>
                        <td>${escapeText(s.author_name)}</td>
                        <td>
                            <span class="analytics-pill-metric">
                                ♥ ${Number(s.reactions || 0)} &bull; 💬 ${Number(s.comments || 0)}
                            </span>
                        </td>
                    </tr>
                `).join('');
            }
        }

        const usersBody = document.getElementById('anaTopUsersBody');
        if (usersBody) {
            if (!Array.isArray(topContributors) || topContributors.length === 0) {
                usersBody.innerHTML = `<tr><td colspan="3" class="admin-empty-cell">No contributor data yet.</td></tr>`;
            } else {
                usersBody.innerHTML = topContributors.map((u) => `
                    <tr>
                        <td>
                            <strong>${escapeText(u.full_name)}</strong>
                            <span class="admin-subtext">${escapeText(u.location || 'Explorer')}</span>
                        </td>
                        <td>${Number(u.approved_stories || 0)} public</td>
                        <td><span class="analytics-pill-metric">${Number(u.total_stories || 0)} total</span></td>
                    </tr>
                `).join('');
            }
        }
    }

    async function loadAnalytics(force = false) {
        if (isLoaded && !force) return;
        try {
            const res = await fetch(ANALYTICS_API);
            const data = await res.json();
            if (!res.ok || !data.success) return;

            isLoaded = true;
            renderKpis(data.kpis || {});
            renderGrowthChart(data.timeline || []);
            renderStatusChart(data.status_breakdown || {});
            renderTopDestinations(data.top_locations || []);
            renderTables(data.top_stories || [], data.top_contributors || []);
        } catch (err) {
            console.error('Failed to load admin analytics:', err);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const analyticsTabBtn = document.querySelector('.admin-tab-btn[data-tab="analytics"]');
        analyticsTabBtn?.addEventListener('click', () => loadAnalytics(true));

        document.getElementById('anaRefreshBtn')?.addEventListener('click', () => loadAnalytics(true));
    });
})();