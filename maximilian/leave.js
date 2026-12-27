/* уход на другой сайт: золотой звёздный дождь смывает страницу, остаётся только космос, затем открывается ссылка. Внутренние ссылки не задеты */
(function () {
	'use strict';
	var d = document, W = window, MM = W.MM || {}, box = null, busy = false, vol = null;
	if (W.self !== W.top || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
	function rnd(a, b) { return a + Math.random() * (b - a); }
	function spr(a, b, fn) { var z = d.createElement('canvas'); z.width = a; z.height = b; fn(z.getContext('2d')); return z; }
	function star() {
		return spr(64, 64, function (g) {
			var m = g.createRadialGradient(32, 32, 0, 32, 32, 30); m.addColorStop(0, 'rgba(255,255,240,1)'); m.addColorStop(.1, 'rgba(255,232,140,.95)'); m.addColorStop(.26, 'rgba(240,168,40,.34)'); m.addColorStop(1, 'rgba(235,150,20,0)');
			g.fillStyle = m; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fffbe0';
			[0, 1].forEach(function (o) { g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, R = i % 2 ? 1.6 : (i % 4 === o * 2 ? 31 : 20); g.lineTo(32 + Math.cos(a) * R, 32 + Math.sin(a) * R); } g.fill(); });
		});
	}
	function drops() {
		return [['246,190,62', '255,250,226'], ['232,164,34', '255,238,176'], ['214,138,24', '255,226,140'], ['255,214,110', '255,255,246']].map(function (q) {
			return spr(14, 72, function (g) { for (var i = 0; i < 72; i++) { var v = i / 71, s = v * v * (i > 66 ? (71 - i) / 5 : 1), m = g.createLinearGradient(0, 0, 14, 0); [[0, 0, 0], [.32, .13, 0], [.43, .85, 0], [.5, 1, 1], [.57, .85, 0], [.68, .13, 0], [1, 0, 0]].forEach(function (e) { m.addColorStop(e[0], 'rgba(' + q[e[2]] + ',' + (e[1] * s).toFixed(3) + ')'); }); g.fillStyle = m; g.fillRect(0, i, 14, 1); } });
		});
	}
	function drop() { busy = false; if (box) { box.remove(); box = null; } if (vol !== null) { MM.audio.volume = vol; vol = null; MM.keepV = undefined; } }
	function rain(done) {
		var w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 1.5), sky = d.createElement('div'), sc = d.createElement('canvas'), c = d.createElement('canvas'), live = d.getElementById('sky'), im = d.querySelector('.space img'), full = 'position:absolute;inset:0;width:100%;height:100%;';
		box = d.createElement('div'); box.className = 'leave'; box.setAttribute('aria-hidden', 'true'); sky.style.cssText = full + 'background:' + getComputedStyle(d.querySelector('.space')).backgroundColor; sc.style.cssText = c.style.cssText = full;
		if (im) { var n = im.cloneNode(), cs = getComputedStyle(im); n.style.cssText = full + 'object-fit:cover;object-position:70% 40%;opacity:' + cs.opacity + ';transform:' + cs.transform; sky.appendChild(n); }
		if (live) { sc.width = live.width; sc.height = live.height; sky.appendChild(sc); }
		box.appendChild(sky); box.appendChild(c); d.body.appendChild(box); if (box.showPopover) { box.setAttribute('popover', 'manual'); try { box.showPopover(); } catch (e) { box.removeAttribute('popover'); } }
		c.width = w * k; c.height = h * k; var x = c.getContext('2d'), s2 = sc.getContext('2d'), T = 0, last = 0, a1 = 0, a2 = 0, P = [], Q = [], N = Math.min(9000, Math.max(2100, w * 7.2)), DUR = 1700, sent = false, z = star(), dr = drops(), y = 0; x.scale(k, k);
		function mask(e) { y = h * (1.32 * e - .16); var g = 'linear-gradient(180deg,#000 ' + (y - h * .09).toFixed(1) + 'px,transparent ' + (y + h * .09).toFixed(1) + 'px)'; sky.style.webkitMaskImage = g; sky.style.maskImage = g; }
		function edge(q) { return Math.max(0, Math.min(1, (y + h * .075 - q) / (h * .07))); }
		mask(0);
		(function f(t0) {
			if (!c.isConnected) return; var ms = last ? Math.max(0, Math.min(400, t0 - last)) : 16, dt = Math.min(90, ms) / 1000, i, p, t, fo; last = t0; T += ms; t = Math.min(1, T / DUR); fo = Math.min(1, (1 - t) * 4.2); mask(t * t * (3 - 2 * t));
			if (live && live.width) { s2.clearRect(0, 0, sc.width, sc.height); s2.drawImage(live, 0, 0, sc.width, sc.height); }
			if (vol !== null) MM.audio.volume = Math.min(1, vol * Math.max(0, 1 - t * 1.05));
			x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h);
			if (t < 1) {
				a1 += N * ms / DUR; while (a1 >= 1) { a1--; P.push({ x: Math.random() * w, y: y + (Math.random() + Math.random() - 1.2) * h * .13, v: rnd(70, 300), r: rnd(.6, 1.35), d: rnd(.85, 1.55), a: 1, c: Math.floor(Math.random() * 4), q: rnd(0, 6.3) }); }
				a2 += ms * w / 550; while (a2 >= 1) { a2--; Q.push({ x: Math.random() * w, y: y + (Math.random() + Math.random() - 1) * h * .1, vx: rnd(-95, 95), vy: rnd(-130, 130), z: 3.5 + Math.pow(Math.random(), 3) * 24, a: 1, d: rnd(1, 2.3), q: rnd(0, 6.3) }); }
			}
			if (fo > .01) { var A = y - h * .72, B = y + h * .1, g = x.createLinearGradient(0, A, 0, B); [[0, 0], [.12, .06], [.5, .3], [.8, .5], [.9, .4], [1, 0]].forEach(function (e) { g.addColorStop(e[0], 'rgba(3,6,32,' + (e[1] * fo).toFixed(3) + ')'); }); x.fillStyle = g; x.fillRect(0, A, w, B - A); }
			x.globalCompositeOperation = 'lighter';
			for (i = P.length - 1; i >= 0; i--) {
				p = P[i]; p.v += 780 * dt; p.y += p.v * dt; p.x += Math.sin(p.y / 44 + p.q + t0 / 260) * 20 * dt; p.a -= dt * p.d; if (p.a <= 0 || p.y > h + 50) { P[i] = P[P.length - 1]; P.pop(); continue; }
				var l = Math.min(46, 14 + p.v * .05), r = 9 * p.r; x.globalAlpha = fo * edge(p.y) * Math.min(1, p.a * 1.5) * (.72 + .28 * Math.sin(t0 / 45 + p.q)); x.drawImage(dr[p.c], p.x - r / 2, p.y - l, r, l);
			}
			for (i = Q.length - 1; i >= 0; i--) {
				p = Q[i]; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * p.d; if (p.a <= 0) { Q[i] = Q[Q.length - 1]; Q.pop(); continue; }
				var s = p.z * (.65 + .35 * Math.sin(t0 / 38 + p.q)); x.globalAlpha = fo * edge(p.y) * Math.min(1, p.a * 1.6); x.drawImage(z, p.x - s, p.y - s, s * 2, s * 2);
			}
			if (t >= 1 && !sent) { sent = true; setTimeout(done, 200); }
			requestAnimationFrame(f);
		})(performance.now());
	}
	addEventListener('pageshow', function (e) { if (e.persisted) drop(); });
	addEventListener('click', function (e) {
		if (busy) { e.preventDefault(); return; }
		if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		var a = e.target.closest && e.target.closest('a[href]'), u; if (!a || a.hasAttribute('download') || a.closest('#wpadminbar')) return;
		try { u = new URL(a.href, location.href); } catch (x) { return; }
		var own = function (n) { return n.replace(/^www\./, ''); };
		if (!/^https?:$/.test(u.protocol) || own(u.hostname) === own(location.hostname) || /\.(jpe?g|png|gif|webp|svg|pdf|zip|rar|docx?|xlsx?|mp3|mp4)$/i.test(u.pathname)) return;
		var tab = a.target && a.target !== '_self', gone = false; e.preventDefault(); busy = true;
		var pc = d.createElement('link'); pc.rel = 'preconnect'; pc.href = u.origin; d.head.appendChild(pc);
		if (!tab && MM.audio && !MM.audio.paused) { vol = MM.audio.volume; MM.keepV = vol; }
		function leave() {
			if (gone) return; gone = true; var w = null; if (tab) { try { w = W.open(u.href, '_blank'); if (w) w.opener = null; } catch (x) { } } if (!w) location.href = u.href;
			setTimeout(function () { if (!box) return drop(); box.style.transition = 'opacity .9s ease-out'; box.style.opacity = '0'; setTimeout(drop, 950); }, w ? 700 : 5000);
		}
		try { rain(leave); } catch (x) { leave(); } setTimeout(leave, 4500);
	});
})();

/* при клике медленно разлетаются тонкие золотые искры */
(function () {
	if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
	var cv, cx, dpr = 1, P = [], run = 0, last = 0, S = [];
	/* мягкие светящиеся точки трёх оттенков: белое золото, золото, янтарь */
	function dot(a, b) { var c = document.createElement('canvas'), g = c.getContext('2d'), r; c.width = c.height = 64; r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,250,1)'); r.addColorStop(.1, 'rgba(' + a + ',1)'); r.addColorStop(.26, 'rgba(' + b + ',.38)'); r.addColorStop(.6, 'rgba(' + b + ',.09)'); r.addColorStop(1, 'rgba(' + b + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }
	function size() { if (!cv) return; dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
	function make() { cv = document.createElement('canvas'); cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); cx = cv.getContext('2d'); S = [dot('255,246,214', '255,214,120'), dot('255,220,120', '255,176,52'), dot('255,190,84', '255,128,24')]; size(); addEventListener('resize', size); }
	function burst(x, y) {
		if (!cv) make(); if (P.length > 330) return;
		for (var i = 0; i < 64; i++) {
			var a = Math.random() * 6.283, f = Math.pow(Math.random(), .7), v = 20 + f * 215;
			P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, r: .9 + Math.random() * Math.random() * 2.9, t: -Math.random() * .12, l: 2.2 + Math.random() * 2, s: S[Math.random() < .3 ? 0 : Math.random() < .7 ? 1 : 2], w: 3 + Math.random() * 6, p: Math.random() * 6.28, k: 1.1 + Math.random() * .6, c: (Math.random() - .5) * 26 });
		}
		P.push({ g: 1, x: x, y: y, vx: 0, vy: 0, r: 15, t: 0, l: .9, s: S[1], w: 0, p: 0, k: 1, c: 0 });
		if (!run) { run = 1; last = performance.now(); requestAnimationFrame(step); }
	}
	function step(n) {
		var d = Math.min(.04, (n - last) / 1000); last = n; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
		P = P.filter(function (p) {
			p.t += d; if (p.t < 0) return true; var q = p.t / p.l; if (q >= 1) return false;
			var e = Math.exp(-p.k * d); p.vx = p.vx * e + Math.sin(p.t * 2 + p.p) * p.c * d; p.vy = p.vy * e + 20 * d; p.x += p.vx * d; p.y += p.vy * d;
			var al = (1 - q * q) * Math.min(1, p.t * 9 + .3), z; if (p.w) al *= .72 + .28 * Math.sin(p.t * p.w * 2 + p.p);
			z = (p.g ? p.r * (1 + q * 2.2) : p.r * (1 - q * .6)) * 9;
			if (!p.g) { var sp = Math.hypot(p.vx, p.vy); if (sp > 9) { cx.globalAlpha = al * .5; cx.strokeStyle = '#FFC65A'; cx.lineWidth = p.r * .7; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .14, p.y - p.vy * .14); cx.stroke(); } }
			cx.globalAlpha = p.g ? al * .45 : al; cx.drawImage(p.s, p.x - z / 2, p.y - z / 2, z, z); return true;
		});
		if (P.length) requestAnimationFrame(step); else { run = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
	}
	addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') burst(e.clientX, e.clientY); }, true);
	addEventListener('click', function (e) { if (e.detail && e.pointerType && e.pointerType !== 'mouse') burst(e.clientX, e.clientY); }, true);
})();
