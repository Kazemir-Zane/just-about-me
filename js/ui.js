export function createToast() {
    const toastEl = document.getElementById('toast');
    let toastTimer;

    return function showToast(text, duration = 2400) {
        if (!toastEl) return;
        toastEl.textContent = text;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
    };
}

export function initHeroInteractions(showToast) {
    const aliases = ['KAZEMIR-ZANE', 'PRIA ANDARA MIRZA', 'NADRIAYAN#MIRZA', 'MIRZA.IS-A.DEV'];
    let aliasIndex = 0;
    const aliasBtn = document.getElementById('alias-btn');
    const aliasText = document.getElementById('alias-text');

    if (aliasBtn && aliasText) {
        aliasBtn.addEventListener('click', () => {
            aliasIndex = (aliasIndex + 1) % aliases.length;
            aliasText.textContent = aliases[aliasIndex];
        });
    }

    const copyRiotBtn = document.getElementById('copy-riot-btn');
    if (copyRiotBtn) {
        copyRiotBtn.addEventListener('click', () => {
            const riot = 'NAdriayan#Mirza';
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(riot)
                    .then(() => showToast('COPIED · NAdriayan#Mirza'))
                    .catch(() => showToast('RIOT ID · NAdriayan#Mirza'));
            } else {
                showToast('RIOT ID · NAdriayan#Mirza');
            }
        });
    }

    const shutterSfx = new Audio('shutter.mp3');
    const portraitStage = document.getElementById('hero-portrait-stage');
    const portraitCaption = document.getElementById('portrait-caption');
    const captions = ['SUMATERA UTARA · ID', 'KAZEMIR-ZANE', 'SYSTEMS · AI', 'MIRZA.IS-A.DEV'];
    let capIdx = 0;

    if (portraitStage && portraitCaption) {
        portraitStage.addEventListener('click', () => {
            portraitStage.classList.add('flashing');
            shutterSfx.currentTime = 0;
            shutterSfx.play().catch(() => {});
            setTimeout(() => portraitStage.classList.remove('flashing'), 110);
            capIdx = (capIdx + 1) % captions.length;
            portraitCaption.textContent = captions[capIdx];
        });
    }
}

export function initScrollObservers() {
    if (!document.documentElement.classList.contains('gsap-active')) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    }

    const sections = ['overview', 'lab', 'culture', 'arcade', 'connect']
        .map(id => document.getElementById(id))
        .filter(Boolean);
    const navLinks = document.querySelectorAll('[data-section]');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const activeId = entry.target.id;
            navLinks.forEach(link => link.classList.toggle('active', link.dataset.section === activeId));
        });
    }, { rootMargin: '-28% 0px -55% 0px' });

    sections.forEach(sec => sectionObserver.observe(sec));

    const siteNav = document.getElementById('site-nav');
    const lightCanvasStart = document.getElementById('showcase');

    if (siteNav && lightCanvasStart && !document.documentElement.classList.contains('gsap-active')) {
        let ticking = false;
        const updateNavTheme = () => {
            ticking = false;
            const top = lightCanvasStart.getBoundingClientRect().top;
            siteNav.classList.toggle('nav-light', top <= 140);
        };
        const scheduleNavCheck = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(updateNavTheme);
        };
        updateNavTheme();
        window.addEventListener('scroll', scheduleNavCheck, { passive: true });
        window.addEventListener('resize', scheduleNavCheck, { passive: true });
    }
}
