export function initScene3D() {
    const canvas = document.getElementById('bg-3d-canvas');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const THREE = window.THREE;

    if (!canvas || prefersReduced || !THREE) {
        if (canvas) canvas.style.display = 'none';
        return;
    }

    let isMobile = window.innerWidth < 768;
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: !isMobile,
            powerPreference: 'high-performance'
        });
    } catch (_) {
        canvas.style.display = 'none';
        return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    const parallaxGroup = new THREE.Group();
    scene.add(parallaxGroup);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.65);
    keyLight.position.set(3, 5, 6);
    const fillLight = new THREE.DirectionalLight(0x888899, 0.35);
    fillLight.position.set(-4, -3, 3);
    scene.add(ambientLight, keyLight, fillLight);

    const xFactor = isMobile ? 0.45 : 1;
    const stripConfigs = [
        {
            height: 0.34,
            depth: 0.04,
            color: 0x222226,
            darkOpacity: 0.42,
            lightOpacity: 0.038,
            accent: false,
            mobile: true,
            pos: [-2.6 * xFactor, 1.85, -3.2],
            rot: [0.14, 0.18, -0.56],
            travel: { dx: 0.45, dy: 1.15, dRotY: 0.08, dRotZ: 0.06 }
        },
        {
            height: 0.22,
            depth: 0.036,
            color: 0x26262b,
            darkOpacity: 0.38,
            lightOpacity: 0.035,
            accent: false,
            mobile: false,
            pos: [2.85, 1.35, -1.8],
            rot: [-0.1, -0.16, -0.56],
            travel: { dx: -0.55, dy: 1.85, dRotY: 0.1, dRotZ: -0.06 }
        },
        {
            height: 0.062,
            depth: 0.03,
            color: 0xE11D2E,
            darkOpacity: 0.21,
            lightOpacity: 0.085,
            accent: true,
            mobile: true,
            pos: [2.35 * xFactor, 0.65, -0.7],
            rot: [0.08, -0.2, -0.56],
            travel: { dx: -0.8, dy: 2.45, dRotY: 0.12, dRotZ: 0.05 }
        },
        {
            height: 0.4,
            depth: 0.04,
            color: 0x202024,
            darkOpacity: 0.36,
            lightOpacity: 0.038,
            accent: false,
            mobile: true,
            pos: [-2.75 * xFactor, -1.75, -2.5],
            rot: [-0.12, 0.15, -0.56],
            travel: { dx: 0.5, dy: 1.45, dRotY: 0.09, dRotZ: -0.05 }
        },
        {
            height: 0.09,
            depth: 0.03,
            color: 0x242428,
            darkOpacity: 0.3,
            lightOpacity: 0.028,
            accent: false,
            mobile: false,
            pos: [3.1, -1.95, -3.8],
            rot: [0.1, -0.12, -0.56],
            travel: { dx: -0.3, dy: 0.9, dRotY: 0.06, dRotZ: 0.04 }
        }
    ];

    const strips = [];

    stripConfigs.forEach((cfg, idx) => {
        if (isMobile && !cfg.mobile) return;

        const anchor = new THREE.Group();
        anchor.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        anchor.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);

        const geo = new THREE.BoxGeometry(22, cfg.height, cfg.depth);
        const mat = cfg.accent
            ? new THREE.MeshBasicMaterial({
                color: cfg.color,
                transparent: true,
                opacity: cfg.darkOpacity,
                depthWrite: false
            })
            : new THREE.MeshLambertMaterial({
                color: cfg.color,
                transparent: true,
                opacity: cfg.darkOpacity,
                depthWrite: false
            });

        const mesh = new THREE.Mesh(geo, mat);

        let edgeMat = null;
        if (!cfg.accent) {
            const edgeGeo = new THREE.EdgesGeometry(geo);
            edgeMat = new THREE.LineBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.055,
                depthWrite: false
            });
            mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
        }

        anchor.add(mesh);
        parallaxGroup.add(anchor);
        strips.push({ anchor, mesh, mat, edgeMat, cfg, idx });
    });

    if (window.gsap && window.ScrollTrigger) {
        const { gsap } = window;
        const mainEl = document.querySelector('main') || document.body;

        const scrollTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: mainEl,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 1.5
            }
        });

        strips.forEach(({ anchor, cfg }) => {
            scrollTimeline.to(
                anchor.position,
                {
                    x: cfg.pos[0] + cfg.travel.dx,
                    y: cfg.pos[1] + cfg.travel.dy,
                    ease: 'none'
                },
                0
            );
            scrollTimeline.to(
                anchor.rotation,
                {
                    y: cfg.rot[1] + cfg.travel.dRotY,
                    z: cfg.rot[2] + cfg.travel.dRotZ,
                    ease: 'none'
                },
                0
            );
        });

        const showcaseEl = document.getElementById('showcase');
        if (showcaseEl) {
            const lightTransition = gsap.timeline({
                scrollTrigger: {
                    trigger: showcaseEl,
                    start: 'top 85%',
                    end: 'top 25%',
                    scrub: 1.5
                }
            });

            strips.forEach(({ mat, edgeMat, cfg }) => {
                lightTransition.to(
                    mat,
                    { opacity: cfg.lightOpacity, ease: 'none', immediateRender: false },
                    0
                );
                if (!cfg.accent) {
                    lightTransition.to(
                        mat.color,
                        { r: 0.04, g: 0.04, b: 0.045, ease: 'none', immediateRender: false },
                        0
                    );
                }
                if (edgeMat) {
                    lightTransition.to(
                        edgeMat,
                        { opacity: 0, ease: 'none', immediateRender: false },
                        0
                    );
                }
            });
        }
    }

    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let mouseCurrentX = 0;
    let mouseCurrentY = 0;

    window.addEventListener('pointermove', (e) => {
        if (isMobile || e.pointerType !== 'mouse') return;
        mouseTargetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        mouseTargetY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    }, { passive: true });

    let rafId = null;
    const startTime = performance.now();

    function animate(now) {
        rafId = requestAnimationFrame(animate);
        const elapsed = (now - startTime) * 0.001;

        mouseCurrentX += (mouseTargetX - mouseCurrentX) * 0.04;
        mouseCurrentY += (mouseTargetY - mouseCurrentY) * 0.04;

        parallaxGroup.rotation.y = mouseCurrentX * 0.052;
        parallaxGroup.rotation.x = mouseCurrentY * 0.038;
        parallaxGroup.position.x = mouseCurrentX * 0.08;
        parallaxGroup.position.y = -mouseCurrentY * 0.06;

        strips.forEach(({ mesh, idx }) => {
            mesh.position.x = Math.sin(elapsed * 0.32 + idx * 1.4) * 0.12;
        });

        renderer.render(scene, camera);
    }

    function startLoop() {
        if (rafId !== null) return;
        rafId = requestAnimationFrame(animate);
    }

    function stopLoop() {
        if (rafId === null) return;
        cancelAnimationFrame(rafId);
        rafId = null;
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            stopLoop();
        } else {
            startLoop();
        }
    });

    window.addEventListener('resize', () => {
        isMobile = window.innerWidth < 768;
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    startLoop();
}