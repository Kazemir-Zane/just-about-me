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
    document.documentElement.classList.add('gsap-active');

    const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5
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
        lenis.scrollTo(el, { offset, duration: 1.15 });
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

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
        const heroTrigger = {
            trigger: '#overview',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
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
                scrub: 1
            }
        });

        const metricsTrigger = {
            trigger: '.metrics-showcase',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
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

        gsap.to('#lanyard-card', {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
                trigger: '.culture-monolith-grid',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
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

    const revealGroups = [
        { els: '.lab-grid > *', trigger: '.lab-grid', stagger: 0.1 },
        { els: '.editorial-split-head', trigger: '#culture', stagger: 0 },
        { els: '.index-block', trigger: '.culture-monolith-grid', stagger: 0.08 },
        { els: '#lanyard-card', trigger: '.culture-monolith-grid', stagger: 0 },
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

    return {
        scrollToTarget,
        refreshScroll,
        stopScroll: () => lenis.stop(),
        startScroll: () => lenis.start()
    };
}
