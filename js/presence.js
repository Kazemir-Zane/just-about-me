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
    const spSong = document.getElementById('mono-sp-song');
    const spArtist = document.getElementById('mono-sp-artist');
    const spFill = document.getElementById('sp-progress-fill');
    const spElapsed = document.getElementById('sp-elapsed');
    const spDuration = document.getElementById('sp-duration');
    const monolithCta = document.getElementById('monolith-cta');
    const monolithCtaLabel = document.getElementById('monolith-cta-label');

    let spotifyTimestamps = null;

    function fmtMs(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    function updateSpotifyProgress() {
        if (!spotifyTimestamps || !spotifyTimestamps.start || !spotifyTimestamps.end) return;
        const now = Date.now();
        const total = Math.max(1, spotifyTimestamps.end - spotifyTimestamps.start);
        const current = Math.min(total, Math.max(0, now - spotifyTimestamps.start));
        const pct = Math.min(100, (current / total) * 100);
        if (spFill) spFill.style.width = `${pct.toFixed(2)}%`;
        if (spElapsed) spElapsed.textContent = fmtMs(current);
        if (spDuration) spDuration.textContent = fmtMs(total);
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
                if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot spotify';
                if (navPresenceBtn) navPresenceBtn.title = `Spotify: ${sp.song} — ${sp.artist}`;

                if (monolithDot) monolithDot.className = 'monolith-dot spotify';
                if (monolithStatusText) monolithStatusText.textContent = 'SPOTIFY LIVE';
                if (monolithSub) monolithSub.textContent = `Discord · ${status.toUpperCase()}`;

                if (spBox) spBox.classList.add('live');
                if (spArt) spArt.src = sp.album_art_url;
                if (spSong) spSong.textContent = sp.song;
                if (spArtist) spArtist.textContent = sp.artist;

                if (monolithCta) monolithCta.href = sp.track_id ? `https://open.spotify.com/track/${sp.track_id}` : 'https://discord.gg/SxHNkeURdJ';
                if (monolithCtaLabel) monolithCtaLabel.textContent = sp.track_id ? 'OPEN SPOTIFY' : 'JOIN DISCORD';

                updateSpotifyProgress();
            } else {
                spotifyTimestamps = null;
                if (navPresenceDot) navPresenceDot.className = `nav-presence-dot ${status}`;
                if (monolithDot) monolithDot.className = `monolith-dot ${status}`;
                if (monolithStatusText) monolithStatusText.textContent = `DISCORD · ${status.toUpperCase()}`;
                if (spBox) spBox.classList.remove('live');

                if (nonSpotify) {
                    if (navPresenceBtn) navPresenceBtn.title = `Playing ${nonSpotify.name}`;
                    if (monolithSub) monolithSub.textContent = `Playing ${nonSpotify.name}`;
                    if (spSong) spSong.textContent = nonSpotify.name;
                    if (spArtist) spArtist.textContent = nonSpotify.details || 'Active Discord session';
                } else if (customStatus && customStatus.state) {
                    if (navPresenceBtn) navPresenceBtn.title = customStatus.state;
                    if (monolithSub) monolithSub.textContent = customStatus.state;
                    if (spSong) spSong.textContent = 'Spotify Standby';
                    if (spArtist) spArtist.textContent = customStatus.state;
                } else {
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
            if (navPresenceDot) navPresenceDot.className = 'nav-presence-dot';
            if (monolithStatusText) monolithStatusText.textContent = 'STANDBY';
            if (monolithSub) monolithSub.textContent = 'Sumatera Utara, ID';
        }
    }

    syncLanyard();
    setInterval(syncLanyard, 15000);
    setInterval(updateSpotifyProgress, 1000);
}
