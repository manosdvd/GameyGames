import { forwardRef, useImperativeHandle, useRef, useEffect } from 'react';

function isReducedMotion() {
    return Boolean(window.GameSettings?.get()?.reducedMotion) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const JuiceCanvas = forwardRef(function JuiceCanvas(_, ref) {
    const canvasRef = useRef(null);
    const stateRef = useRef({
        particles: [],
        arcs: [],
        beams: [],
        rings: [],
        running: false,
        rafId: null,
        lastTs: 0
    });

    const startLoop = () => {
        const st = stateRef.current;
        if (st.running) return;
        st.running = true;
        st.lastTs = performance.now();

        const tick = (ts) => {
            const canvas = canvasRef.current;
            if (!canvas) {
                st.running = false;
                return;
            }
            const ctx = canvas.getContext('2d');
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = window.innerWidth;
            const h = window.innerHeight;
            const targetW = Math.round(w * dpr);
            const targetH = Math.round(h * dpr);
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }

            const dt = Math.min(2.5, Math.max(0.25, (ts - st.lastTs) / 16.667));
            st.lastTs = ts;

            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, w, h);

            // 1. Lightning / Hint Beams
            for (let i = st.beams.length - 1; i >= 0; i--) {
                const b = st.beams[i];
                b.life -= b.decay * dt;
                if (b.life <= 0) { st.beams.splice(i, 1); continue; }
                ctx.save();
                ctx.globalAlpha = Math.max(0, b.life);
                ctx.strokeStyle = b.color;
                ctx.shadowColor = b.color;
                ctx.shadowBlur = 16;
                ctx.lineWidth = Math.max(1.5, 5 * b.life);
                ctx.beginPath();
                ctx.moveTo(b.x, 0);
                // Slight jagged cyber bolt
                const segs = 5;
                for (let s = 1; s < segs; s++) {
                    const t = s / segs;
                    const jitter = (Math.sin(s * 9 + b.seed) * 10) * b.life;
                    ctx.lineTo(b.x + jitter, b.y * t);
                }
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
                ctx.restore();
            }

            // 2. Neural Link Arcs connecting matching cipher tiles
            for (let i = st.arcs.length - 1; i >= 0; i--) {
                const a = st.arcs[i];
                a.life -= a.decay * dt;
                if (a.life <= 0) { st.arcs.splice(i, 1); continue; }
                ctx.save();
                ctx.globalAlpha = Math.max(0, a.life * 0.72);
                ctx.strokeStyle = a.color;
                ctx.shadowColor = a.color;
                ctx.shadowBlur = 10;
                ctx.lineWidth = Math.max(1, 2.4 * a.life);
                ctx.beginPath();
                ctx.moveTo(a.x1, a.y1);
                const mx = (a.x1 + a.x2) / 2;
                const my = (a.y1 + a.y2) / 2 - a.curve;
                ctx.quadraticCurveTo(mx, my, a.x2, a.y2);
                ctx.stroke();
                ctx.restore();
            }

            // 3. Shockwave Rings
            for (let i = st.rings.length - 1; i >= 0; i--) {
                const rg = st.rings[i];
                rg.life -= rg.decay * dt;
                if (rg.life <= 0) { st.rings.splice(i, 1); continue; }
                const rad = rg.r + (rg.maxR - rg.r) * (1 - rg.life);
                ctx.save();
                ctx.globalAlpha = Math.max(0, rg.life * 0.75);
                ctx.strokeStyle = rg.color;
                ctx.lineWidth = Math.max(1, 3.2 * rg.life);
                ctx.beginPath();
                ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            // 4. Particles (neon diamonds, stars, and confetti)
            for (let i = st.particles.length - 1; i >= 0; i--) {
                const p = st.particles[i];
                p.vy += p.gravity * dt;
                p.vx *= Math.pow(p.drag, dt);
                p.vy *= Math.pow(p.drag, dt);
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rot += p.vRot * dt;
                p.life -= p.decay * dt;
                if (p.life <= 0) { st.particles.splice(i, 1); continue; }

                ctx.save();
                ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.25));
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                if (p.shape === 'rect') {
                    ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
                } else if (p.shape === 'diamond') {
                    ctx.beginPath();
                    ctx.moveTo(0, -p.r);
                    ctx.lineTo(p.r * 0.7, 0);
                    ctx.lineTo(0, p.r);
                    ctx.lineTo(-p.r * 0.7, 0);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.r * Math.max(0.3, p.life), 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }

            ctx.restore();

            if (st.particles.length || st.arcs.length || st.beams.length || st.rings.length) {
                st.rafId = requestAnimationFrame(tick);
            } else {
                st.running = false;
                st.rafId = null;
            }
        };

        st.rafId = requestAnimationFrame(tick);
    };

    useEffect(() => {
        const st = stateRef.current;
        return () => {
            if (st.rafId) cancelAnimationFrame(st.rafId);
            st.running = false;
        };
    }, []);

    const getCenters = (indices) => {
        const pts = [];
        for (const idx of indices) {
            const el = document.getElementById(`char-${idx}`);
            if (!el) continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.bottom < 0 || r.top > window.innerHeight) continue;
            pts.push({ x: r.left + r.width / 2, y: r.top + r.height * 0.62 });
        }
        return pts;
    };

    useImperativeHandle(ref, () => ({
        burstAtIndices(indices, color = '#00f3ff', perTile = 6, withLinks = false) {
            const pts = getCenters(indices);
            if (!pts.length) return;
            const st = stateRef.current;
            const reduced = isReducedMotion();
            const count = reduced ? Math.min(2, perTile) : perTile;

            for (const pt of pts) {
                if (!reduced) {
                    st.rings.push({ x: pt.x, y: pt.y, r: 6, maxR: 30, life: 1, decay: 0.065, color });
                }
                for (let i = 0; i < count; i++) {
                    if (st.particles.length > 360) st.particles.shift();
                    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
                    const sp = 1.4 + Math.random() * 3.6;
                    st.particles.push({
                        x: pt.x, y: pt.y,
                        vx: Math.cos(a) * sp,
                        vy: Math.sin(a) * sp - 0.8,
                        r: 2.2 + Math.random() * 2.2,
                        color,
                        shape: i % 2 === 0 ? 'diamond' : 'dot',
                        gravity: 0.08,
                        drag: 0.94,
                        rot: Math.random() * Math.PI,
                        vRot: (Math.random() - 0.5) * 0.2,
                        life: 1,
                        decay: 0.036 + Math.random() * 0.02
                    });
                }
            }

            // Connect matching cipher cells with electric neural laser arcs!
            if (withLinks && !reduced && pts.length >= 2) {
                const cap = Math.min(pts.length - 1, 7);
                for (let i = 0; i < cap; i++) {
                    const p1 = pts[i];
                    const p2 = pts[i + 1];
                    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
                    st.arcs.push({
                        x1: p1.x, y1: p1.y,
                        x2: p2.x, y2: p2.y,
                        curve: Math.min(36, Math.max(10, dist * 0.16)),
                        color,
                        life: 1,
                        decay: 0.048
                    });
                }
            }
            startLoop();
        },

        wordCrackWave(indices) {
            const pts = getCenters(indices);
            if (!pts.length) return;
            const st = stateRef.current;
            const reduced = isReducedMotion();
            const palette = ['#00ff9d', '#00f3ff', '#ffe600'];

            pts.forEach((pt, idx) => {
                const col = palette[idx % palette.length];
                if (!reduced) {
                    st.rings.push({ x: pt.x, y: pt.y, r: 8, maxR: 42, life: 1, decay: 0.052, color: col });
                }
                const n = reduced ? 2 : 7;
                for (let i = 0; i < n; i++) {
                    if (st.particles.length > 380) st.particles.shift();
                    const a = -Math.PI * Math.random();
                    const sp = 2.0 + Math.random() * 4.2;
                    st.particles.push({
                        x: pt.x, y: pt.y,
                        vx: Math.cos(a) * sp + (Math.random() - 0.5) * 1.4,
                        vy: Math.sin(a) * sp - 1.2,
                        r: 2.6 + Math.random() * 2.6,
                        color: col,
                        shape: 'diamond',
                        gravity: 0.11,
                        drag: 0.96,
                        rot: Math.random() * Math.PI,
                        vRot: (Math.random() - 0.5) * 0.25,
                        life: 1,
                        decay: 0.028 + Math.random() * 0.018
                    });
                }
            });
            startLoop();
        },

        hintStrike(indices, isFreeScan = false) {
            const pts = getCenters(indices);
            if (!pts.length) return;
            const st = stateRef.current;
            const reduced = isReducedMotion();
            const color = isFreeScan ? '#00f3ff' : '#ffe600';

            for (const pt of pts) {
                if (!reduced) {
                    st.beams.push({ x: pt.x, y: pt.y, color, life: 1, decay: 0.055, seed: Math.random() * 50 });
                    st.rings.push({ x: pt.x, y: pt.y, r: 6, maxR: 52, life: 1, decay: 0.045, color });
                }
                const n = reduced ? 3 : 10;
                for (let i = 0; i < n; i++) {
                    if (st.particles.length > 380) st.particles.shift();
                    const a = (Math.PI * 2 * i) / n;
                    const sp = 2 + Math.random() * 4.5;
                    st.particles.push({
                        x: pt.x, y: pt.y,
                        vx: Math.cos(a) * sp,
                        vy: Math.sin(a) * sp,
                        r: 2.5 + Math.random() * 2.5,
                        color,
                        shape: 'diamond',
                        gravity: 0.07,
                        drag: 0.94,
                        rot: Math.random() * Math.PI,
                        vRot: 0.2,
                        life: 1,
                        decay: 0.03
                    });
                }
            }
            startLoop();
        },

        victoryFireworks() {
            const st = stateRef.current;
            const reduced = isReducedMotion();
            const w = window.innerWidth;
            const h = window.innerHeight;
            const colors = ['#00f3ff', '#ff2ae0', '#ffe600', '#00ff9d', '#ffffff'];

            const launchBurst = (bx, by, count) => {
                if (!reduced) {
                    st.rings.push({ x: bx, y: by, r: 10, maxR: 130, life: 1, decay: 0.035, color: colors[Math.floor(Math.random() * colors.length)] });
                }
                for (let i = 0; i < count; i++) {
                    if (st.particles.length > 440) st.particles.shift();
                    const a = Math.random() * Math.PI * 2;
                    const sp = 2.4 + Math.random() * 7.2;
                    st.particles.push({
                        x: bx, y: by,
                        vx: Math.cos(a) * sp,
                        vy: Math.sin(a) * sp - 2.2,
                        r: 3 + Math.random() * 3.8,
                        color: colors[i % colors.length],
                        shape: i % 3 === 0 ? 'rect' : 'diamond',
                        gravity: 0.13,
                        drag: 0.975,
                        rot: Math.random() * Math.PI * 2,
                        vRot: (Math.random() - 0.5) * 0.25,
                        life: 1.25,
                        decay: 0.014 + Math.random() * 0.01
                    });
                }
                startLoop();
            };

            const n = reduced ? 16 : 44;
            launchBurst(w * 0.3, h * 0.32, n);
            setTimeout(() => launchBurst(w * 0.7, h * 0.28, n), 180);
            if (!reduced) {
                setTimeout(() => launchBurst(w * 0.5, h * 0.22, n + 10), 420);
                setTimeout(() => launchBurst(w * 0.25, h * 0.45, 32), 700);
                setTimeout(() => launchBurst(w * 0.75, h * 0.44, 32), 880);
            }
        }
    }));

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 w-full h-full pointer-events-none z-50"
            aria-hidden="true"
        />
    );
});

export default JuiceCanvas;
