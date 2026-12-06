export function initAudio(showToast) {
    const bgMusic = document.getElementById('bg-music');
    const navAudioBtn = document.getElementById('nav-audio-btn');

    if (!bgMusic || !navAudioBtn) return { toggleAudio: () => {} };

    bgMusic.volume = 0.42;

    function syncAudioUI(playing) {
        navAudioBtn.classList.toggle('playing', playing);
        navAudioBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }

    function toggleAudio() {
        if (bgMusic.paused) {
            bgMusic.play()
                .then(() => {
                    syncAudioUI(true);
                    showToast('🎵 LO-FI TAPE: ON (Tea Time — 샛별)', 2000);
                })
                .catch(() => showToast('Tap audio button again to play'));
        } else {
            bgMusic.pause();
            syncAudioUI(false);
            showToast('⏸ LO-FI TAPE: PAUSED', 1600);
        }
    }

    navAudioBtn.addEventListener('click', toggleAudio);
    return { toggleAudio };
}
