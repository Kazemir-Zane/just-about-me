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

    let spotifyTimestamps = null;
    let gameStartTimestamp = null;
    let gameBaseLabel = '';
    let currentArtUrl = '';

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
        if (raw.startsWith('mp:external/')) {
            return `https://media.discordapp.net/external/${raw.slice(12)}`;
        }
        if (raw.startsWith('mp:')) {
            return `https://media.discordapp.net/${raw.slice(3)}`;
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
        if (spotifyTimestamps && spotifyTimestamps.start && spotifyTimestamps.end) {
            const now = Date.now();
            const total = Math.max(1, spotifyTimestamps.end - spotifyTimestamps.start);
            const current = Math.min(total, Math.max(0, now - spotifyTimestamps.start));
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

            const nonSpotify = (d.activities || []).find(a => a.type === 0);
            const customStatus = (d.activities || []).find(a => a.type === 4);

            if (d.listening_to_spotify && d.spotify) {
                const sp = d.spotify;
                spotifyTimestamps = sp.timestamps || null;
                gameStartTimestamp = null;
                gameBaseLabel = '';

                if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot spotify';
                if (navPresenceBtn) navPresenceBtn.title = `Spotify: ${sp.song} — ${sp.artist}`;

                if (monolithDot) monolithDot.className = 'monolith-dot spotify';
                if (monolithStatusText) monolithStatusText.textContent = 'SPOTIFY LIVE';
                if (monolithSub) {
                    monolithSub.textContent = nonSpotify ? `Playing ${nonSpotify.name}` : `Discord · ${status.toUpperCase()}`;
                }

                if (spBox) {
                    spBox.classList.add('live');
                    spBox.classList.remove('game-active');
                }
                setActivityMedia(sp.album_art_url || null, 'fab fa-spotify');
                if (spSong) spSong.textContent = sp.song;
                if (spArtist) spArtist.textContent = sp.artist;

                if (monolithCta) monolithCta.href = sp.track_id ? `https://open.spotify.com/track/${sp.track_id}` : 'https://discord.gg/SxHNkeURdJ';
                if (monolithCtaLabel) monolithCtaLabel.textContent = sp.track_id ? 'OPEN SPOTIFY' : 'JOIN DISCORD';

                updateLiveTimers();
            } else {
                spotifyTimestamps = null;
                if (navPresenceDot) navPresenceDot.className = `nav-presence-dot ${status}`;
                if (monolithDot) monolithDot.className = `monolith-dot ${status}`;
                if (monolithStatusText) monolithStatusText.textContent = `DISCORD · ${status.toUpperCase()}`;
                if (spBox) spBox.classList.remove('live');

                if (nonSpotify) {
                    const detailParts = [nonSpotify.details, nonSpotify.state].filter(Boolean);
                    gameBaseLabel = detailParts.join(' · ');
                    gameStartTimestamp = nonSpotify.timestamps && nonSpotify.timestamps.start ? nonSpotify.timestamps.start : null;

                    if (spBox) spBox.classList.add('game-active');
                    setActivityMedia(resolveActivityAsset(nonSpotify), 'fas fa-gamepad');

                    if (navPresenceBtn) navPresenceBtn.title = `Playing ${nonSpotify.name}`;
                    if (monolithSub) monolithSub.textContent = `Playing ${nonSpotify.name}`;
                    if (spSong) spSong.textContent = nonSpotify.name;
                    if (spArtist) {
                        spArtist.textContent = gameBaseLabel
                            || (gameStartTimestamp ? `Active session · ${fmtElapsed(gameStartTimestamp)}` : 'Active Discord session');
                    }
                } else if (customStatus && customStatus.state) {
                    gameStartTimestamp = null;
                    gameBaseLabel = '';
                    if (spBox) spBox.classList.remove('game-active', 'has-art');
                    setActivityMedia(null, 'fab fa-spotify');

                    if (navPresenceBtn) navPresenceBtn.title = customStatus.state;
                    if (monolithSub) monolithSub.textContent = customStatus.state;
                    if (spSong) spSong.textContent = 'Spotify Standby';
                    if (spArtist) spArtist.textContent = customStatus.state;
                } else {
                    gameStartTimestamp = null;
                    gameBaseLabel = '';
                    if (spBox) spBox.classList.remove('game-active', 'has-art');
                    setActivityMedia(null, 'fab fa-spotify');

                    const label = status === 'offline' ? 'Offline · Sumatera Utara' : 'Arch Linux · Hyprland';
                    if (navPresenceBtn) navPresenceBtn.title = `Discord ${status}: ${label}`;
                    if (monolithSub) monolithSub.textContent = label;
                    if (spSong) spSong.textContent = 'Spotify Standby';
                    if (spArtist) spArtist.textContent = 'Standby · No active track';
                }

                if (monolithCta) monolithCta.href = 'https://discord.gg/SxHNkeURdJ';
                if (monolithCtaLabel) monolithCtaLabel.textContent = 'JOIN DISCORD';
            }
        } catch (_) {
            spotifyTimestamps = null;
            gameStartTimestamp = null;
            gameBaseLabel = '';
            if (spBox) spBox.classList.remove('live', 'game-active', 'has-art');
            setActivityMedia(null, 'fab fa-spotify');
            if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot';
            if (monolithStatusText) monolithStatusText.textContent = 'STANDBY';
            if (monolithSub) monolithSub.textContent = 'Sumatera Utara, ID';
        }
    }

    syncLanyard();
    setInterval(syncLanyard, 15000);
    setInterval(updateLiveTimers, 1000);
}