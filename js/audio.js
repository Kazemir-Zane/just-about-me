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
                    showToast('AUDIO ON · AMBIENT LOOP', 2000);
                })
                .catch(() => showToast('CLICK AUDIO TOGGLE AGAIN TO PLAY'));
        } else {
            bgMusic.pause();
            syncAudioUI(false);
            showToast('AUDIO PAUSED', 1600);
        }
    }

    navAudioBtn.addEventListener('click', toggleAudio);
    return { toggleAudio };
}
