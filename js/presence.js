export function initPresence() {
    const LANYARD_ID = '1089547617521913987';
    const navPresenceBtn = document.getElementById('nav-presence-btn');
    const navPresenceDot = document.getElementById('nav-presence-dot');

    const monolithDot = document.getElementById('monolith-dot');
    const monolithStatusText = document.getElementById('monolith-status-text');
    const monolithAvatar = document.getElementById('monolith-avatar');
    const monolithUsername = document.getElementById('monolith-username');
    const monolithSub = document.getElementById('monolith-sub');

    const spBox = document.getElementById('monolith-spotify-box');
    const spArt = document.getElementById('mono-sp-art');
    const spIcon = document.getElementById('mono-sp-icon');
    const spSong = document.getElementById('mono-sp-song');
    const spArtist = document.getElementById('mono-sp-artist');
    const spFill = document.getElementById('sp-progress-fill');
    const spElapsed = document.getElementById('sp-elapsed');
    const spDuration = document.getElementById('sp-duration');
    const monolithCta = document.getElementById('monolith-cta');
    const monolithCtaLabel = document.getElementById('monolith-cta-label');

    let trackTimestamps = null;
    let gameStartTimestamp = null;
    let gameBaseLabel = '';
    let currentArtUrl = '';

    function normTs(val) {
        if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) return null;
        return val < 1e12 ? val * 1000 : val;
    }

    function fmtMs(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    function fmtElapsed(startMs) {
        const diffSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
        const hours = Math.floor(diffSec / 3600);
        const mins = Math.floor((diffSec % 3600) / 60);
        if (hours > 0) return `${hours}h ${mins}m elapsed`;
        if (mins > 0) return `${mins}m elapsed`;
        return '<1m elapsed';
    }

    function resolveActivityAsset(activity) {
        const raw = activity?.assets?.large_image;
        if (!raw || typeof raw !== 'string') return null;
        if (raw.startsWith('http://') || raw.startsWith('https://')) {
            return raw;
        }
        if (raw.startsWith('mp:external/')) {
            return `https://media.discordapp.net/external/${raw.slice(12)}`;
        }
        if (raw.startsWith('mp:')) {
            return `https://media.discordapp.net/${raw.slice(3)}`;
        }
        if (raw.startsWith('spotify:')) {
            return `https://i.scdn.co/image/${raw.slice(8)}`;
        }
        if (activity.application_id) {
            return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${raw}.png`;
        }
        return null;
    }

    function setActivityMedia(artUrl, iconClass) {
        if (spIcon) {
            spIcon.innerHTML = `<i class="${iconClass}"></i>`;
        }
        if (!artUrl || !spArt || !spBox) {
            currentArtUrl = '';
            if (spBox) spBox.classList.remove('has-art');
            if (spArt) spArt.removeAttribute('src');
            return;
        }
        if (artUrl === currentArtUrl && spArt.complete && spArt.naturalWidth > 0) {
            spBox.classList.add('has-art');
            return;
        }
        currentArtUrl = artUrl;
        spBox.classList.remove('has-art');
        spArt.onload = () => {
            if (currentArtUrl === artUrl) spBox.classList.add('has-art');
        };
        spArt.onerror = () => {
            if (currentArtUrl === artUrl) spBox.classList.remove('has-art');
        };
        spArt.src = artUrl;
    }

    function updateLiveTimers() {
        if (trackTimestamps && trackTimestamps.start && trackTimestamps.end) {
            const now = Date.now();
            const total = Math.max(1, trackTimestamps.end - trackTimestamps.start);
            const current = Math.min(total, Math.max(0, now - trackTimestamps.start));
            const pct = Math.min(100, (current / total) * 100);
            if (spFill) spFill.style.width = `${pct.toFixed(2)}%`;
            if (spElapsed) spElapsed.textContent = fmtMs(current);
            if (spDuration) spDuration.textContent = fmtMs(total);
            return;
        }
        if (gameStartTimestamp && !gameBaseLabel && spArtist) {
            spArtist.textContent = `Active session · ${fmtElapsed(gameStartTimestamp)}`;
        }
    }

    function isMusicApp(activity) {
        return /youtube music|yt music|bitchord|apple music|soundcloud|tidal|deezer|foobar|musicbee/i.test(activity?.name || '');
    }

    async function syncLanyard() {
        try {
            const res = await fetch(`https://api.lanyard.rest/v1/users/${LANYARD_ID}`);
            if (!res.ok) throw new Error(res.status);
            const payload = await res.json();
            if (!payload.success || !payload.data) throw new Error('invalid');

            const d = payload.data;
            const status = d.discord_status || 'offline';
            const user = d.discord_user;

            if (user) {
                if (monolithUsername) monolithUsername.textContent = (user.global_name || user.username || 'KAZEMIR-ZANE').toUpperCase();
                if (user.avatar && monolithAvatar) {
                    monolithAvatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
                }
            }

            const activities = d.activities || [];
            const musicRpc = activities.find(a =>
                (a.type === 2 && a.id !== 'spotify:1' && (a.name || '').toLowerCase() !== 'spotify')
                || (a.type === 0 && isMusicApp(a))
            );
            const gameActivity = activities.find(a => a.type === 0 && a !== musicRpc);
            const customStatus = activities.find(a => a.type === 4);

            if (d.listening_to_spotify && d.spotify) {
                const sp = d.spotify;
                const tsStart = normTs(sp.timestamps?.start);
                const tsEnd = normTs(sp.timestamps?.end);
                trackTimestamps = tsStart && tsEnd && tsEnd > tsStart ? { start: tsStart, end: tsEnd } : null;
                gameStartTimestamp = null;
                gameBaseLabel = '';

                if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot spotify';
                if (navPresenceBtn) navPresenceBtn.title = `Spotify: ${sp.song} — ${sp.artist}`;

                if (monolithDot) monolithDot.className = 'monolith-dot spotify';
                if (monolithStatusText) monolithStatusText.textContent = 'SPOTIFY LIVE';
                if (monolithSub) {
                    monolithSub.textContent = gameActivity ? `Playing ${gameActivity.name}` : `Discord · ${status.toUpperCase()}`;
                }

                if (spBox) {
                    spBox.classList.remove('ytm-live', 'game-active', 'standby');
                    spBox.classList.toggle('live', Boolean(trackTimestamps));
                }
                setActivityMedia(sp.album_art_url || null, 'fab fa-spotify');
                if (spSong) spSong.textContent = sp.song;
                if (spArtist) spArtist.textContent = sp.artist;

                if (monolithCta) monolithCta.href = sp.track_id ? `https://open.spotify.com/track/${sp.track_id}` : 'https://discord.gg/SxHNkeURdJ';
                if (monolithCtaLabel) monolithCtaLabel.textContent = sp.track_id ? 'OPEN SPOTIFY' : 'JOIN DISCORD';

                updateLiveTimers();
            } else if (musicRpc) {
                const isYtm = /youtube|yt music|bitchord/i.test(musicRpc.name || '');
                const tsStart = normTs(musicRpc.timestamps?.start);
                const tsEnd = normTs(musicRpc.timestamps?.end);
                const hasProgress = Boolean(tsStart && tsEnd && tsEnd > tsStart);

                trackTimestamps = hasProgress ? { start: tsStart, end: tsEnd } : null;
                gameStartTimestamp = null;
                gameBaseLabel = '';

                const trackTitle = musicRpc.details || musicRpc.name || 'Now Playing';
                const trackArtist = musicRpc.state || (isYtm ? 'YouTube Music' : (musicRpc.name || 'Listening'));

                if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot ytm';
                if (navPresenceBtn) navPresenceBtn.title = `${isYtm ? 'YouTube Music' : musicRpc.name}: ${trackTitle} — ${trackArtist}`;

                if (monolithDot) monolithDot.className = 'monolith-dot ytm';
                if (monolithStatusText) monolithStatusText.textContent = isYtm ? 'YOUTUBE MUSIC' : `${(musicRpc.name || 'MUSIC').toUpperCase()} LIVE`;
                if (monolithSub) {
                    monolithSub.textContent = gameActivity ? `Playing ${gameActivity.name}` : `Listening · ${musicRpc.name || 'YouTube Music'}`;
                }

                if (spBox) {
                    spBox.classList.remove('game-active', 'standby');
                    spBox.classList.add('ytm-live');
                    spBox.classList.toggle('live', hasProgress);
                }
                setActivityMedia(resolveActivityAsset(musicRpc), isYtm ? 'fab fa-youtube' : 'fas fa-music');
                if (spSong) spSong.textContent = trackTitle;
                if (spArtist) spArtist.textContent = trackArtist;

                if (isYtm && musicRpc.details) {
                    if (monolithCta) monolithCta.href = `https://music.youtube.com/search?q=${encodeURIComponent(`${musicRpc.details} ${musicRpc.state || ''}`.trim())}`;
                    if (monolithCtaLabel) monolithCtaLabel.textContent = 'OPEN YT MUSIC';
                } else {
                    if (monolithCta) monolithCta.href = 'https://discord.gg/SxHNkeURdJ';
                    if (monolithCtaLabel) monolithCtaLabel.textContent = 'JOIN DISCORD';
                }

                updateLiveTimers();
            } else {
                trackTimestamps = null;
                if (navPresenceDot) navPresenceDot.className = `nav-presence-dot ${status}`;
                if (monolithDot) monolithDot.className = `monolith-dot ${status}`;
                if (monolithStatusText) monolithStatusText.textContent = `DISCORD · ${status.toUpperCase()}`;
                if (spBox) spBox.classList.remove('live', 'ytm-live');

                if (gameActivity) {
                    const detailParts = [gameActivity.details, gameActivity.state].filter(Boolean);
                    gameBaseLabel = detailParts.join(' · ');
                    gameStartTimestamp = normTs(gameActivity.timestamps?.start);

                    if (spBox) {
                        spBox.classList.remove('standby');
                        spBox.classList.add('game-active');
                    }
                    setActivityMedia(resolveActivityAsset(gameActivity), 'fas fa-gamepad');

                    if (navPresenceBtn) navPresenceBtn.title = `Playing ${gameActivity.name}`;
                    if (monolithSub) monolithSub.textContent = `Playing ${gameActivity.name}`;
                    if (spSong) spSong.textContent = gameActivity.name;
                    if (spArtist) {
                        spArtist.textContent = gameBaseLabel
                            || (gameStartTimestamp ? `Active session · ${fmtElapsed(gameStartTimestamp)}` : 'Active Discord session');
                    }
                } else if (customStatus && customStatus.state) {
                    gameStartTimestamp = null;
                    gameBaseLabel = '';
                    if (spBox) {
                        spBox.classList.remove('game-active', 'has-art');
                        spBox.classList.add('standby');
                    }
                    setActivityMedia(null, 'fas fa-music');

                    if (navPresenceBtn) navPresenceBtn.title = customStatus.state;
                    if (monolithSub) monolithSub.textContent = customStatus.state;
                    if (spSong) spSong.textContent = 'Music Standby';
                    if (spArtist) spArtist.textContent = customStatus.state;
                } else {
                    gameStartTimestamp = null;
                    gameBaseLabel = '';
                    if (spBox) {
                        spBox.classList.remove('game-active', 'has-art');
                        spBox.classList.add('standby');
                    }
                    setActivityMedia(null, 'fas fa-music');

                    const label = status === 'offline' ? 'Offline · Sumatera Utara' : 'Arch Linux · Hyprland';
                    if (navPresenceBtn) navPresenceBtn.title = `Discord ${status}: ${label}`;
                    if (monolithSub) monolithSub.textContent = label;
                    if (spSong) spSong.textContent = 'Music Standby';
                    if (spArtist) spArtist.textContent = 'Standby · No active track';
                }

                if (monolithCta) monolithCta.href = 'https://discord.gg/SxHNkeURdJ';
                if (monolithCtaLabel) monolithCtaLabel.textContent = 'JOIN DISCORD';
            }
        } catch (_) {
            trackTimestamps = null;
            gameStartTimestamp = null;
            gameBaseLabel = '';
            if (spBox) {
                spBox.classList.remove('live', 'ytm-live', 'game-active', 'has-art');
                spBox.classList.add('standby');
            }
            setActivityMedia(null, 'fas fa-music');
            if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot';
            if (monolithStatusText) monolithStatusText.textContent = 'STANDBY';
            if (monolithSub) monolithSub.textContent = 'Sumatera Utara, ID';
        }
    }

    syncLanyard();
    setInterval(syncLanyard, 15000);
    setInterval(updateLiveTimers, 1000);
}