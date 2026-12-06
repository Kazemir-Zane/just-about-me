export function initRofi({ toggleAudio, runCommand, pickRandomGame, scrollToTarget, stopScroll, startScroll }) {
    const rofiBackdrop = document.getElementById('rofi-backdrop');
    const rofiInput = document.getElementById('rofi-input');
    const rofiList = document.getElementById('rofi-list');
    const openRofiBtn = document.getElementById('open-rofi-btn');
    const secretInput = document.getElementById('secret-input');
    const copyRiotBtn = document.getElementById('copy-riot-btn');

    if (!rofiBackdrop || !rofiInput || !rofiList) return;

    let rofiIdx = 0;

    const rofiActions = [
        { label: 'Jump to Hero Poster', hint: '#overview', icon: 'fas fa-bolt', run: () => scrollToTarget('#overview') },
        { label: 'Jump to Metrics & Fish Terminal', hint: '#lab', icon: 'fas fa-terminal', run: () => scrollToTarget('#lab') },
        { label: 'Jump to Editorial Showcase & Lanyard', hint: '#culture', icon: 'fas fa-layer-group', run: () => scrollToTarget('#culture') },
        { label: 'Jump to Arcade & Game Vault', hint: '#arcade', icon: 'fas fa-gamepad', run: () => scrollToTarget('#arcade') },
        { label: 'Pick a Random Playable Game', hint: 'arcade', icon: 'fas fa-dice', run: () => { scrollToTarget('#arcade'); setTimeout(pickRandomGame, 420); } },
        { label: 'Write Anonymous Secret Note', hint: '#connect', icon: 'fas fa-paper-plane', run: () => { scrollToTarget('#connect'); if (secretInput) setTimeout(() => secretInput.focus(), 520); } },
        { label: 'Toggle Background Lo-Fi (lagu.mp3)', hint: 'audio', icon: 'fas fa-music', run: toggleAudio },
        { label: 'Copy Valorant Riot ID (NAdriayan#Mirza)', hint: 'clipboard', icon: 'fas fa-crosshairs', run: () => { if (copyRiotBtn) copyRiotBtn.click(); } },
        { label: 'Run: ollama list in Shell', hint: 'terminal', icon: 'fas fa-microchip', run: () => { scrollToTarget('#lab'); runCommand('ollama list'); } },
        { label: 'Run: meow in Shell', hint: 'easter egg', icon: 'fas fa-paw', run: () => { scrollToTarget('#lab'); runCommand('meow'); } }
    ];

    function renderRofi(query = '') {
        const q = query.trim().toLowerCase();
        const matches = rofiActions.filter(a => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
        rofiIdx = Math.min(rofiIdx, Math.max(0, matches.length - 1));
        rofiList.innerHTML = '';

        matches.forEach((act, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `rofi-item${idx === rofiIdx ? ' selected' : ''}`;
            btn.innerHTML = `<span class="rofi-item-left"><i class="${act.icon}"></i><span>${act.label}</span></span><span class="rofi-item-hint">${act.hint}</span>`;
            btn.addEventListener('click', () => {
                closeRofi();
                act.run();
            });
            rofiList.appendChild(btn);
        });
    }

    function openRofi() {
        rofiBackdrop.classList.add('open');
        stopScroll();
        rofiInput.value = '';
        rofiIdx = 0;
        renderRofi('');
        setTimeout(() => rofiInput.focus(), 40);
    }

    function closeRofi() {
        rofiBackdrop.classList.remove('open');
        startScroll();
    }

    if (openRofiBtn) openRofiBtn.addEventListener('click', openRofi);
    rofiBackdrop.addEventListener('click', (e) => {
        if (e.target === rofiBackdrop) closeRofi();
    });

    rofiInput.addEventListener('input', () => {
        rofiIdx = 0;
        renderRofi(rofiInput.value);
    });

    rofiInput.addEventListener('keydown', (e) => {
        const items = rofiList.querySelectorAll('.rofi-item');
        if (!items.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            rofiIdx = (rofiIdx + 1) % items.length;
            renderRofi(rofiInput.value);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            rofiIdx = (rofiIdx - 1 + items.length) % items.length;
            renderRofi(rofiInput.value);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            items[rofiIdx].click();
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            rofiBackdrop.classList.contains('open') ? closeRofi() : openRofi();
        } else if (e.key === 'Escape' && rofiBackdrop.classList.contains('open')) {
            closeRofi();
        }
    });
}
