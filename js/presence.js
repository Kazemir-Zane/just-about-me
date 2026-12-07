export function initPresence() {
    const LANYARD_ID = '1089547617521913987';
    const DISCORD_INVITE = 'https://discord.gg/SxHNkeURdJ';

    const navPresenceBtn = document.getElementById('nav-presence-btn');
    const navPresenceDot = document.getElementById('nav-presence-dot');

    const monolithDot = document.getElementById('monolith-dot');
    const monolithStatusText = document.getElementById('monolith-status-text');
    const monolithAvatar = document.getElementById('monolith-avatar');
    const monolithPresenceRing = document.getElementById('monolith-presence-ring');
    const monolithUsername = document.getElementById('monolith-username');
    const monolithSub = document.getElementById('monolith-sub');

    const gameBox = document.getElementById('monolith-game-box');
    const gameElapsedEl = document.getElementById('mono-game-elapsed');
    const gameMedia = document.getElementById('mono-game-media');
    const gameArt = document.getElementById('mono-game-art');
    const gameIcon = document.getElementById('mono-game-icon');
    const gameNameEl = document.getElementById('mono-game-name');
    const gameDetailsEl = document.getElementById('mono-game-details');
    const gameStateEl = document.getElementById('mono-game-state');

    const musicBox = document.getElementById('monolith-music-box');
    const musicSourceIconEl = document.getElementById('mono-music-source-icon');
    const musicSourceLabelEl = document.getElementById('mono-music-source-label');
    const musicMedia = document.getElementById('mono-music-media');
    const musicArt = document.getElementById('mono-music-art');
    const musicIcon = document.getElementById('mono-music-icon');
    const musicSongEl = document.getElementById('mono-music-song');
    const musicArtistEl = document.getElementById('mono-music-artist');
    const musicProgressWrap = document.getElementById('mono-music-progress');
    const spFill = document.getElementById('sp-progress-fill');
    const spElapsed = document.getElementById('sp-elapsed');
    const spDuration = document.getElementById('sp-duration');

    const standbyBox = document.getElementById('monolith-standby-box');
    const standbyTitleEl = document.getElementById('mono-standby-title');
    const standbySubEl = document.getElementById('mono-standby-sub');

    const monolithCta = document.getElementById('monolith-cta');
    const monolithCtaLabel = document.getElementById('monolith-cta-label');

    const mediaState = {
        game: { key: '', token: 0 },
        music: { key: '', token: 0 }
    };
    const steamAppMap = new Map();
    let lastPresenceData = null;
    let currentAvatarUrl = '';
    let gameStartTimestamp = null;
    let musicTimestamps = null;

    let ws = null;
    let heartbeatTimer = null;
    let reconnectTimer = null;
    let reconnectDelay = 3000;
    let isDisposed = false;

    function normName(str) {
        return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function normTs(val) {
        if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) return null;
        return val < 1e12 ? val * 1000 : val;
    }

    function fmtTrackTime(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        if (h > 0) {
            return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    function fmtElapsedClock(startMs) {
        const diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
        const h = Math.floor(diffSec / 3600);
        const m = Math.floor((diffSec % 3600) / 60);
        const s = diffSec % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} elapsed`;
    }

    function isMusicApp(activity) {
        return /youtube music|yt music|spotify|apple music|soundcloud|bitchord|tidal|deezer|foobar|musicbee/i.test(activity?.name || '');
    }

    function extractExternalOriginUrl(mpExternalPath) {
        const match = mpExternalPath.match(/\/(https?)\/(.+)$/);
        if (!match) return null;
        return `${match[1]}://${match[2]}`;
    }

    function pushUnique(list, url) {
        if (url && typeof url === 'string' && !list.includes(url)) {
            list.push(url);
        }
    }

    function lookupSteamAppId(gameName) {
        const key = normName(gameName);
        if (!key) return null;
        if (steamAppMap.has(key)) return steamAppMap.get(key);
        for (const [entryKey, appid] of steamAppMap.entries()) {
            if (entryKey && (key.includes(entryKey) || entryKey.includes(key))) {
                return appid;
            }
        }
        return null;
    }

    function resolveGameImage(activity) {
        const urls = [];
        const raw = activity?.assets?.large_image;

        if (raw && typeof raw === 'string') {
            if (raw.startsWith('mp:external/')) {
                const stripped = raw.replace(/^mp:external\//, '');
                pushUnique(urls, `https://media.discordapp.net/external/${stripped}`);
                pushUnique(urls, extractExternalOriginUrl(stripped));
            } else if (raw.startsWith('https://') || raw.startsWith('http://')) {
                pushUnique(urls, raw);
            } else if (raw.startsWith('mp:')) {
                pushUnique(urls, `https://media.discordapp.net/${raw.slice(3)}`);
            } else if (activity.application_id) {
                pushUnique(urls, `https://cdn.discordapp.com/app-assets/${activity.application_id}/${raw}.png`);
            }
        }

        if (activity?.application_id) {
            pushUnique(urls, `https://dcdn.dstn.to/app-icons/${activity.application_id}.png`);
        }

        const appid = lookupSteamAppId(activity?.name);
        if (appid) {
            pushUnique(urls, `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`);
            pushUnique(urls, `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/header.jpg`);
        }

        return urls;
    }

    function resolveMusicImage(spotifyData, activity) {
        const urls = [];

        if (spotifyData && typeof spotifyData.album_art_url === 'string' && spotifyData.album_art_url.trim()) {
            pushUnique(urls, spotifyData.album_art_url.trim());
            return urls;
        }

        const raw = activity?.assets?.large_image;
        if (!raw || typeof raw !== 'string') return urls;

        if (raw.startsWith('mp:external/')) {
            const stripped = raw.replace(/^mp:external\//, '');
            pushUnique(urls, `https://media.discordapp.net/external/${stripped}`);
            pushUnique(urls, extractExternalOriginUrl(stripped));
        } else if (raw.startsWith('spotify:')) {
            pushUnique(urls, `https://i.scdn.co/image/${raw.slice(8)}`);
        } else if (raw.startsWith('https://') || raw.startsWith('http://')) {
            pushUnique(urls, raw);
        } else if (raw.startsWith('mp:')) {
            pushUnique(urls, `https://media.discordapp.net/${raw.slice(3)}`);
        } else if (activity.application_id) {
            pushUnique(urls, `https://cdn.discordapp.com/app-assets/${activity.application_id}/${raw}.png`);
        }

        return urls;
    }

    function bindMedia(slot, mediaEl, imgEl, iconEl, urls, iconClass) {
        if (iconEl && iconEl.firstElementChild) {
            iconEl.firstElementChild.className = iconClass;
        }
        const state = mediaState[slot];
        const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
        const nextKey = list.join('|');

        if (!list.length || !imgEl || !mediaEl) {
            state.key = '';
            state.token += 1;
            if (mediaEl) mediaEl.classList.remove('has-art');
            if (imgEl) {
                imgEl.onload = null;
                imgEl.onerror = null;
                imgEl.removeAttribute('src');
            }
            return;
        }

        if (nextKey === state.key && imgEl.complete && imgEl.naturalWidth > 0) {
            mediaEl.classList.add('has-art');
            return;
        }

        state.key = nextKey;
        const token = ++state.token;
        let idx = 0;

        mediaEl.classList.remove('has-art');
        imgEl.referrerPolicy = 'no-referrer';

        function tryLoad() {
            if (state.token !== token) return;
            if (idx >= list.length) {
                mediaEl.classList.remove('has-art');
                imgEl.onload = null;
                imgEl.onerror = null;
                imgEl.removeAttribute('src');
                return;
            }
            const candidate = list[idx++];
            imgEl.onload = () => {
                if (state.token !== token) return;
                if (imgEl.naturalWidth > 0) {
                    mediaEl.classList.add('has-art');
                } else {
                    tryLoad();
                }
            };
            imgEl.onerror = () => {
                if (state.token !== token) return;
                tryLoad();
            };
            imgEl.src = candidate;
        }

        tryLoad();
    }

    function parseActivities(data) {
        const activities = Array.isArray(data.activities) ? data.activities : [];
        let music = null;
        let matchedMusicRpc = null;

        if (data.listening_to_spotify && data.spotify) {
            const sp = data.spotify;
            const start = normTs(sp.timestamps?.start);
            const end = normTs(sp.timestamps?.end);
            music = {
                sourceKey: 'spotify',
                sourceLabel: 'SPOTIFY',
                badgeLabel: 'SPOTIFY LIVE',
                iconClass: 'fab fa-spotify',
                song: sp.song || 'Unknown Track',
                artist: sp.artist || 'Spotify',
                artUrls: resolveMusicImage(sp, null),
                timestamps: start && end && end > start ? { start, end } : null,
                ctaUrl: sp.track_id ? `https://open.spotify.com/track/${sp.track_id}` : null,
                ctaLabel: sp.track_id ? 'OPEN SPOTIFY' : null
            };
        } else {
            matchedMusicRpc = activities.find(a => a && a.type !== 4 && (a.type === 2 || isMusicApp(a))) || null;
            if (matchedMusicRpc) {
                const name = matchedMusicRpc.name || '';
                const isSpotify = /spotify/i.test(name);
                const isYtm = /youtube|yt music|bitchord/i.test(name);
                const isApple = /apple music/i.test(name);
                const isSoundCloud = /soundcloud/i.test(name);

                let sourceKey = 'other';
                let sourceLabel = (name || 'MUSIC').toUpperCase();
                let badgeLabel = `${sourceLabel} LIVE`;
                let iconClass = 'fas fa-music';

                if (isSpotify) {
                    sourceKey = 'spotify';
                    sourceLabel = 'SPOTIFY';
                    badgeLabel = 'SPOTIFY LIVE';
                    iconClass = 'fab fa-spotify';
                } else if (isYtm) {
                    sourceKey = 'ytm';
                    sourceLabel = 'YOUTUBE MUSIC';
                    badgeLabel = 'YT MUSIC';
                    iconClass = 'fab fa-youtube';
                } else if (isApple) {
                    sourceLabel = 'APPLE MUSIC';
                    badgeLabel = 'APPLE MUSIC';
                    iconClass = 'fab fa-apple';
                } else if (isSoundCloud) {
                    sourceLabel = 'SOUNDCLOUD';
                    badgeLabel = 'SOUNDCLOUD';
                    iconClass = 'fab fa-soundcloud';
                }

                const start = normTs(matchedMusicRpc.timestamps?.start);
                const end = normTs(matchedMusicRpc.timestamps?.end);
                const song = matchedMusicRpc.details || matchedMusicRpc.name || 'Now Playing';
                const artist = matchedMusicRpc.state || sourceLabel;

                let ctaUrl = null;
                let ctaLabel = null;
                if (isYtm && matchedMusicRpc.details) {
                    ctaUrl = `https://music.youtube.com/search?q=${encodeURIComponent(`${matchedMusicRpc.details} ${matchedMusicRpc.state || ''}`.trim())}`;
                    ctaLabel = 'OPEN YT MUSIC';
                } else if (isSpotify && matchedMusicRpc.sync_id) {
                    ctaUrl = `https://open.spotify.com/track/${matchedMusicRpc.sync_id}`;
                    ctaLabel = 'OPEN SPOTIFY';
                }

                music = {
                    sourceKey,
                    sourceLabel,
                    badgeLabel,
                    iconClass,
                    song,
                    artist,
                    artUrls: resolveMusicImage(null, matchedMusicRpc),
                    timestamps: start && end && end > start ? { start, end } : null,
                    ctaUrl,
                    ctaLabel
                };
            }
        }

        const gameRpc = activities.find(a => a && a.type === 0 && !isMusicApp(a) && a !== matchedMusicRpc) || null;
        const game = gameRpc
            ? {
                name: gameRpc.name || 'Active App',
                details: gameRpc.details || '',
                state: gameRpc.state || '',
                artUrls: resolveGameImage(gameRpc),
                startTs: normTs(gameRpc.timestamps?.start)
            }
            : null;

        const customStatus = activities.find(a => a && a.type === 4) || null;

        return { game, music, customStatus };
    }

    function updateLiveTimers() {
        if (gameStartTimestamp && gameElapsedEl) {
            gameElapsedEl.textContent = fmtElapsedClock(gameStartTimestamp);
        }
        if (musicTimestamps && musicTimestamps.start && musicTimestamps.end) {
            const now = Date.now();
            const total = Math.max(1, musicTimestamps.end - musicTimestamps.start);
            const current = Math.min(total, Math.max(0, now - musicTimestamps.start));
            const pct = Math.min(100, (current / total) * 100);
            if (spFill) spFill.style.width = `${pct.toFixed(2)}%`;
            if (spElapsed) spElapsed.textContent = fmtTrackTime(current);
            if (spDuration) spDuration.textContent = fmtTrackTime(total);
        }
    }

    function setCta(url, label) {
        if (monolithCta) monolithCta.href = url || DISCORD_INVITE;
        if (monolithCtaLabel) monolithCtaLabel.textContent = label || 'JOIN DISCORD';
    }

    function renderPresence(data) {
        lastPresenceData = data;
        const status = data.discord_status || 'offline';
        const user = data.discord_user;

        if (user) {
            if (monolithUsername) {
                monolithUsername.textContent = (user.global_name || user.username || 'KAZEMIR-ZANE').toUpperCase();
            }
            if (user.avatar && monolithAvatar) {
                const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
                const nextAvatarUrl = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`;
                if (nextAvatarUrl !== currentAvatarUrl) {
                    currentAvatarUrl = nextAvatarUrl;
                    monolithAvatar.src = nextAvatarUrl;
                }
            }
        }

        if (monolithPresenceRing) {
            monolithPresenceRing.className = `monolith-presence-ring ${status}`;
        }

        const { game, music, customStatus } = parseActivities(data);

        if (monolithSub) {
            if (customStatus && customStatus.state) {
                monolithSub.textContent = customStatus.state;
            } else {
                monolithSub.textContent = status === 'offline' ? 'Offline · Sumatera Utara' : `Discord · ${status.toUpperCase()}`;
            }
        }

        if (game) {
            gameStartTimestamp = game.startTs;
            if (gameBox) gameBox.hidden = false;
            if (gameNameEl) gameNameEl.textContent = game.name;

            if (gameDetailsEl) {
                gameDetailsEl.textContent = game.details;
                gameDetailsEl.hidden = !game.details;
            }
            if (gameStateEl) {
                gameStateEl.textContent = game.state;
                gameStateEl.hidden = !game.state;
            }
            if (gameElapsedEl) {
                gameElapsedEl.hidden = !game.startTs;
            }
            bindMedia('game', gameMedia, gameArt, gameIcon, game.artUrls, 'fas fa-gamepad');
        } else {
            gameStartTimestamp = null;
            if (gameBox) gameBox.hidden = true;
            if (gameElapsedEl) gameElapsedEl.hidden = true;
            bindMedia('game', gameMedia, gameArt, gameIcon, [], 'fas fa-gamepad');
        }

        if (music) {
            musicTimestamps = music.timestamps;
            if (musicBox) {
                musicBox.hidden = false;
                musicBox.classList.remove('source-spotify', 'source-ytm', 'source-other');
                musicBox.classList.add(`source-${music.sourceKey}`);
            }
            if (musicSourceIconEl) musicSourceIconEl.className = music.iconClass;
            if (musicSourceLabelEl) musicSourceLabelEl.textContent = music.sourceLabel;
            if (musicSongEl) musicSongEl.textContent = music.song;
            if (musicArtistEl) musicArtistEl.textContent = music.artist;
            if (musicProgressWrap) musicProgressWrap.hidden = !music.timestamps;
            bindMedia('music', musicMedia, musicArt, musicIcon, music.artUrls, music.iconClass);
        } else {
            musicTimestamps = null;
            if (musicBox) {
                musicBox.hidden = true;
                musicBox.classList.remove('source-spotify', 'source-ytm', 'source-other');
            }
            if (musicProgressWrap) musicProgressWrap.hidden = true;
            bindMedia('music', musicMedia, musicArt, musicIcon, [], 'fas fa-music');
        }

        if (game && music) {
            if (standbyBox) standbyBox.hidden = true;
            if (monolithDot) monolithDot.className = 'monolith-dot dual';
            if (monolithStatusText) monolithStatusText.textContent = 'GAMING + MUSIC';
            if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot dual';
            if (navPresenceBtn) navPresenceBtn.title = `Playing ${game.name} · ${music.sourceLabel}: ${music.song}`;
            setCta(music.ctaUrl, music.ctaLabel);
        } else if (game) {
            if (standbyBox) standbyBox.hidden = true;
            if (monolithDot) monolithDot.className = 'monolith-dot gaming';
            if (monolithStatusText) monolithStatusText.textContent = 'PLAYING';
            if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot gaming';
            if (navPresenceBtn) navPresenceBtn.title = `Playing ${game.name}`;
            setCta(null, null);
        } else if (music) {
            if (standbyBox) standbyBox.hidden = true;
            const dotClass = music.sourceKey === 'spotify' ? 'spotify' : (music.sourceKey === 'ytm' ? 'ytm' : status);
            if (monolithDot) monolithDot.className = `monolith-dot ${dotClass}`;
            if (monolithStatusText) monolithStatusText.textContent = music.badgeLabel;
            if (navPresenceDot) navPresenceDot.className = `nav-presence-dot ${dotClass}`;
            if (navPresenceBtn) navPresenceBtn.title = `${music.sourceLabel}: ${music.song} — ${music.artist}`;
            setCta(music.ctaUrl, music.ctaLabel);
        } else {
            if (standbyBox) standbyBox.hidden = false;
            if (standbyTitleEl) standbyTitleEl.textContent = status === 'offline' ? 'Offline' : 'Standby';
            if (standbySubEl) {
                standbySubEl.textContent = (customStatus && customStatus.state)
                    ? customStatus.state
                    : 'No active game or music session';
            }
            if (monolithDot) monolithDot.className = `monolith-dot ${status}`;
            if (monolithStatusText) monolithStatusText.textContent = `DISCORD · ${status.toUpperCase()}`;
            if (navPresenceDot) navPresenceDot.className = `nav-presence-dot ${status}`;
            if (navPresenceBtn) {
                const label = (customStatus && customStatus.state)
                    ? customStatus.state
                    : (status === 'offline' ? 'Offline · Sumatera Utara' : 'Arch Linux · Hyprland');
                navPresenceBtn.title = `Discord ${status}: ${label}`;
            }
            setCta(null, null);
        }

        updateLiveTimers();
    }

    function renderErrorState() {
        gameStartTimestamp = null;
        musicTimestamps = null;
        if (gameBox) gameBox.hidden = true;
        if (musicBox) musicBox.hidden = true;
        if (standbyBox) standbyBox.hidden = false;
        bindMedia('game', gameMedia, gameArt, gameIcon, [], 'fas fa-gamepad');
        bindMedia('music', musicMedia, musicArt, musicIcon, [], 'fas fa-music');
        if (standbyTitleEl) standbyTitleEl.textContent = 'Standby';
        if (standbySubEl) standbySubEl.textContent = 'Waiting for Lanyard signal';
        if (monolithPresenceRing) monolithPresenceRing.className = 'monolith-presence-ring offline';
        if (monolithDot) monolithDot.className = 'monolith-dot';
        if (monolithStatusText) monolithStatusText.textContent = 'STANDBY';
        if (monolithSub) monolithSub.textContent = 'Sumatera Utara, ID';
        if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot';
        setCta(null, null);
    }

    async function loadSteamMap() {
        try {
            const res = await fetch('games.json');
            if (!res.ok) return;
            const items = await res.json();
            if (!Array.isArray(items)) return;
            items.forEach((item) => {
                if (item && item.name && item.appid) {
                    steamAppMap.set(normName(item.name), item.appid);
                }
            });
            if (lastPresenceData && !gameMedia?.classList.contains('has-art')) {
                renderPresence(lastPresenceData);
            }
        } catch (_) {}
    }

    async function fetchLanyard() {
        try {
            const res = await fetch(`https://api.lanyard.rest/v1/users/${LANYARD_ID}`);
            if (!res.ok) throw new Error(res.status);
            const payload = await res.json();
            if (!payload.success || !payload.data) throw new Error('invalid');
            renderPresence(payload.data);
        } catch (_) {
            if (!ws || ws.readyState !== WebSocket.OPEN) {
                renderErrorState();
            }
        }
    }

    function stopHeartbeat() {
        if (heartbeatTimer) {
            clearInterval(heartbeatTimer);
            heartbeatTimer = null;
        }
    }

    function connectSocket() {
        if (isDisposed || typeof WebSocket === 'undefined') return;
        try {
            ws = new WebSocket('wss://api.lanyard.rest/socket');
        } catch (_) {
            return;
        }

        ws.addEventListener('open', () => {
            reconnectDelay = 3000;
        });

        ws.addEventListener('message', (event) => {
            let msg;
            try {
                msg = JSON.parse(event.data);
            } catch (_) {
                return;
            }
            if (msg.op === 1 && msg.d && msg.d.heartbeat_interval) {
                stopHeartbeat();
                ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: LANYARD_ID } }));
                heartbeatTimer = setInterval(() => {
                    if (ws && ws.readyState === WebSocket.OPEN) {
                        ws.send(JSON.stringify({ op: 3 }));
                    }
                }, msg.d.heartbeat_interval);
            } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') && msg.d) {
                renderPresence(msg.d);
            }
        });

        ws.addEventListener('close', () => {
            stopHeartbeat();
            ws = null;
            if (isDisposed) return;
            reconnectTimer = setTimeout(() => {
                reconnectDelay = Math.min(reconnectDelay * 2, 30000);
                connectSocket();
            }, reconnectDelay);
        });

        ws.addEventListener('error', () => {
            if (ws) ws.close();
        });
    }

    loadSteamMap();
    fetchLanyard();
    connectSocket();

    const tickTimer = setInterval(updateLiveTimers, 1000);
    const pollTimer = setInterval(() => {
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            fetchLanyard();
        }
    }, 20000);

    window.addEventListener('beforeunload', () => {
        isDisposed = true;
        clearInterval(tickTimer);
        clearInterval(pollTimer);
        stopHeartbeat();
        if (reconnectTimer) clearTimeout(reconnectTimer);
        if (ws) ws.close();
    }, { once: true });
}
