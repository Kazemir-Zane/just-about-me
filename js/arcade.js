export function initArcade(showToast, onLayoutChange = () => {}) {
    let allItems = [];
    let activeFilter = 'all';
    let showAll = false;
    let isRolling = false;

    const vaultGrid = document.getElementById('vault-grid');
    const vaultSearch = document.getElementById('vault-search');
    const vaultCount = document.getElementById('vault-count');
    const vaultExpandBtn = document.getElementById('vault-expand-btn');
    const metricsGamesCount = document.getElementById('metrics-games-count');

    const randomGameBtn = document.getElementById('random-game-btn');
    const pickBanner = document.getElementById('random-pick-banner');
    const pickCoverWrap = document.getElementById('pick-cover-wrap');
    const pickKickerText = document.getElementById('pick-kicker-text');
    const pickTitle = document.getElementById('pick-title');
    const pickTag = document.getElementById('pick-tag');
    const pickSteamLink = document.getElementById('pick-steam-link');
    const pickRerollBtn = document.getElementById('pick-reroll-btn');
    const pickCloseBtn = document.getElementById('pick-close-btn');

    function pickIcon(name, tag, type) {
        if (type === 'tool') return 'fas fa-sliders-h';
        const s = `${name} ${tag}`.toLowerCase();
        if (/assetto|need for speed|crew|hot wheels|rally|racing|forza/.test(s)) return 'fas fa-flag-checkered';
        if (/valorant|counter-strike|call of duty|competitive|apex/.test(s)) return 'fas fa-crosshairs';
        if (/phasmophobia|nightmares|resident evil|forest|pumpkin|warning/.test(s)) return 'fas fa-ghost';
        if (/dancing|geometry|melatonin|fire and ice|mindwave/.test(s)) return 'fas fa-music';
        if (/stardew|sims|minecraft|raft|muck|vpet/.test(s)) return 'fas fa-seedling';
        if (/elden|spider-man|last of us|tekken|clair obscur|fc/.test(s)) return 'fas fa-bolt';
        if (/gta|roleplay/.test(s)) return 'fas fa-car';
        return 'fas fa-gamepad';
    }

    function createFallbackCover(item) {
        const div = document.createElement('div');
        div.className = 'cover-fallback';
        const lower = item.name.toLowerCase();
        if (lower.includes('valorant')) div.classList.add('theme-valorant');
        else if (lower.includes('minecraft')) div.classList.add('theme-minecraft');
        else if (item.type === 'tool') div.classList.add('theme-tool');

        const icon = document.createElement('i');
        icon.className = pickIcon(item.name, item.tag || '', item.type);
        const span = document.createElement('span');
        span.textContent = item.tag || item.name;

        div.appendChild(icon);
        div.appendChild(span);
        return div;
    }

    function createCoverVisual(item, imgClassName) {
        if (!item.appid) return createFallbackCover(item);

        const img = document.createElement('img');
        img.className = imgClassName;
        img.alt = item.name;
        img.loading = 'lazy';
        img.decoding = 'async';

        const primaryUrl = `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${item.appid}/header.jpg`;
        const backupUrl = `https://cdn.akamai.steamstatic.com/steam/apps/${item.appid}/header.jpg`;
        let triedBackup = false;

        img.src = primaryUrl;
        img.addEventListener('error', () => {
            if (!triedBackup) {
                triedBackup = true;
                img.src = backupUrl;
            } else {
                const parent = img.parentNode;
                if (parent) parent.replaceChild(createFallbackCover(item), img);
            }
        });

        return img;
    }

    function renderVault() {
        if (!vaultGrid || !vaultCount || !vaultExpandBtn) return;
        const q = (vaultSearch ? vaultSearch.value : '').trim().toLowerCase();

        const filtered = allItems.filter(item => {
            const isTool = item.type === 'tool';
            const isSteamGame = !isTool && (item.tag || '').toLowerCase() === 'steam game';
            if (activeFilter === 'games' && isTool) return false;
            if (activeFilter === 'featured' && (isTool || isSteamGame)) return false;
            if (activeFilter === 'tools' && !isTool) return false;
            if (q) {
                const matchName = item.name.toLowerCase().includes(q);
                const matchTag = (item.tag || '').toLowerCase().includes(q);
                const matchType = (item.type || '').toLowerCase().includes(q);
                if (!matchName && !matchTag && !matchType) return false;
            }
            return true;
        });

        const unit = activeFilter === 'tools' ? 'tool' : 'item';
        vaultCount.textContent = `${filtered.length} ${unit}${filtered.length === 1 ? '' : 's'}`;
        vaultGrid.innerHTML = '';

        const limit = (showAll || q.length > 0 || activeFilter !== 'all') ? filtered.length : 12;
        const visible = filtered.slice(0, limit);

        if (!visible.length) {
            vaultGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:28px;color:#666;font-family:var(--font-mono);font-size:0.8rem;">No matching entries in games.json</div>';
            vaultExpandBtn.style.display = 'none';
            return;
        }

        const frag = document.createDocumentFragment();
        visible.forEach(item => {
            const card = document.createElement('article');
            card.className = `game-card-cover${item.type === 'tool' ? ' is-tool' : ''}`;

            const media = document.createElement('div');
            media.className = 'cover-media';
            media.appendChild(createCoverVisual(item, 'cover-img'));

            const scrim = document.createElement('div');
            scrim.className = 'cover-scrim';
            media.appendChild(scrim);

            const badge = document.createElement('span');
            badge.className = 'cover-badge';
            badge.textContent = item.type === 'tool' ? 'software' : (item.tag || 'game');
            media.appendChild(badge);

            if (item.appid) {
                const steamLink = document.createElement('a');
                steamLink.className = 'cover-steam-link';
                steamLink.href = `https://store.steampowered.com/app/${item.appid}/`;
                steamLink.target = '_blank';
                steamLink.rel = 'noopener noreferrer';
                steamLink.title = `View ${item.name} on Steam`;
                steamLink.setAttribute('aria-label', `View ${item.name} on Steam`);
                steamLink.innerHTML = '<i class="fab fa-steam"></i>';
                media.appendChild(steamLink);
            }

            const meta = document.createElement('div');
            meta.className = 'cover-meta';

            const info = document.createElement('div');
            info.className = 'cover-info';

            const title = document.createElement('div');
            title.className = 'game-tile-name';
            title.textContent = item.name;
            title.title = item.name;

            const tag = document.createElement('div');
            tag.className = 'game-tile-tag';
            tag.textContent = item.tag || (item.type === 'tool' ? 'tool / software' : 'game');

            info.appendChild(title);
            info.appendChild(tag);
            meta.appendChild(info);

            card.appendChild(media);
            card.appendChild(meta);
            frag.appendChild(card);
        });
        vaultGrid.appendChild(frag);

        if (filtered.length > 12 && q.length === 0 && activeFilter === 'all') {
            vaultExpandBtn.style.display = 'inline-flex';
            vaultExpandBtn.innerHTML = showAll
                ? '<i class="fas fa-chevron-up"></i><span>SHOW FEWER</span>'
                : `<i class="fas fa-chevron-down"></i><span>SHOW ALL ${filtered.length}</span>`;
        } else {
            vaultExpandBtn.style.display = 'none';
        }
        onLayoutChange();
    }

    function renderPickedSpotlight(item, finalPick) {
        if (!pickBanner || !pickCoverWrap || !pickTitle || !pickTag || !pickKickerText || !pickSteamLink) return;
        pickBanner.classList.add('visible');
        pickBanner.classList.toggle('shuffling', !finalPick);
        pickKickerText.textContent = finalPick ? "tonight's random pick" : 'rolling library...';
        pickTitle.textContent = item.name;
        pickTag.textContent = item.tag || 'game';

        pickCoverWrap.innerHTML = '';
        pickCoverWrap.appendChild(createCoverVisual(item, 'pick-cover-img'));

        if (finalPick && item.appid) {
            pickSteamLink.style.display = 'inline-flex';
            pickSteamLink.href = `https://store.steampowered.com/app/${item.appid}/`;
        } else {
            pickSteamLink.style.display = 'none';
            pickSteamLink.href = '#';
        }
        if (finalPick) onLayoutChange();
    }

    function pickRandomGame() {
        const playable = allItems.filter(item => item.type !== 'tool');
        if (!playable.length || isRolling) return;

        isRolling = true;
        if (randomGameBtn) {
            randomGameBtn.disabled = true;
            randomGameBtn.classList.add('rolling');
        }
        if (pickRerollBtn) pickRerollBtn.disabled = true;

        const chosen = playable[Math.floor(Math.random() * playable.length)];
        let tick = 0;
        const totalTicks = 8;

        const timer = setInterval(() => {
            tick++;
            if (tick < totalTicks) {
                const candidate = playable[Math.floor(Math.random() * playable.length)];
                renderPickedSpotlight(candidate, false);
            } else {
                clearInterval(timer);
                isRolling = false;
                if (randomGameBtn) {
                    randomGameBtn.disabled = false;
                    randomGameBtn.classList.remove('rolling');
                }
                if (pickRerollBtn) pickRerollBtn.disabled = false;
                renderPickedSpotlight(chosen, true);
                showToast(`🎲 TONIGHT'S PICK: ${chosen.name.toUpperCase()}`);
            }
        }, 75);
    }

    if (vaultSearch) vaultSearch.addEventListener('input', renderVault);
    if (vaultExpandBtn) {
        vaultExpandBtn.addEventListener('click', () => {
            showAll = !showAll;
            renderVault();
        });
    }

    document.querySelectorAll('.filter-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            activeFilter = pill.dataset.filter;
            renderVault();
        });
    });

    if (randomGameBtn) randomGameBtn.addEventListener('click', pickRandomGame);
    if (pickRerollBtn) pickRerollBtn.addEventListener('click', pickRandomGame);
    if (pickCloseBtn && pickBanner) {
        pickCloseBtn.addEventListener('click', () => {
            pickBanner.classList.remove('visible');
            onLayoutChange();
        });
    }

    fetch('games.json')
        .then(r => {
            if (!r.ok) throw new Error(r.status);
            return r.json();
        })
        .then(data => {
            allItems = data;
            if (metricsGamesCount) metricsGamesCount.textContent = `${data.length}+`;
            renderVault();
        })
        .catch(() => {
            if (vaultGrid) {
                vaultGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:28px;color:#666;font-family:var(--font-mono);font-size:0.8rem;">Could not load games.json</div>';
            }
        });

    return { pickRandomGame };
}
