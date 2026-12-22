// Matrix Canvas Digital Rain Effect (Managed Lifecycle, Valid Font, Reduced-Motion Aware)
(function() {
    'use strict';

    let matrixActive = false;
    let matrixRafId = null;
    let lastFrameTime = 0;
    let matrixResizeHandler = null;
    let matrixVisibilityHandler = null;
    let canvas = null;
    let ctx = null;
    let drops = [];
    const FONT_SIZE = 14;
    const FRAME_INTERVAL_MS = 35;
    const CHARS = '01GYR0BYTEλπµΣθ∇∫≈≠≤≥≡√αβγδϵζηθικλµνξοπρστυφχψω';
    const FONT_SPEC = `${FONT_SIZE}px "JetBrains Mono", "Fira Code", Consolas, monospace`;

    function prefersReducedMotion() {
        return typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function sizeCanvasAndDrops() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const columns = Math.max(1, Math.floor(canvas.width / FONT_SIZE));
        const nextDrops = new Array(columns);
        for (let i = 0; i < columns; i++) {
            nextDrops[i] = i < drops.length ? drops[i] : Math.floor(Math.random() * -40);
        }
        drops = nextDrops;
    }

    function drawFrame() {
        if (!ctx || !canvas) return;
        ctx.fillStyle = 'rgba(13, 17, 23, 0.08)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#00FF41';
        ctx.font = FONT_SPEC;

        for (let i = 0; i < drops.length; i++) {
            const text = CHARS.charAt(Math.floor(Math.random() * CHARS.length));
            ctx.fillText(text, i * FONT_SIZE, drops[i] * FONT_SIZE);

            if (drops[i] * FONT_SIZE > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i] += 1;
        }
    }

    function drawStaticPattern() {
        if (!ctx || !canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00FF41';
        ctx.font = FONT_SPEC;
        for (let i = 0; i < drops.length; i++) {
            const row = Math.abs(Math.floor(Math.sin(i * 1.7) * 18)) + 1;
            const text = CHARS.charAt(i % CHARS.length);
            ctx.fillText(text, i * FONT_SIZE, row * FONT_SIZE);
        }
    }

    function tick(now) {
        matrixRafId = null;
        if (!matrixActive || document.hidden || prefersReducedMotion()) return;

        if (now - lastFrameTime >= FRAME_INTERVAL_MS) {
            lastFrameTime = now;
            drawFrame();
        }
        matrixRafId = requestAnimationFrame(tick);
    }

    function startLoop() {
        if (matrixRafId || document.hidden || !matrixActive) return;
        if (prefersReducedMotion()) {
            drawStaticPattern();
            return;
        }
        lastFrameTime = 0;
        matrixRafId = requestAnimationFrame(tick);
    }

    function stopLoop() {
        if (matrixRafId) {
            cancelAnimationFrame(matrixRafId);
            matrixRafId = null;
        }
    }

    function activateMatrix() {
        canvas = document.getElementById('matrixCanvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.style.display = 'block';
        sizeCanvasAndDrops();

        if (!matrixResizeHandler) {
            matrixResizeHandler = () => {
                if (matrixActive) {
                    sizeCanvasAndDrops();
                    if (prefersReducedMotion()) drawStaticPattern();
                }
            };
            window.addEventListener('resize', matrixResizeHandler, { passive: true });
        }

        if (!matrixVisibilityHandler) {
            matrixVisibilityHandler = () => {
                if (document.hidden) stopLoop();
                else if (matrixActive) startLoop();
            };
            document.addEventListener('visibilitychange', matrixVisibilityHandler);
        }

        startLoop();
    }

    function deactivateMatrix() {
        stopLoop();
        if (canvas) {
            canvas.style.display = 'none';
            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        if (matrixResizeHandler) {
            window.removeEventListener('resize', matrixResizeHandler);
            matrixResizeHandler = null;
        }
        if (matrixVisibilityHandler) {
            document.removeEventListener('visibilitychange', matrixVisibilityHandler);
            matrixVisibilityHandler = null;
        }
    }

    function toggleMatrix() {
        const el = document.getElementById('matrixCanvas');
        if (!el) return;

        matrixActive = !matrixActive;
        const matrixBtn = document.getElementById('matrixToggleBtn');
        if (matrixBtn) {
            matrixBtn.setAttribute('aria-pressed', String(matrixActive));
            matrixBtn.classList.toggle('active', matrixActive);
        }

        const matrixBtnMobile = document.getElementById('matrixToggleBtnMobile');
        if (matrixBtnMobile) {
            matrixBtnMobile.textContent = matrixActive ? '▓ Matrix: On' : '░ Matrix';
        }

        if (matrixActive) {
            activateMatrix();
            if (typeof showToast === 'function') {
                showToast(prefersReducedMotion() ? 'Matrix static overlay enabled (reduced motion).' : 'Matrix Rain background activated.');
            }
        } else {
            deactivateMatrix();
            if (typeof showToast === 'function') showToast('Matrix Rain deactivated.');
        }
    }

    window.toggleMatrix = toggleMatrix;
})();
