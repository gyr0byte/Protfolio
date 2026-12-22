// Particle network background animation for hero section
// Offscreen-paused, visibility-aware, debounced resize, reduced-motion aware.
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('particleCanvas');
    const heroSection = document.getElementById('hero');
    if (!canvas || !canvas.parentElement) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;
    let resizeTimer = null;
    let isInViewport = true;
    let isPageVisible = !document.hidden;

    const PARTICLE_COUNT = 36;
    const CONNECT_DISTANCE = 145;
    const PARTICLE_SPEED = 0.45;
    const motionQuery = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = motionQuery ? motionQuery.matches : false;

    function resize() {
        width = canvas.parentElement.offsetWidth || window.innerWidth;
        height = canvas.parentElement.offsetHeight || 420;
        canvas.width = width;
        canvas.height = height;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * PARTICLE_SPEED;
            this.vy = (Math.random() - 0.5) * PARTICLE_SPEED;
            this.radius = Math.random() * 1.5 + 0.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(63, 185, 80, 0.4)';
            ctx.fill();
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distSq = dx * dx + dy * dy;
                if (distSq < CONNECT_DISTANCE * CONNECT_DISTANCE) {
                    const distance = Math.sqrt(distSq);
                    const opacity = 1 - (distance / CONNECT_DISTANCE);
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(63, 185, 80, ${opacity * 0.15})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }

    function renderFrame(shouldUpdate) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            if (shouldUpdate) particles[i].update();
            particles[i].draw();
        }
        drawConnections();
    }

    function stopLoop() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function animate() {
        rafId = null;
        if (reducedMotion || !isInViewport || !isPageVisible) return;
        renderFrame(true);
        rafId = requestAnimationFrame(animate);
    }

    function syncLoopState() {
        if (reducedMotion) {
            stopLoop();
            renderFrame(false);
            return;
        }
        if (isInViewport && isPageVisible && !rafId) {
            rafId = requestAnimationFrame(animate);
        } else if (!isInViewport || !isPageVisible) {
            stopLoop();
        }
    }

    function init() {
        resize();
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }

        window.addEventListener('resize', () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                resize();
                if (reducedMotion || !isInViewport || !isPageVisible) {
                    renderFrame(false);
                }
            }, 150);
        }, { passive: true });

        if (heroSection && 'IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isInViewport = entry.isIntersecting;
                    syncLoopState();
                });
            }, { threshold: 0.01 });
            io.observe(heroSection);
        }

        document.addEventListener('visibilitychange', () => {
            isPageVisible = !document.hidden;
            syncLoopState();
        });

        if (motionQuery) {
            const onMotionChange = (e) => {
                reducedMotion = e.matches;
                syncLoopState();
            };
            if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
            else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
        }

        syncLoopState();
    }

    if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(init, { timeout: 250 });
    } else {
        setTimeout(init, 100);
    }
});
