/* ==========================================================================
   COMMUNITY SOCIAL MODULE (Reactions + Comments & Replies)
   Depends on: api/toggle_reaction.php, api/comments.php, css/community_social.css
   ========================================================================== */

(function () {
    const REACTION_API = 'api/toggle_reaction.php';
    const COMMENTS_API = 'api/comments.php';
    const INITIAL_VISIBLE_REPLIES = 2;

    function isUserLoggedIn() {
        return document.body?.dataset?.loggedIn === '1';
    }

    function escapeText(value) {
        const div = document.createElement('div');
        div.textContent = value ?? '';
        return div.innerHTML;
    }

    function formatCommentTime(rawDate) {
        if (!rawDate) return '';
        const normalized = String(rawDate).includes('T') ? rawDate : String(rawDate).replace(' ', 'T');
        const parsed = new Date(normalized);
        if (Number.isNaN(parsed.getTime())) return String(rawDate);
        return parsed.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function getMemoryByIndex(idx) {
        if (!Array.isArray(window.allPublicMemories)) return null;
        return window.allPublicMemories[idx] ?? null;
    }

    function syncCardCounts(memoryId, data) {
        if (!memoryId) return;
        document.querySelectorAll(`.memory-card[data-memory-id="${memoryId}"]`).forEach((card) => {
            if (typeof data.reaction_count === 'number') {
                const countEl = card.querySelector('.js-reaction-count, .reaction-count');
                if (countEl) countEl.textContent = String(data.reaction_count);
            }
            if (typeof data.reacted === 'boolean') {
                const btnEl = card.querySelector('.js-reaction-btn, .reaction-btn');
                if (btnEl) {
                    btnEl.classList.toggle('is-active', data.reacted);
                    btnEl.classList.toggle('active', data.reacted);
                    btnEl.classList.toggle('is-reacted', data.reacted);
                }
            }
            if (typeof data.comment_count === 'number') {
                const cCountEl = card.querySelector('.js-comment-count, .comment-count');
                if (cCountEl) cCountEl.textContent = String(data.comment_count);
            }
        });
    }

    async function handleReactionClick(memoryId, buttonEl) {
        if (!isUserLoggedIn()) {
            window.location.href = 'login.php';
            return;
        }
        if (!memoryId || buttonEl.dataset.busy === '1') return;
        buttonEl.dataset.busy = '1';

        try {
            const res = await fetch(REACTION_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ memory_id: memoryId, reaction_type: 'heart' })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                syncCardCounts(memoryId, data);
            } else {
                console.warn('Reaction response:', data.message || res.status);
            }
        } catch (err) {
            console.error('Reaction toggle failed:', err);
        } finally {
            buttonEl.dataset.busy = '0';
        }
    }

    function wireExistingCardActions(card) {
        const idx = parseInt(card.dataset.memIdx, 10);
        const mem = getMemoryByIndex(idx);
        const memoryId = parseInt(mem?.id || card.dataset.memoryId, 10);
        if (!memoryId) return;

        card.dataset.memoryId = String(memoryId);

        const reactionBtn = card.querySelector('.js-reaction-btn');
        if (reactionBtn && reactionBtn.dataset.socialBound !== '1') {
            reactionBtn.dataset.socialBound = '1';
            reactionBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                handleReactionClick(memoryId, e.currentTarget);
            });
        }

        const commentBtn = card.querySelector('.js-open-comments-btn');
        if (commentBtn && commentBtn.dataset.socialBound !== '1') {
            commentBtn.dataset.socialBound = '1';
            commentBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                card.querySelector('.btn-read-more')?.click();
                requestAnimationFrame(() => {
                    const modalEl = document.getElementById('storyViewerModal');
                    if (modalEl) attachCommentsSection(modalEl, memoryId);
                    document.querySelector('#storyViewerModal .sv-comments-section')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest'
                    });
                });
            });
        }
    }

    function enhanceCommunityCards() {
        const grid = document.getElementById('communityGrid');
        if (!grid) return;

        grid.querySelectorAll('.memory-card').forEach((card) => {
            if (card.querySelector('.community-card-actions')) {
                wireExistingCardActions(card);
                return;
            }

            const idx = parseInt(card.dataset.memIdx, 10);
            const mem = getMemoryByIndex(idx);
            const memoryId = parseInt(mem?.id || card.dataset.memoryId, 10);
            if (!memoryId) return;

            card.dataset.memoryId = String(memoryId);

            const targetContainer = card.querySelector('.community-card-footer') || card.querySelector('.card-body');
            if (!targetContainer || targetContainer.querySelector('.community-social-bar')) return;

            const initialCount = parseInt(mem?.reaction_count, 10) || 0;
            const initialReacted = Boolean(mem?.user_reacted);
            const initialComments = parseInt(mem?.comment_count, 10) || 0;

            const socialBar = document.createElement('div');
            socialBar.className = 'community-social-bar';
            socialBar.innerHTML = `
                <button type="button" class="social-action-btn js-reaction-btn ${initialReacted ? 'is-active' : ''}" aria-label="React to story">
                    <span class="js-reaction-icon">${initialReacted ? '♥' : '♡'}</span>
                    <span class="social-action-count js-reaction-count">${initialCount}</span>
                </button>
                <button type="button" class="social-action-btn js-open-comments-btn" aria-label="View comments and replies">
                    <span>💬</span>
                    <span class="social-action-count js-comment-count">${initialComments}</span>
                </button>
            `;

            socialBar.querySelector('.js-reaction-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                handleReactionClick(memoryId, e.currentTarget);
            });

            socialBar.querySelector('.js-open-comments-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                card.querySelector('.btn-read-more')?.click();
                requestAnimationFrame(() => {
                    document.querySelector('#storyViewerModal .sv-comments-section')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest'
                    });
                });
            });

            targetContainer.appendChild(socialBar);
        });
    }

    function buildAuthorLink(userId, authorName) {
        const safeName = escapeText(authorName || 'Explorer');
        const uid = parseInt(userId, 10);
        if (!Number.isNaN(uid) && uid > 0) {
            return `<a href="public_profile.php?id=${uid}" class="sv-comment-author sv-comment-author-link" title="View ${safeName}'s public profile">${safeName}</a>`;
        }
        return `<span class="sv-comment-author">${safeName}</span>`;
    }

    function buildAuthorBadge(userId, storyAuthorId) {
        if (!storyAuthorId || Number(userId) !== Number(storyAuthorId)) return '';
        return `<span class="sv-author-badge">Author</span>`;
    }

    function buildReplyMarkup(reply, parentCommentId, storyAuthorId, isExtra) {
        const replyAuthor = reply.author_name || 'Explorer';
        const replyActionHtml = isUserLoggedIn()
            ? `<div class="sv-comment-actions">
                    <button
                        type="button"
                        class="sv-reply-toggle-btn"
                        data-reply-for="${parentCommentId}"
                        data-mention="${escapeText(replyAuthor)}"
                    >Reply</button>
               </div>`
            : '';

        return `
            <div class="sv-reply-item ${isExtra ? 'js-extra-reply' : ''}" ${isExtra ? 'style="display:none;"' : ''}>
                <div class="sv-comment-header">
                    <span class="sv-comment-author-group">
                        ${buildAuthorLink(reply.user_id, replyAuthor)}
                        ${buildAuthorBadge(reply.user_id, storyAuthorId)}
                    </span>
                    <span class="sv-comment-date">${escapeText(formatCommentTime(reply.created_at))}</span>
                </div>
                <p class="sv-comment-body">${escapeText(reply.body)}</p>
                ${replyActionHtml}
            </div>
        `;
    }

    function buildCommentMarkup(comment, storyAuthorId) {
        const replies = Array.isArray(comment.replies) ? comment.replies : [];
        const extraCount = Math.max(0, replies.length - INITIAL_VISIBLE_REPLIES);
        const canReply = isUserLoggedIn();

        const repliesHtml = replies.length > 0
            ? `<div class="sv-replies-list">${replies.map((r, i) => buildReplyMarkup(r, comment.id, storyAuthorId, i >= INITIAL_VISIBLE_REPLIES)).join('')}</div>`
            : `<div class="sv-replies-list" style="display:none;"></div>`;

        const replyBtnHtml = canReply
            ? `<button type="button" class="sv-reply-toggle-btn" data-reply-for="${comment.id}">Reply</button>`
            : '';

        const moreRepliesBtn = extraCount > 0
            ? `<button type="button" class="sv-more-replies-btn" data-expanded="0" data-extra-count="${extraCount}">View ${extraCount} more ${extraCount === 1 ? 'reply' : 'replies'}</button>`
            : '';

        const actionsRow = (replyBtnHtml || moreRepliesBtn)
            ? `<div class="sv-comment-actions">${replyBtnHtml}${moreRepliesBtn}</div>`
            : '';

        return `
            <div class="sv-comment-item" data-comment-id="${comment.id}">
                <div class="sv-comment-header">
                    <span class="sv-comment-author-group">
                        ${buildAuthorLink(comment.user_id, comment.author_name)}
                        ${buildAuthorBadge(comment.user_id, storyAuthorId)}
                    </span>
                    <span class="sv-comment-date">${escapeText(formatCommentTime(comment.created_at))}</span>
                </div>
                <p class="sv-comment-body">${escapeText(comment.body)}</p>
                ${actionsRow}
                ${repliesHtml}
            </div>
        `;
    }

    async function submitCommentPayload(memoryId, body, parentCommentId) {
        const res = await fetch(COMMENTS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                memory_id: memoryId,
                body,
                parent_comment_id: parentCommentId ?? null
            })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Could not post comment.');
        }
        return data;
    }

    function attachCommentsSection(modalEl, memoryId) {
        const contentEl = modalEl.querySelector('.sv-content');
        if (!contentEl || contentEl.querySelector('.sv-comments-section')) return;

        const loggedIn = isUserLoggedIn();
        const composerMarkup = loggedIn
            ? `<form class="sv-comment-form" id="svMainCommentForm">
                    <textarea
                        class="sv-comment-input"
                        id="svMainCommentInput"
                        maxlength="600"
                        placeholder="Share a thought or question about this trip..."
                        required
                    ></textarea>
                    <div class="sv-comment-form-footer">
                        <span class="sv-char-counter" id="svMainCommentCounter">0 / 600</span>
                        <button type="submit" class="sv-submit-btn" id="svMainCommentSubmit">Post Comment</button>
                    </div>
               </form>`
            : `<div class="sv-guest-comment-prompt" style="background: var(--bg-parchment, #F7F5EE); border: 1px solid var(--border-subtle, #E3DED1); border-radius: 12px; padding: 0.95rem 1.1rem; margin-bottom: 1rem; font-size: 0.88rem; color: var(--text-muted, #5C665E); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;">
                    <span>Want to join the conversation? <a href="login.php" style="color: var(--green-primary, #246B43); font-weight: 700; text-decoration: none;">Log in</a> or <a href="signup.php" style="color: var(--green-primary, #246B43); font-weight: 700; text-decoration: none;">create a free account</a> to leave a comment.</span>
               </div>`;

        const section = document.createElement('section');
        section.className = 'sv-comments-section';
        section.innerHTML = `
            <div class="sv-comments-heading">
                <span>Comments &amp; Replies</span>
                <span class="sv-char-counter" id="svThreadCount">0</span>
            </div>
            ${composerMarkup}
            <p class="sv-social-status" id="svCommentsStatus">Loading conversation...</p>
            <div class="sv-comments-list" id="svCommentsList"></div>
        `;

        contentEl.appendChild(section);

        const listEl = section.querySelector('#svCommentsList');
        const statusEl = section.querySelector('#svCommentsStatus');
        const countEl = section.querySelector('#svThreadCount');
        const formEl = section.querySelector('#svMainCommentForm');
        const inputEl = section.querySelector('#svMainCommentInput');
        const counterEl = section.querySelector('#svMainCommentCounter');
        const submitBtn = section.querySelector('#svMainCommentSubmit');

        function renderCommentsList(comments, totalCount, storyAuthorId) {
            if (countEl) countEl.textContent = String(totalCount ?? 0);
            syncCardCounts(memoryId, { comment_count: totalCount ?? 0 });

            if (!Array.isArray(comments) || comments.length === 0) {
                listEl.innerHTML = '';
                statusEl.textContent = loggedIn
                    ? 'No comments yet. Start the conversation!'
                    : 'No comments yet on this story.';
                statusEl.style.display = 'block';
                return;
            }

            statusEl.style.display = 'none';
            listEl.innerHTML = comments.map((c) => buildCommentMarkup(c, storyAuthorId)).join('');
        }

        async function loadThread() {
            try {
                const res = await fetch(`${COMMENTS_API}?memory_id=${encodeURIComponent(memoryId)}`);
                const data = await res.json();
                if (!res.ok || !data.success) {
                    statusEl.textContent = data.message || 'Could not load comments.';
                    return;
                }
                renderCommentsList(data.comments, data.comment_count, data.story_author_id);
            } catch (err) {
                console.error('Failed to load comments:', err);
                statusEl.textContent = 'Unable to load comments right now.';
            }
        }

        inputEl?.addEventListener('input', () => {
            if (counterEl) counterEl.textContent = `${inputEl.value.length} / 600`;
        });

        formEl?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = (inputEl.value || '').trim();
            if (!text) return;

            submitBtn.disabled = true;
            try {
                await submitCommentPayload(memoryId, text, null);
                inputEl.value = '';
                if (counterEl) counterEl.textContent = '0 / 600';
                await loadThread();
            } catch (err) {
                statusEl.textContent = err.message;
                statusEl.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
            }
        });

        listEl?.addEventListener('click', (e) => {
            const moreBtn = e.target.closest('.sv-more-replies-btn');
            if (moreBtn) {
                const itemEl = moreBtn.closest('.sv-comment-item');
                const extraItems = itemEl?.querySelectorAll('.js-extra-reply') || [];
                const expanded = moreBtn.dataset.expanded === '1';
                const extraCount = parseInt(moreBtn.dataset.extraCount, 10) || extraItems.length;

                extraItems.forEach((el) => {
                    el.style.display = expanded ? 'none' : '';
                });
                moreBtn.dataset.expanded = expanded ? '0' : '1';
                moreBtn.textContent = expanded
                    ? `View ${extraCount} more ${extraCount === 1 ? 'reply' : 'replies'}`
                    : 'Show fewer replies';
                return;
            }

            if (!loggedIn) return;

            const replyBtn = e.target.closest('.sv-reply-toggle-btn');
            if (!replyBtn) return;

            const commentId = parseInt(replyBtn.dataset.replyFor, 10);
            const mentionName = replyBtn.dataset.mention || '';
            const itemEl = replyBtn.closest('.sv-comment-item');
            if (!commentId || !itemEl) return;

            const existingForm = itemEl.querySelector('.sv-reply-form');
            if (existingForm) {
                existingForm.remove();
                return;
            }

            const replyForm = document.createElement('form');
            replyForm.className = 'sv-reply-form';
            replyForm.innerHTML = `
                <textarea class="sv-reply-input" maxlength="600" placeholder="Write a reply..." required></textarea>
                <div class="sv-reply-form-actions">
                    <button type="button" class="sv-cancel-reply-btn">Cancel</button>
                    <button type="submit" class="sv-submit-btn">Reply</button>
                </div>
            `;

            itemEl.appendChild(replyForm);
            const replyTextarea = replyForm.querySelector('.sv-reply-input');
            if (replyTextarea && mentionName) {
                replyTextarea.value = `@${mentionName} `;
            }
            replyTextarea?.focus();

            replyForm.querySelector('.sv-cancel-reply-btn')?.addEventListener('click', () => {
                replyForm.remove();
            });

            replyForm.addEventListener('submit', async (ev) => {
                ev.preventDefault();
                const replyText = (replyTextarea.value || '').trim();
                if (!replyText) return;

                const replySubmit = replyForm.querySelector('button[type="submit"]');
                if (replySubmit) replySubmit.disabled = true;

                try {
                    await submitCommentPayload(memoryId, replyText, commentId);
                    await loadThread();
                } catch (err) {
                    statusEl.textContent = err.message;
                    statusEl.style.display = 'block';
                    if (replySubmit) replySubmit.disabled = false;
                }
            });
        });

        loadThread();
    }

    document.addEventListener('DOMContentLoaded', () => {
        const grid = document.getElementById('communityGrid');
        if (grid) {
            enhanceCommunityCards();
            const gridObserver = new MutationObserver(() => enhanceCommunityCards());
            gridObserver.observe(grid, { childList: true });

            grid.addEventListener('click', (e) => {
                const card = e.target.closest('.memory-card');
                if (!card || !e.target.closest('.btn-read-more, .card-image-wrap')) return;
                const mem = getMemoryByIndex(parseInt(card.dataset.memIdx, 10));
                const memoryId = parseInt(mem?.id || card.dataset.memoryId, 10);
                if (!memoryId) return;

                requestAnimationFrame(() => {
                    const modalEl = document.getElementById('storyViewerModal');
                    if (modalEl) attachCommentsSection(modalEl, memoryId);
                });
            });
        }
    });
})();