// ---------- Foggy mirror ----------
const fog = document.getElementById('fog');
const hint = document.getElementById('hint');
const ctx = fog.getContext('2d');
let clearing = false;

// Draw one soft-edged circle
function softCircle(x, y, r, rgb, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(0.6, `rgba(${rgb}, ${alpha * 0.7})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Cover the screen: base mist, uneven clouds, then tiny water droplets
function drawFog() {
    const w = fog.width = window.innerWidth;
    const h = fog.height = window.innerHeight;

    ctx.fillStyle = 'rgba(212, 218, 223, 0.86)';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 70; i++) {
        const rgb = Math.random() < 0.6 ? '240, 244, 246' : '165, 174, 182';
        softCircle(Math.random() * w, Math.random() * h, 80 + Math.random() * 200, rgb, 0.16);
    }

    for (let i = 0; i < w * h / 900; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255, 255, 255, 0.5)' : 'rgba(110, 122, 132, 0.25)';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 0.4 + Math.random() * 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Hide the fog and let the page scroll again
function removeFog() {
    fog.hidden = true;
    hint.hidden = true;
    document.documentElement.classList.remove('fogged');
}

// Clear all the fog, spreading outward from one point
function clearFog(x, y) {
    if (clearing) return;
    clearing = true;
    hint.hidden = true;

    // Skip the animation for people who turn off motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        removeFog();
        return;
    }

    document.documentElement.classList.remove('fogged'); // text starts sharpening

    const maxRadius = Math.hypot(fog.width, fog.height) * 1.3;
    const duration = 2000; // milliseconds: raise this for a slower clear
    // Random sizes around the circle make the edge uneven, like real fog
    const edge = Array.from({ length: 16 }, () => 0.25 + Math.random() * 0.3);
    const start = performance.now();

    function frame(now) {
        const t = Math.min((now - start) / duration, 1); // progress from 0 to 1
        const r = 30 + maxRadius * t * t;

        ctx.globalCompositeOperation = 'destination-out'; // drawing now erases
        softCircle(x, y, r, '0, 0, 0', 0.5);
        edge.forEach((size, i) => {
            const angle = i / edge.length * Math.PI * 2;
            softCircle(x + Math.cos(angle) * r * 0.6, y + Math.sin(angle) * r * 0.6, r * size, '0, 0, 0', 0.25);
        });

        if (t < 1) requestAnimationFrame(frame);
        else removeFog();
    }
    requestAnimationFrame(frame);
}

// Swipe the mouse (or a finger) to wipe the fog
const wipeSize = 70;      // how wide each swipe is
const clearDelay = 2000;  // milliseconds after the first swipe until the rest clears
let last = null;
let swiping = false;

fog.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
});

fog.addEventListener('pointermove', (e) => {
    if (clearing) return;
    const x = e.clientX;
    const y = e.clientY;
    if (!last) last = { x, y };

    const distance = Math.hypot(x - last.x, y - last.y);
    if (distance < 4) return; // ignore tiny movements

    // First swipe: hide the hint, sharpen the text, start the 2 second timer
    if (!swiping) {
        swiping = true;
        hint.hidden = true;
        document.documentElement.classList.remove('fogged');
        setTimeout(() => clearFog(last.x, last.y), clearDelay);
    }

    // Erase along the whole path so fast swipes don't leave gaps
    ctx.globalCompositeOperation = 'destination-out';
    const steps = Math.ceil(distance / 12);
    for (let i = 1; i <= steps; i++) {
        softCircle(last.x + (x - last.x) * i / steps, last.y + (y - last.y) * i / steps, wipeSize, '0, 0, 0', 0.6);
    }
    last = { x, y };
});

// Keyboard: Enter or Space clears it right away
fog.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearFog(fog.width / 2, fog.height / 2);
    }
});

// Redraw if the window changes size
window.addEventListener('resize', () => { if (!clearing) drawFog(); });

// Start fogged
document.documentElement.classList.add('fogged');
fog.hidden = false;
hint.hidden = false;
drawFog();