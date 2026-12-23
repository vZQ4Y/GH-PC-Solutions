/* =====================================================================
   GH-PC Solutions – Xmas Edition
   ===================================================================== */
(function () {
    'use strict';

    var script = document.currentScript;
    var base = '';
    if (script && script.src) {
        base = script.src.replace(/xmas\.js(\?.*)?$/i, '');
    }

    var reduceMotion = false;
    try {
        reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {}

    /* ---------- 1. Goldene Aktionsleiste oben ---------- */
    function addTopbar() {
        if (document.querySelector('.xmas-topbar')) return;

        var isHome = !!document.getElementById('xmas-deal');
        var bar = document.createElement('a');
        bar.className = 'xmas-topbar';
        bar.href = isHome ? '#xmas-deal' : base + 'index.html#xmas-deal';
        bar.setAttribute('aria-label', 'Weihnachtsaktion: Aktuell 20 Prozent Rabatt auf alles – zur Aktion');
        bar.innerHTML =
            '<span class="xmas-topbar-inner">' +
                '<span class="xmas-topbar-icon" aria-hidden="true">🎄</span>' +
                '<span><strong>Weihnachtsaktion:</strong> Aktuell <strong>20&nbsp;% Rabatt auf alles</strong> – jetzt sichern!</span>' +
                '<span class="xmas-topbar-arrow" aria-hidden="true">→</span>' +
            '</span>';

        var first = document.body.firstChild;
        if (first) document.body.insertBefore(bar, first);
        else document.body.appendChild(bar);
    }

    /* ---------- 2. Lichterkette unter der Navigation ---------- */
    function addLights() {
        var nav = document.querySelector('header.nav');
        if (!nav || nav.querySelector('.xmas-lights')) return;

        var strip = document.createElement('div');
        strip.className = 'xmas-lights';
        strip.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 30; i++) strip.appendChild(document.createElement('span'));
        nav.appendChild(strip);
    }

    /* ---------- 3. Weihnachtsgruß im Footer ---------- */
    function addFooterGreeting() {
        var footer = document.querySelector('footer');
        if (!footer || footer.querySelector('.xmas-footer-note')) return;

        var note = document.createElement('div');
        note.className = 'xmas-footer-note';
        note.innerHTML =
            '<span aria-hidden="true">❄</span>' +
            '<span>Frohe Weihnachten &amp; schöne Feiertage!</span>' +
            '<span aria-hidden="true">❄</span>';
        footer.appendChild(note);
    }

    /* ---------- 4. Schneefall ---------- */
    function initSnow() {
        if (document.getElementById('xmas-snow')) return;

        var canvas = document.createElement('canvas');
        canvas.id = 'xmas-snow';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);

        var ctx = canvas.getContext && canvas.getContext('2d');
        if (!ctx) return;

        var W = 0, H = 0, DPR = 1;
        var flakes = [];
        var rafId = 0, lastTime = 0, running = false, resizeTimer = 0;

        /* --- Sprites einmal vorrendern (spart pro Frame Rechenzeit) --- */
        function makeDot(edge) {
            var s = 64;
            var c = document.createElement('canvas');
            c.width = c.height = s;
            var g = c.getContext('2d');
            var grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
            grad.addColorStop(0, 'rgba(255,255,255,1)');
            grad.addColorStop(edge, 'rgba(250,252,255,0.96)');
            grad.addColorStop(Math.min(0.86, edge + 0.26), 'rgba(226,240,255,0.42)');
            grad.addColorStop(1, 'rgba(226,240,255,0)');
            g.fillStyle = grad;
            g.fillRect(0, 0, s, s);
            return c;
        }

        function makeCrystal() {
            var s = 64;
            var c = document.createElement('canvas');
            c.width = c.height = s;
            var g = c.getContext('2d');
            g.translate(s / 2, s / 2);
            g.strokeStyle = 'rgba(255,255,255,0.97)';
            g.fillStyle = 'rgba(255,255,255,0.97)';
            g.lineCap = 'round';
            g.lineJoin = 'round';
            g.shadowColor = 'rgba(214,235,255,0.95)';
            g.shadowBlur = 4;
            for (var i = 0; i < 6; i++) {
                g.rotate(Math.PI / 3);
                g.lineWidth = 2.7;
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(0, -24);
                g.stroke();
                g.lineWidth = 1.8;
                for (var j = 0; j < 2; j++) {
                    var yy = j === 0 ? -12.5 : -18.5;
                    var len = j === 0 ? 8 : 5.5;
                    g.beginPath();
                    g.moveTo(0, yy);
                    g.lineTo(len, yy - len * 0.72);
                    g.stroke();
                    g.beginPath();
                    g.moveTo(0, yy);
                    g.lineTo(-len, yy - len * 0.72);
                    g.stroke();
                }
            }
            g.beginPath();
            g.arc(0, 0, 3.4, 0, Math.PI * 2);
            g.fill();
            return c;
        }

        var dotSoft = makeDot(0.14);
        var dotCrisp = makeDot(0.28);
        var crystal = makeCrystal();

        function rnd(min, max) { return min + Math.random() * (max - min); }

        function buildFlakes() {
            flakes.length = 0;
            var count = Math.round((W * H) / 8200);
            count = Math.max(52, Math.min(165, count));
            if (W < 520) count = Math.min(count, 68);

            for (var i = 0; i < count; i++) {
                var depth = Math.random(); /* 0 = weit hinten, 1 = nah */
                var isCrystal, size, speed, alpha, sway, swaySpeed, rotSpeed;

                if (depth < 0.5) {            /* fern */
                    isCrystal = Math.random() < 0.1;
                    size = rnd(0.75, 1.5);
                    speed = rnd(13, 28);
                    alpha = rnd(0.32, 0.55);
                    sway = rnd(6, 15);
                    swaySpeed = rnd(0.35, 0.8);
                    rotSpeed = rnd(-0.35, 0.35);
                } else if (depth < 0.83) {    /* mittel */
                    isCrystal = Math.random() < 0.26;
                    size = rnd(1.35, 2.3);
                    speed = rnd(28, 50);
                    alpha = rnd(0.5, 0.78);
                    sway = rnd(12, 26);
                    swaySpeed = rnd(0.45, 1.0);
                    rotSpeed = rnd(-0.55, 0.55);
                } else {                      /* nah */
                    isCrystal = Math.random() < 0.5;
                    size = rnd(2.1, 3.5);
                    speed = rnd(52, 86);
                    alpha = rnd(0.72, 0.94);
                    sway = rnd(20, 42);
                    swaySpeed = rnd(0.5, 1.15);
                    rotSpeed = rnd(-0.8, 0.8);
                }

                flakes.push({
                    x: rnd(-40, W + 40),
                    y: rnd(-H, H),
                    size: size,
                    speed: speed,
                    baseAlpha: alpha,
                    sway: sway,
                    swaySpeed: swaySpeed,
                    phase: rnd(0, Math.PI * 2),
                    twinkle: rnd(0.6, 1.8),
                    rot: rnd(0, Math.PI * 2),
                    rotSpeed: rotSpeed,
                    crystal: isCrystal,
                    windFactor: rnd(0.55, 1.15),
                    layer: depth
                });
            }
        }

        function globalWind(t) {
            return 7 + Math.sin(t * 0.21) * 11 + Math.sin(t * 0.07 + 1.4) * 6;
        }

        function drawFlake(f, time, dt, animate) {
            var t = time / 1000;
            if (animate) {
                f.y += f.speed * dt;
                f.x += (globalWind(t) * f.windFactor + Math.sin(t * f.swaySpeed + f.phase) * f.sway) * dt;
                f.rot += f.rotSpeed * dt;

                var m = f.size * 2.4;
                if (f.y > H + m + 20) { f.y = -m - Math.random() * 40; f.x = rnd(-40, W + 40); }
                if (f.x < -m - 40) f.x = W + m + 30;
                else if (f.x > W + m + 40) f.x = -m - 30;
            }

            var a = f.baseAlpha * (0.84 + 0.16 * Math.sin(t * f.twinkle + f.phase));
            ctx.globalAlpha = a;

            if (f.crystal) {
                var r = f.size * 2.35;
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(f.rot);
                ctx.drawImage(crystal, -r, -r, r * 2, r * 2);
                ctx.restore();
            } else {
                var sprite = f.layer < 0.5 ? dotSoft : dotCrisp;
                var rr = f.size * 2.9;
                ctx.drawImage(sprite, f.x - rr, f.y - rr, rr * 2, rr * 2);
            }
        }

        function drawFrame(time, dt) {
            ctx.clearRect(0, 0, W, H);
            var animate = dt > 0;
            for (var i = 0; i < flakes.length; i++) {
                drawFlake(flakes[i], time, dt, animate);
            }
            ctx.globalAlpha = 1;
        }

        function loop(now) {
            if (!running) return;
            if (!lastTime) lastTime = now;
            var dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
            lastTime = now;
            drawFrame(now, dt);
            rafId = window.requestAnimationFrame(loop);
        }

        function start() {
            if (running || reduceMotion) return;
            running = true;
            lastTime = 0;
            rafId = window.requestAnimationFrame(loop);
        }

        function stop() {
            running = false;
            if (rafId) window.cancelAnimationFrame(rafId);
            rafId = 0;
        }

        function resize() {
            W = window.innerWidth || document.documentElement.clientWidth || 1;
            H = window.innerHeight || document.documentElement.clientHeight || 1;
            DPR = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(W * DPR);
            canvas.height = Math.round(H * DPR);
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
            buildFlakes();
            if (!running) drawFrame(performance.now(), 0);
        }

        resize();

        if (reduceMotion) {
            /* Kein Fliegen: ein ruhiges, statisches Schneebild */
            drawFrame(performance.now(), 0);
        } else {
            start();
            document.addEventListener('visibilitychange', function () {
                if (document.hidden) stop();
                else start();
            });
        }

        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(function () {
                resize();
                if (reduceMotion) drawFrame(performance.now(), 0);
            }, 140);
        });
    }

    function init() {
        addTopbar();
        addLights();
        addFooterGreeting();
        initSnow();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
