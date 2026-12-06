export function initParallax() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasLibs = typeof window.Lenis === 'function'
        && Boolean(window.gsap && typeof window.gsap.to === 'function')
        && Boolean(window.ScrollTrigger);

    function fallbackScrollTo(target) {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (el) el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }

    if (prefersReduced || !hasLibs) {
        return {
            scrollToTarget: fallbackScrollTo,
            refreshScroll: () => {},
            stopScroll: () => {},
            startScroll: () => {}
        };
    }

    const { gsap, ScrollTrigger, Lenis } = window;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    document.documentElement.classList.add('gsap-active');

    const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
        prevent: (node) => {
            if (node.closest('#rofi-list')) return true;
            const term = node.closest('#term-output');
            if (term && term.scrollHeight > term.clientHeight + 2) {
                return document.activeElement === document.getElementById('term-input');
            }
            return false;
        }
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    function scrollToTarget(target) {
        const id = typeof target === 'string' ? target : '';
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) return;
        const offset = id === '#overview' ? 0 : -90;
        lenis.scrollTo(el, { offset, duration: 1.05 });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const targetEl = document.querySelector(href);
            if (!targetEl) return;
            e.preventDefault();
            scrollToTarget(href);
        });
    });

    const siteNav = document.getElementById('site-nav');
    const lightCanvasStart = document.getElementById('showcase');
    if (siteNav && lightCanvasStart) {
        const syncNavTheme = () => {
            const top = lightCanvasStart.getBoundingClientRect().top;
            siteNav.classList.toggle('nav-light', top <= 140);
        };
        syncNavTheme();
        ScrollTrigger.create({
            trigger: lightCanvasStart,
            start: 'top 140px',
            onEnter: () => siteNav.classList.add('nav-light'),
            onLeaveBack: () => siteNav.classList.remove('nav-light')
        });
    }

    gsap.from('.hero-top-strip, .hero-credits span, .hero-part-block, .hero-cta-cluster', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
    });

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
        const heroTrigger = {
            trigger: '#overview',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        };

        gsap.to('.hero-video', {
            yPercent: 20,
            ease: 'none',
            scrollTrigger: heroTrigger
        });

        gsap.to(['#hero-wordmark', '#hero-wordmark-front'], {
            yPercent: 12,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: heroTrigger
        });

        gsap.to('#hero-portrait-stage', {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: heroTrigger
        });

        gsap.fromTo(
            '.hero-vertical-alias',
            { yPercent: -50, rotation: 90 },
            { yPercent: -14, rotation: 90, ease: 'none', scrollTrigger: heroTrigger }
        );

        gsap.to('#hero-stamp-spin svg', {
            rotation: 360,
            ease: 'none',
            scrollTrigger: heroTrigger
        });

        gsap.to('.marquee-scroll-shift', {
            xPercent: -16,
            ease: 'none',
            scrollTrigger: {
                trigger: '.marquee-wrapper',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        });

        document.querySelectorAll('.bg-ribbon-parallax').forEach((layer) => {
            const dir = Number(layer.dataset.dir || 1);
            const section = layer.closest('section');
            if (!section) return;
            gsap.fromTo(
                layer,
                { xPercent: dir * -12 },
                {
                    xPercent: dir * 12,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                }
            );
        });

        const metricsTrigger = {
            trigger: '.metrics-showcase',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        };

        gsap.to('.metric-circle.white', {
            y: -16,
            ease: 'none',
            scrollTrigger: metricsTrigger
        });

        gsap.to('.metric-circle.crimson', {
            y: -44,
            ease: 'none',
            scrollTrigger: metricsTrigger
        });

        gsap.to('.metric-circle.noir', {
            y: -22,
            ease: 'none',
            scrollTrigger: metricsTrigger
        });

        gsap.fromTo(
            '.editorial-sub-banner',
            { xPercent: -2.5 },
            {
                xPercent: 2.5,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.editorial-sub-banner',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            }
        );

        gsap.to('#lanyard-card', {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
                trigger: '.culture-monolith-grid',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        });
    });

    gsap.from('.metric-circle', {
        scale: 0.88,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'scale,opacity',
        scrollTrigger: {
            trigger: '.metrics-showcase',
            start: 'top 86%',
            once: true
        }
    });

    ScrollTrigger.create({
        trigger: '.metrics-showcase',
        start: 'top 86%',
        once: true,
        onEnter: () => {
            document.querySelectorAll('.metric-circle .circle-value').forEach((el) => {
                if (el.dataset.counted) return;
                el.dataset.counted = '1';
                const raw = el.textContent.trim();
                const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
                if (!match) return;
                const endVal = parseFloat(match[1]);
                const suffix = match[2] || '';
                const decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
                const proxy = { val: 0 };
                gsap.to(proxy, {
                    val: endVal,
                    duration: 1.05,
                    ease: 'power2.out',
                    onUpdate: () => {
                        const formatted = decimals > 0
                            ? proxy.val.toFixed(decimals)
                            : Math.round(proxy.val).toString();
                        el.textContent = `${formatted}${suffix}`;
                    }
                });
            });
        }
    });

    const lanyardCard = document.getElementById('lanyard-card');
    if (lanyardCard) {
        gsap.from(lanyardCard, {
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'opacity',
            scrollTrigger: {
                trigger: '.culture-monolith-grid',
                start: 'top 88%',
                once: true
            }
        });
    }

    const revealGroups = [
        { els: '.lab-grid > *', trigger: '.lab-grid', stagger: 0.1 },
        { els: '.editorial-split-head', trigger: '#culture', stagger: 0 },
        { els: '.index-block', trigger: '.culture-monolith-grid', stagger: 0.08 },
        { els: '.arcade-highlights .genre-card', trigger: '.arcade-highlights', stagger: 0.08 },
        { els: '.vault-shell', trigger: '.vault-shell', stagger: 0 },
        { els: '.connect-outro-title', trigger: '#connect', stagger: 0 },
        { els: '.connect-panel', trigger: '.connect-grid', stagger: 0.12 }
    ];

    revealGroups.forEach(({ els, trigger, stagger }) => {
        const targets = gsap.utils.toArray(els);
        if (!targets.length) return;
        gsap.from(targets, {
            y: 40,
            opacity: 0,
            duration: 0.7,
            stagger,
            ease: 'power2.out',
            clearProps: 'y,opacity',
            scrollTrigger: {
                trigger,
                start: 'top 88%',
                once: true
            }
        });
    });

    let refreshTimer;
    function refreshScroll() {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
            ScrollTrigger.refresh();
        }, 60);
    }

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(refreshScroll);
    }
    window.addEventListener('load', refreshScroll, { once: true });

    return {
        scrollToTarget,
        refreshScroll,
        stopScroll: () => lenis.stop(),
        startScroll: () => lenis.start()
    };
}