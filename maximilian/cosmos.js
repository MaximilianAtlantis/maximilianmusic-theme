(function () {
	'use strict';
	var MM = window.MM = window.MM || {}, D = document, R = D.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
	var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
	var cv = $('#sky'), g = cv && cv.getContext('2d'), neb = $('.space img');
	if (!g) return;
	var SRC = D.currentScript && D.currentScript.src || '';
	var W, H, stars = [], flares = [], comets = [], nextC = .6, px = 0, py = 0, tx = 0, ty = 0, energy = 0, last = 0, rdt = 0, keys = {}, spec = null;
	R.classList.add('live');

	/* ---------- небо ---------- */
	function size() { var hd = $('.top'); if (hd) D.documentElement.style.setProperty('--top', hd.offsetHeight + 'px'); deckH();
		var k = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
		cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0);
		var n = Math.min(620, Math.round(W * H / 2600)); stars = [];
		for (var i = 0; i < n; i++) stars.push(star(Math.random()));
		if (calm) draw(0, 0);
	}
	function deckH() { var d = $('#deck'); if (d) R.style.setProperty('--deck', d.offsetHeight + 'px'); }
	/* удар музыки: звёзды вспыхивают группами, летят быстрее, срываются кометы */
	var kick = 0, hits = 0, lastHit = 0;
	function comet(big) {
		var dir = Math.random() < .5 ? 1 : -1, v = (big ? 620 : 380) + Math.random() * 420;
		comets.push({ x: (dir > 0 ? Math.random() * .8 - .2 : .4 + Math.random() * .8) * W, y: big ? Math.random() * H * .35 - 30 : -30, vx: dir * v, vy: v * (.25 + Math.random() * .4), h: [195, 210, 265, 38, 160, 320][Math.floor(Math.random() * 6)], r: (big ? 3 : 1.8) + Math.random() * 1.8, l: .35 + Math.random() * .35 });
	}
	function hit(s) {
		var n = performance.now(); if (calm || n - lastHit < 150) return; lastHit = n; hits++; kick = Math.min(1, Math.max(kick, .55 + .45 * (s || 1)));
		if (comets.length < (touch ? 6 : 13)) comet(hits % 8 === 1); if (hits % 8 === 1 && comets.length < 13) { comet(1); }
		for (var i = 0; i < 3; i++) flare(Math.random() * W, Math.random() * H * .8, [195, 45, 265, 320][(hits + i) % 4], .8 + Math.random());
	}
	MM.beats = function () { return hits; };
	function star(z) { return { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: z || 1, h: Math.random() < .25 ? 38 : 205 }; }
	function flare(x, y, hue, s) { if (flares.length < 160) flares.push({ x: x, y: y, h: hue, s: s || 1, a: 1, v: 150 + Math.random() * 160, d: (Math.random() - .5) * 40 }); }
	/* сверхновая: клик по небу */
	var novas = [];
	function nova(x, y) {
		var h = 180 + Math.random() * 220, b = []; for (var i = 0; i < 54; i++) { var a = Math.random() * 6.283, v = 60 + Math.random() * 330; b.push([Math.cos(a) * v, Math.sin(a) * v, h + (Math.random() - .5) * 70, 1 + Math.random() * 2.2]); }
		if (novas.length > 5) novas.shift(); novas.push({ x: x, y: y, h: h, t: 0, b: b });
	}
	function blasts(dt) {
		for (var i = novas.length; i--;) {
			var n = novas[i], k = (n.t += dt) / 1.7; if (k >= 1) { novas.splice(i, 1); continue; }
			var e = 1 - Math.pow(1 - k, 3), f = 1 - k, q = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, 40 + e * 120);
			q.addColorStop(0, 'hsla(' + n.h + ',100%,88%,' + f * .8 + ')'); q.addColorStop(1, 'hsla(' + n.h + ',100%,55%,0)'); g.fillStyle = q; g.beginPath(); g.arc(n.x, n.y, 40 + e * 120, 0, 7); g.fill();
			g.strokeStyle = 'hsla(' + n.h + ',100%,75%,' + f * .8 + ')'; g.lineWidth = 2.5 * f; g.beginPath(); g.arc(n.x, n.y, e * 210, 0, 7); g.stroke();
			n.b.forEach(function (p) { g.fillStyle = 'hsla(' + p[2] + ',100%,78%,' + f + ')'; g.beginPath(); g.arc(n.x + p[0] * e, n.y + p[1] * e + k * k * 40, p[3] * (.4 + f), 0, 7); g.fill(); });
		}
	}
	D.addEventListener('click', function (e) {
		if (calm || !D.body.classList.contains('home') || e.target.closest('a,button,input,textarea,select,summary,canvas,.card,.tracks,.deck,.top,form') || String(getSelection())) return;
		energy = Math.min(.6, energy + .12);
	});
	function draw(dt, now) {
		g.clearRect(0, 0, W, H);
		kick *= Math.exp(-dt * 5.5); var pulse = MM.audio && !MM.audio.paused, sp = calm ? 0 : (.035 + energy * .5 + kick * .55) * dt, cx = W / 2 - px * 40, cy = H * .42 - py * 30, f = Math.max(W, H) * .55, i, s, x, y;
		for (i = 0; i < stars.length; i++) {
			s = stars[i]; var oz = s.z; s.z -= sp;
			if (s.z < .05) { stars[i] = star(1); continue; }
			x = cx + s.x * f / s.z; y = cy + s.y * f / s.z;
			if (x < -60 || y < -60 || x > W + 60 || y > H + 60) { if (sp) stars[i] = star(.5 + Math.random() * .5); continue; }
			var a = Math.min(1, (1 - s.z) * 1.3 + .12), r = Math.max(.5, (1 - s.z) * 2.1), on = pulse && kick > .04 && i % 4 === hits % 4; if (on) { a = Math.min(1, a + kick * .7); r *= 1 + kick * 1.9; }
			g.strokeStyle = g.fillStyle = 'hsla(' + s.h + ',90%,86%,' + a + ')';
			if (on && kick > .15) { g.save(); g.globalAlpha = kick * .30; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); if (r > 2.4) { g.globalAlpha = kick * .85; g.fillRect(x - r * 5, y - .6, r * 10, 1.2); g.fillRect(x - .6, y - r * 5, 1.2, r * 10); } g.restore(); }
			if (energy > .12 || kick > .3) { g.lineWidth = r; g.beginPath(); g.moveTo(cx + s.x * f / (oz + energy * .035 + kick * .02), cy + s.y * f / (oz + energy * .035 + kick * .02)); g.lineTo(x, y); g.stroke(); }
			else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
		}
		g.globalCompositeOperation = 'lighter';
		for (i = flares.length; i--;) {
			s = flares[i]; s.a -= dt * .75; if (s.a <= 0) { flares.splice(i, 1); continue; }
			s.y -= s.v * dt; s.x += s.d * dt; r = (6 + (1 - s.a) * 34) * s.s;
			var q = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
			q.addColorStop(0, 'hsla(' + s.h + ',100%,78%,' + s.a * .9 + ')'); q.addColorStop(1, 'hsla(' + s.h + ',100%,55%,0)');
			g.fillStyle = q; g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.fill();
		}
		/* кометы: до четырёх сразу, разного цвета и скорости */
		if (!calm && (nextC -= dt) < 0 && comets.length < (touch ? 5 : 8)) {
			nextC = .5 + Math.random() * 1.3; var dir = Math.random() < .5 ? 1 : -1, cv0 = 190 + Math.random() * 300;
			comets.push({ x: (dir > 0 ? Math.random() * .7 - .1 : .4 + Math.random() * .7) * W, y: -30, vx: dir * cv0, vy: cv0 * (.3 + Math.random() * .35), h: [195, 210, 265, 38][Math.floor(Math.random() * 4)], r: 1.6 + Math.random() * 2, l: .5 + Math.random() * .5 });
		}
		for (i = comets.length; i--;) {
			s = comets[i]; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > H + 300 || s.x < -500 || s.x > W + 500) { comets.splice(i, 1); continue; }
			var ex = s.x - s.vx * s.l, ey = s.y - s.vy * s.l, len = Math.hypot(s.vx, s.vy), nx = -s.vy / len * s.r, ny = s.vx / len * s.r, lg = g.createLinearGradient(s.x, s.y, ex, ey);
			lg.addColorStop(0, 'hsla(' + s.h + ',100%,92%,.95)'); lg.addColorStop(.25, 'hsla(' + s.h + ',100%,72%,.45)'); lg.addColorStop(1, 'hsla(' + s.h + ',100%,55%,0)');
			g.fillStyle = lg; g.beginPath(); g.moveTo(s.x + nx, s.y + ny); g.lineTo(ex, ey); g.lineTo(s.x - nx, s.y - ny); g.closePath(); g.fill();
			var hg = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7); hg.addColorStop(0, 'hsla(' + s.h + ',100%,95%,1)'); hg.addColorStop(.2, 'hsla(' + s.h + ',100%,78%,.6)'); hg.addColorStop(1, 'hsla(' + s.h + ',100%,55%,0)'); g.fillStyle = hg; g.beginPath(); g.arc(s.x, s.y, s.r * 7, 0, 7); g.fill();
		}
		blasts(dt);
		g.globalCompositeOperation = 'source-over';
	}
	function nebula() {
		if (!neb) return;
		var home = D.body.classList.contains('home'), k = home ? Math.max(.16, 1 - scrollY / (H * .9)) : .2;
		neb.style.opacity = k.toFixed(3);
		if (!calm) neb.style.transform = 'translate3d(' + (-px * 22).toFixed(1) + 'px,' + (-py * 16 - Math.min(scrollY, H) * .06).toFixed(1) + 'px,0) scale(' + (1.1 + energy * .035).toFixed(4) + ')';
	}

	/* ---------- музыка управляет сценой ---------- */
	function listen(now) {
		var on = MM.audio && !MM.audio.paused, e = 0, an = MM.analyser;
		if (on && an) {
			if (!spec || spec.length !== an.frequencyBinCount) spec = new Uint8Array(an.frequencyBinCount);
			an.getByteFrequencyData(spec);
			for (var i = 3; i < 34; i++) e += spec[i]; e = Math.pow(e / 31 / 255, 2);
		} else if (on) e = .22 + .16 * Math.sin(now / 260) * Math.sin(now / 910);
		if (on && an && !P) { /* пианино свёрнуто: слушаем удар напрямую */ var lo = 0; for (i = 6; i < 28; i++) lo += spec[i]; lo /= 22; if (lo - (MM._p || 0) > 9 && lo > 90) hit(.8); MM._p = lo; }
		energy += (e - energy) * (e > energy ? .3 : .06); MM.energy = energy;
	}
	/* ---------- пианино: звук ---------- */
	var ac, master, wet, tap, voices = {}, TONES = 'piano space bell organ harp choir chime flute'.split(' '), tone = (function () { try { var z = localStorage.getItem('mm-tone'); return TONES.indexOf(z) < 0 ? 'piano' : z; } catch (e) { return 'piano'; } })(), TYPE = 'KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK KeyO KeyL KeyP Semicolon'.split(' ');
	function light(n, s) { var k = keys[n]; if (!k) return; k.on = 1; burst(k, s); if (calm) { k.v = 1; frame(0); } }
	function synth() {
		if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
		ac = new (window.AudioContext || window.webkitAudioContext)();
		var comp = ac.createDynamicsCompressor(), hall = ac.createConvolver(), n = Math.floor(ac.sampleRate * 3), buf = ac.createBuffer(2, n, ac.sampleRate);
		for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
		hall.buffer = buf; master = ac.createGain(); wet = ac.createGain(); master.gain.value = .55; wet.gain.value = .55;
		master.connect(comp); master.connect(hall); hall.connect(wet); wet.connect(comp); comp.connect(ac.destination);
	}
	function osc(type, f, to, det) { var o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det || 0; o.connect(to); o.start(); return o; }
	function down(n) {
		n = +n; if (!keys[n] || voices[n]) return;
		synth();
		var t = ac.currentTime, f = 440 * Math.pow(2, (n - 69) / 12), a = ac.createGain(), o = [], rel = .35;
		a.gain.setValueAtTime(0.0001, t);
		if (tone === 'piano') {
			var len = Math.max(1.4, 5 - (n - 30) * .05), l0 = ac.createBiquadFilter(); l0.frequency.setValueAtTime(Math.min(9000, f * 9), t); l0.frequency.exponentialRampToValueAtTime(Math.min(3000, f * 2.4), t + 1); l0.connect(a);
			a.gain.exponentialRampToValueAtTime(.36, t + .006); a.gain.exponentialRampToValueAtTime(.13, t + .35); a.gain.exponentialRampToValueAtTime(.0008, t + len);
			[[1, .8, 'triangle', -2], [1, .5, 'triangle', 3], [2, .34, 'sine', 0], [3.003, .16, 'sine', 0], [4.01, .08, 'sine', 0], [7.03, .03, 'sine', 0]].forEach(function (h) { var q = ac.createGain(); q.gain.value = h[1]; q.connect(l0); o.push(osc(h[2], f * h[0], q, h[3])); });
		} else if (tone === 'bell') {
			a.gain.exponentialRampToValueAtTime(.4, t + .004); a.gain.exponentialRampToValueAtTime(.001, t + 3.6); rel = 1.6;
			var c = osc('sine', f * 2, a), mg = ac.createGain(); mg.gain.setValueAtTime(f * 3, t); mg.gain.exponentialRampToValueAtTime(1, t + 1.6); mg.connect(c.frequency); o = [c, osc('sine', f * 5.6, mg)];
		} else if (tone === 'organ') {
			a.gain.exponentialRampToValueAtTime(.3, t + .03); rel = .5; var lf = ac.createGain(); lf.gain.value = 5;
			[[.5, .4], [1, .7], [2, .5], [3, .22], [4, .28], [6, .1], [8, .12]].forEach(function (h) { var q = ac.createGain(), z; q.gain.value = h[1] * .5; q.connect(a); z = osc('sine', f * h[0], q, h[0] * .7); lf.connect(z.detune); o.push(z); }); o.push(osc('sine', 5.6, lf));
		} else if (tone === 'harp') {
			var hl = ac.createBiquadFilter(); hl.frequency.setValueAtTime(Math.min(12000, f * 14), t); hl.frequency.exponentialRampToValueAtTime(f * 1.6, t + .55); hl.connect(a); rel = 1.5;
			a.gain.exponentialRampToValueAtTime(.5, t + .003); a.gain.exponentialRampToValueAtTime(.12, t + .28); a.gain.exponentialRampToValueAtTime(.0008, t + 3);
			[[1, .9, 'triangle', 0], [1, .3, 'sawtooth', 4], [2, .3, 'sine', 2]].forEach(function (h) { var q = ac.createGain(); q.gain.value = h[1]; q.connect(hl); o.push(osc(h[2], f * h[0], q, h[3])); });
		} else if (tone === 'choir') {
			a.gain.exponentialRampToValueAtTime(.75, t + .28); rel = 1.1; var vb = ac.createGain(), mx = ac.createGain(); vb.gain.value = 11; mx.gain.value = .5;
			[[660, 7, 1], [1120, 9, .6], [2750, 10, .22], [300, 1.5, .3]].forEach(function (h) { var b = ac.createBiquadFilter(), q = ac.createGain(); b.type = 'bandpass'; b.frequency.value = h[0]; b.Q.value = h[1]; q.gain.value = h[2]; mx.connect(b); b.connect(q); q.connect(a); });
			[-13, -5, 4, 12].forEach(function (d) { var z = osc('sawtooth', f, mx, d); vb.connect(z.detune); o.push(z); }); o.push(osc('sine', 4.9, vb));
		} else if (tone === 'chime') {
			a.gain.exponentialRampToValueAtTime(.34, t + .003); a.gain.exponentialRampToValueAtTime(.0006, t + 5.5); rel = 2.6;
			[[.5, .35, 5], [1, .8, 5], [1.19, .3, 3.4], [2, .5, 2.6], [2.74, .28, 1.7], [4.07, .16, 1], [5.4, .1, .6]].forEach(function (h) { var q = ac.createGain(); q.gain.setValueAtTime(h[1] * .6, t); q.gain.exponentialRampToValueAtTime(.0005, t + h[2]); q.connect(a); o.push(osc('sine', f * h[0], q)); });
		} else if (tone === 'flute') {
			a.gain.exponentialRampToValueAtTime(.19, t + .07); rel = .3; var fv = ac.createGain(), fl = ac.createBiquadFilter(); fv.gain.setValueAtTime(0, t); fv.gain.linearRampToValueAtTime(14, t + .6); fl.frequency.value = Math.min(9000, f * 5); fl.connect(a);
			[[1, .8, 'sine'], [1, .22, 'triangle'], [2, .16, 'sine'], [3, .05, 'sine']].forEach(function (h) { var q = ac.createGain(), z; q.gain.value = h[1]; q.connect(fl); z = osc(h[2], f * h[0], q); fv.connect(z.detune); o.push(z); }); o.push(osc('sine', 5.2, fv));
			var nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0), ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); for (var ni = 0; ni < nd.length; ni++) nd[ni] = Math.random() * 2 - 1; ns.buffer = nb; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = f * 2; nf.Q.value = 2; ng.gain.value = .05; ns.connect(nf); nf.connect(ng); ng.connect(a); ns.start(); o.push(ns);
		} else {
			var l = ac.createBiquadFilter(); l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2400, t + .9); l.connect(a);
			a.gain.exponentialRampToValueAtTime(.2, t + .16); rel = 1.3; o = [osc('sawtooth', f, l, -7), osc('sawtooth', f, l, 7), osc('sine', f / 2, l)];
		}
		a.connect(master); voices[n] = { a: a, o: o, rel: rel }; rise.push({ n: n, h: 4, o: 0, live: 1 }); mine = 6; light(n, 1.4); energy = Math.min(.5, energy + .1);
	}
	function up(n) {
		var v = voices[n]; if (!v) return; delete voices[n];
		var t = ac.currentTime; v.a.gain.cancelScheduledValues(t); v.a.gain.setTargetAtTime(0.0001, t, v.rel / 3);
		v.o.forEach(function (o) { o.stop(t + v.rel * 2.4); }); if (keys[n]) { keys[n].on = 0; if (calm) { keys[n].v = 0; frame(0); } }
	}
	/* ---------- пианино: водопад света ---------- */
	var P = null, base = null, dust = [], notes = [], rise = [], glows = {}, clock = 0, made = 0, mine = 0, amp = 0, LEAD = 1.6, T = 0, beat = { p: 0, t: -1 }, wasOn = false;
	function rnd(a, b) { return a + Math.random() * (b - a); }
	function hsl(h, s, l, a) { return 'hsla(' + h + ',' + s + '%,' + l + '%,' + a + ')'; }
	function glow(x, y, w, h, hue, a) {
		hue = Math.round(hue / 12) * 12; var s = glows[hue], c = P.g;
		if (!s) { s = glows[hue] = D.createElement('canvas'); s.width = s.height = 128; var q = s.getContext('2d'), o = q.createRadialGradient(64, 64, 0, 64, 64, 64); o.addColorStop(0, hsl(hue, 100, 88, 1)); o.addColorStop(.18, hsl(hue, 100, 70, .75)); o.addColorStop(.5, hsl(hue, 100, 55, .2)); o.addColorStop(1, hsl(hue, 100, 50, 0)); q.fillStyle = o; q.fillRect(0, 0, 128, 128); }
		c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(s, x - w / 2, y - h / 2, w, h); c.globalAlpha = 1;
	}
	function hue(k) { return 34 + (k.n - 21) / 87 * 16; }
	function spark(x, y, h, vx, vy, l) { if (dust.length < 2400) dust.push({ x: x, y: y, h: h, vx: vx, vy: vy, t: 0, l: l || rnd(1, 2.8), s: rnd(0, 6), z: rnd(.7, 2) }); }
	function burst(k, s) {
		if (!P || calm) return; amp = Math.min(1, amp + .35);
		for (var i = Math.round(26 * (s || 1)); i--;) spark(k.c + rnd(-6, 6), P.y - 2, hue(k), rnd(-80, 80), rnd(-280, -40));
		flare(P.L + k.c, P.T + P.y - 6, hue(k) + 12, s || 1);
	}
	function puff(k) { for (var i = 26, x = k.c + rnd(-10, 10), y = P.y - rnd(20, 60); i--;) { var a = i / 26 * 6.283; spark(x + Math.cos(a) * 5, y + Math.sin(a) * 5, hue(k), Math.cos(a) * rnd(25, 65), Math.sin(a) * rnd(25, 65) - 45, rnd(1.2, 2.6)); } }
	function rr(c, x, y, w, h, q) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - q); c.quadraticCurveTo(x + w, y + h, x + w - q, y + h); c.lineTo(x + q, y + h); c.quadraticCurveTo(x, y + h, x, y + h - q); c.closePath(); }
	function piano() {
		Object.keys(voices).forEach(up); keys = {}; notes = []; rise = []; dust = []; clock = made = 0; P = null;
		var hero = $('.dock'), c = hero && $('canvas.keys', hero), pad = hero && $('.keyspace', hero); if (!c || !c.clientHeight) return;
		var k = Math.min(devicePixelRatio || 1, 1.5), w = hero.clientWidth, h = c.clientHeight, small = w < 760, from = small ? 48 : 21, to = small ? 76 : 108, bl = [1, 3, 6, 8, 10], n = 0, i, held = {};
		c.width = w * k; c.height = h * k; for (i = from; i <= to; i++) { var b = bl.indexOf(i % 12) >= 0; keys[i] = { n: i, b: b, i: n, on: 0, v: 0 }; if (!b) n++; }
		P = { c: c, g: c.getContext('2d'), k: k, w: w, h: h, n: n, u: w / n, small: small, L: 0, T: 0 }; P.kh = $('.keyspace', hero).clientHeight; P.y = h - P.kh - 14; P.tx = P.ty = 0;
		for (i in keys) { var q = keys[i]; q.w = q.b ? P.u * .58 : P.u; q.x = q.b ? q.i * P.u - q.w / 2 : q.i * P.u; q.h = q.b ? P.kh * .63 : P.kh; q.c = q.x + q.w / 2; }
		paintBase();
		function at(e) { var R = c.getBoundingClientRect(), mx = e.clientX - R.left, my = e.clientY - R.top - P.y, pass, j, z; if (my < 0) return null; for (pass = 1; pass >= 0; pass--) for (j in keys) { z = keys[j]; if (+z.b === pass && mx >= z.x && mx < z.x + z.w && my <= z.h + 14) return +j; } return null; }
		MM.keyAt = function (m) { var R = c.getBoundingClientRect(); return [R.left + keys[m].c, R.top + P.y + keys[m].h * .85]; };
		MM.lit = function () { return Object.keys(keys).filter(function (m) { return keys[m].on; }); }; MM.notes = function () { return notes.length; };
		pad.onpointerdown = function (e) { var m = at(e); if (m === null) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {} held[e.pointerId] = m; down(m); };
		pad.onpointermove = function (e) { var m = at(e); if (!(e.pointerId in held)) { pad.style.cursor = m === null ? '' : 'pointer'; return; } if (m === held[e.pointerId]) return; if (held[e.pointerId] !== null) up(held[e.pointerId]); held[e.pointerId] = m; if (m !== null) down(m); };
		pad.onpointerup = pad.onpointercancel = function (e) { if (held[e.pointerId] != null) up(held[e.pointerId]); delete held[e.pointerId]; };
		$$('[data-tone]', hero).forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.tone === tone); t.onclick = function () { tone = t.dataset.tone; try { localStorage.setItem('mm-tone', tone); } catch (e) {} [60, 64, 67, 72].forEach(function (n, i) { setTimeout(function () { down(n); }, i * 130); setTimeout(function () { up(n); }, 900 + i * 130); }); $$('[data-tone]', hero).forEach(function (z) { z.setAttribute('aria-pressed', z === t); }); }; });
		if (calm) frame(0);
	}
	function paintBase() {
		base = D.createElement('canvas'); base.width = P.w * P.k; base.height = (P.kh + 14) * P.k; var c = base.getContext('2d'), h = P.kh; c.scale(P.k, P.k); c.fillStyle = '#010208'; c.fillRect(0, 0, P.w, h + 14);
		var wt = c.createLinearGradient(0, 0, 0, h), i, k; wt.addColorStop(0, '#5E66A8'); wt.addColorStop(.12, '#8C93CE'); wt.addColorStop(.62, '#B4B8E2'); wt.addColorStop(.93, '#C9CDEE'); wt.addColorStop(.935, '#9197C4'); wt.addColorStop(1, '#4C5180');
		for (i in keys) { k = keys[i]; if (k.b) continue; rr(c, k.x + .7, 0, k.w - 1.4, k.h, Math.min(4, k.w * .14)); c.fillStyle = wt; c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(k.x + 1, 0, 1, k.h * .93); c.fillStyle = 'rgba(10,14,50,.4)'; c.fillRect(k.x + k.w - 2.4, 0, 1.6, k.h * .93); }
		for (i in keys) {
			k = keys[i]; if (!k.b) continue; c.fillStyle = 'rgba(6,8,36,.42)'; c.fillRect(k.x + 2, 0, k.w + 3, k.h + 5); rr(c, k.x, 0, k.w, k.h, 3); c.fillStyle = '#04050D'; c.fill();
			var q = c.createLinearGradient(k.x, 0, k.x + k.w, 0); q.addColorStop(0, '#2A2F55'); q.addColorStop(.2, '#0D1024'); q.addColorStop(.75, '#090B1A'); q.addColorStop(1, '#1B1F3E'); rr(c, k.x + k.w * .1, 0, k.w * .8, k.h * .9, 2); c.fillStyle = q; c.fill();
			q = c.createLinearGradient(0, k.h * .84, 0, k.h * .93); q.addColorStop(0, 'rgba(150,165,235,0)'); q.addColorStop(1, 'rgba(150,165,235,.5)'); c.fillStyle = q; c.fillRect(k.x + k.w * .14, k.h * .84, k.w * .72, k.h * .07);
		}
	}
	/* слышим трек заранее (player.js ведёт беззвучную копию на LEAD секунд впереди) и выпускаем ноты */
	MM.lead = LEAD; var fft = null;
	/* обертон: октавой, дуодецимой или двумя октавами ниже звучит нота не тише этой */
	/* слух пианино: ловим только тоны, которые звучат и держат высоту (клавишные, мелодия, немного баса).
	   Барабаны и шум дают широкую короткую вспышку без высоты, поэтому на клавиши не попадают. */
	function Ear() {
		var E = {}, hold = -60, busy = [], hiA = null, burst = -9, bassT = -9, last = null;
		return function (F, hz, t) {
			var L = {}, out = [], n, i, b, x, v, c, k, e, s, w, top = -200, mel = 0, bass = 0, dt = last === null ? .016 : Math.min(.1, t - last); last = t;
			for (s = 0, c = 0, i = Math.round(3500 / hz), b = Math.round(9500 / hz); i < b; i += 4) { s += Math.max(-110, F[i]); c++; } s /= c; if (hiA === null) hiA = s; if (s - hiA > 7) burst = t; hiA += (s - hiA) * Math.min(1, dt * 5);
			for (n = 33; n <= 91; n++) {
				x = 440 * Math.pow(2, (n - 69) / 12) / hz; b = Math.round(x); for (i = b - 1, k = b; i <= b + 1; i++) if (F[i] > F[k]) k = i; v = F[k];
				var peak = v >= F[k - 1] && v >= F[k + 1], d = F[k - 1] - 2 * v + F[k + 1], pos = k + (d ? .5 * (F[k - 1] - F[k + 1]) / d : 0), off = Math.abs(12 * Math.log(pos / x) / Math.LN2);
				w = Math.max(4, Math.round(x * .2)); for (s = 0, c = 0, i = Math.max(1, k - w); i <= k + w; i++) if (Math.abs(i - k) > 2) { s += Math.max(-110, F[i]); c++; }
				L[n] = { v: v, ton: peak && off < (n < 50 ? .9 : .55) && v - s / c > (n < 50 ? 8 : 12) }; if (L[n].ton && v > top) top = v;
			}
			hold = Math.max(top, hold - dt * 4); if (hold < -75) hold = -75;
			for (n = 33; n <= 91; n++) { e = E[n]; if (e && e.o) { if (n < 50) bass++; else mel++; } }
			for (n = 33; n <= 91; n++) {
				e = E[n] || (E[n] = { q: -110, c: null, o: null, z: 0, r: -9 }); k = L[n]; v = k.v;
				if (e.o) {
					e.top = Math.max(e.top, v); e.z = k.ton ? 0 : e.z + dt;
					if (v < e.top - 15 || e.z > .13 || t - e.o.a > 1.9) { e.o.d = Math.max(.14, t - e.o.a - e.z); e.o = null; e.r = t; if (n < 50) bass--; else mel--; }
				} else if (e.c) {
					c = e.c; c.n++; if (k.ton) c.y++; c.m = Math.max(c.m, v); var need = n < 50 ? .17 : c.p ? .15 : .1;
					if (t - c.t >= need) {
						e.c = null; var ok = c.y / c.n > .75 && v > c.m - 8 && v > hold - (n < 50 ? 16 : 24);
						if (ok) for (i = 0, x = [12, 19, 24, 28, 31, 34, 36]; i < 7; i++) { b = L[n - x[i]]; if (b && b.ton && b.v > v - (i ? 1 : 3)) ok = false; }
						busy = busy.filter(function (q) { return c.t - q < .5; });
						if (ok && n < 50 && (bass || t - bassT < .3)) ok = false; if (ok && n >= 50 && (mel > 3 || busy.length > 5)) ok = false;
						if (ok) { e.o = { n: n, a: c.t, t: c.t, d: 0 }; e.top = v; e.z = 0; out.push(e.o); if (n < 50) { bass++; bassT = t; } else { mel++; busy.push(c.t); } }
					}
				} else if (k.ton && v - e.q > (n < 50 ? 5 : 6) && v > hold - 28 && t - e.r > .09) e.c = { t: t, n: 1, y: 1, m: v, p: t - burst < .07 };
				e.q += (v - e.q) * Math.min(1, dt * (v > e.q ? 9 : 14));
			}
			return out;
		};
	}
	if (window.MM_TEST) MM.Ear = Ear;
	/* точный момент атаки: короткое окно ловит щелчок струны или молоточка с точностью до кадра */
	function Attack() {
		var P0 = null, av = 1, list = [], p1 = 0, p2 = 0, t1 = 0, ring = [], H = 1;
		return { list: list, feed: function (F, hz, t) {
			var a = Math.max(2, Math.round(200 / hz)), b = Math.round(6000 / hz), i, f = 0, v, r = ring.length < 26 ? new Float32Array(Math.round(5200 / hz) + 2) : ring.shift().s; H = hz; if (!P0) P0 = new Float32Array(F.length).fill(-90);
			for (i = 0; i < r.length; i++) r[i] = Math.max(-92, F[i]); ring.push({ t: t, s: r });
			for (i = a; i < b; i++) { v = Math.max(-90, F[i]); f += Math.max(0, v - P0[i]); P0[i] = v; } f /= b - a;
			if (p1 > p2 && p1 >= f && p1 > av * 1.35 + .35) { list.push([t1, p1]); if (list.length > 48) list.shift(); }
			av += (f - av) * .06; p2 = p1; p1 = f; t1 = t;
		},
		/* начало именно этой ноты: смотрим, когда резко выросли её собственные обертоны; плавные звуки не считаются */
		pluck: function (n, a) {
			var f0 = 440 * Math.pow(2, (n - 69) / 12), E = [], h, i, k, q, best = 0, at = -1, lo;
			ring.forEach(function (g) { if (g.t < a - .24 || g.t > a + .06) return; var e = 0, c = 0; for (h = n < 52 ? 2 : 1; h < (n < 52 ? 7 : 5); h++) { k = Math.round(f0 * h / H); if (k + 1 >= g.s.length) break; e += Math.max(g.s[k - 1], g.s[k], g.s[k + 1]); c++; } E.push([g.t, e / c]); });
			for (i = 0; i < E.length; i++) for (k = i + 1; k < E.length && E[k][0] - E[i][0] < .056; k++) { q = E[k][1] - E[i][1]; if (q > best + .6) { best = q; at = i; } }
			if (best < 7) return null; lo = E[at][1] + best * .5; var hitAt = null, own = null; for (i = at; i < E.length - 1; i++) if (E[i + 1][1] >= lo) { own = E[i][0] + (E[i + 1][0] - E[i][0]) * (lo - E[i][1]) / Math.max(.01, E[i + 1][1] - E[i][1]) - .006; break; }
			if (own === null) return null; list.forEach(function (q) { var d = Math.abs(q[0] - .010 - own); if (d < .045 && (hitAt === null || d < Math.abs(hitAt - own))) hitAt = q[0] - .010; });
			return hitAt !== null ? hitAt : best > 11 ? own : null;
		} };
	}
	/* насколько слышимый звук расходится с часами тихой копии: сличаем удары в обоих потоках */
	function drift(G, A, was) {
		var best = 0, e0 = was, e, z, w; if (A.length < 6 || G.length < 6) return was;
		for (e = -.4; e <= .4; e += .005) { z = 0; A.forEach(function (x) { for (var i = G.length; i--;) { w = (x[0] - G[i][0] - e) / .012; if (w > -3 && w < 3) z += Math.exp(-w * w) * Math.min(x[1], G[i][1]); } }); z *= Math.exp(-Math.pow(e / .45, 2)); if (z > best) { best = z; e0 = e; } }
		return e0;
	}
	if (window.MM_TEST) { MM.Attack = Attack; MM.dbg = function () { return { clock: clock, aT: aT, sOff: 0, late: late(), heard: heard && heard.list, sc: sc, notes: notes }; }; }
	var hq = null, ear = null, attack = null, beats = [], fq = null, aT = 0, gT = -1, heard = null, off = 0, offT = 0, lastN = 0;
	/* время берём из самих треков: сколько бы ни отставала тихая копия, нота ложится на своё место в музыке */
	function sync(e, x, dt) { if (e.paused) return x; var d = e.currentTime - (x += dt); return Math.abs(d) > .12 ? e.currentTime : x + d * .12; }
	function late() { var c = MM.ctx; return MM.analyser && c ? Math.min(.35, c.outputLatency || c.baseLatency || 0) : 0; }
	function hear(dt) {
		var an = MM.ahead, g = MM.ghost, qk = MM.quick, i; if (!g || g.paused || g.seeking || g.readyState < 3) return;
		var was = gT; gT = sync(g, gT, dt); if (Math.abs(gT - was) > dt + .1) ear = attack = null;
		if (!fft || fft.length !== an.frequencyBinCount) fft = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(fft); if (!isFinite(fft[9])) return; var hz = an.context.sampleRate / an.fftSize;
		if (!ear) { ear = Ear(); attack = Attack(); }
		if (qk) { if (!fq) fq = new Float32Array(qk.frequencyBinCount); qk.getFloatFrequencyData(fq); attack.feed(fq, qk.context.sampleRate / qk.fftSize, gT); }
		ear(fft, hz, gT).forEach(function (o) { var pk = attack.pluck(o.n, o.a); if (pk === null) { if (o.n < 50 || gT - lastN < 1.4) return; pk = o.a - .065; } while (!keys[o.n] && o.n < 60) o.n += 12; while (!keys[o.n] && o.n > 60) o.n -= 12; if (!keys[o.n]) return; o.t = pk; lastN = gT; if (o.t > clock) notes.push(o); });
		if (gT - offT > 1.5 || gT < offT) { offT = gT; if (heard) { var z = drift(attack.list, heard.list, off); off += (z - off) * (Math.abs(z - off) > .05 ? 1 : .4); MM.off = off; } }
		/* удары барабанов видят только звёзды на небе, клавиши их не показывают */
		var b0 = Math.max(1, Math.round(38 / hz)), b1 = Math.round(150 / hz), lo = 0; for (i = b0; i <= b1; i++) lo += Math.max(0, Math.min(255, (fft[i] + 100) * 3.64)); lo /= b1 - b0 + 1;
		if (beat.a === undefined) beat.a = lo; if (lo - beat.p > 7 && lo > beat.a * 1.03 && lo > 70 && gT - beat.t > .17) { beat.t = gT; beats.push(gT - .05); } beat.p = lo; beat.a += (lo - beat.a) * .04;
	}


	/* партитура трека: ноты и доли размечены заранее по самой записи, файл notes/ключ.bin.
	   На каждое событие 4 байта: шаг от прошлого в 2 мс, высота (0 доля, 1 пауза), длительность в 10 мс. Нет файла: слушаем трек на лету, как раньше */
	var BASE = SRC.replace(/cosmos\.js.*/, 'notes/'), VER = '?v=' + ((SRC.match(/ver=([\d.]+)/) || [])[1] || 1), sKey = null, sc = false, sAt = 0;
	/* ровные часы: идут по настоящему времени, а положение берут как середину последних замеров плеера, поэтому не дрожат и не отстают на слабом компьютере */
	var ck = [], ckAt = 0, was = -1, wasT = 0;
	function steady(a) {
		var n = performance.now() / 1000, r = a.playbackRate || 1, d = a.currentTime - n * r, m; if (a.currentTime !== was) { was = a.currentTime; wasT = n; } if (a.seeking || n - wasT > .1) { ck = []; return a.currentTime; } /* перемотка или подгрузка: стоим */
		if (ck.length > 4 && Math.abs(d - ckAt) > .16) { if (++ck.bad > 3) ck = []; } else ck.bad = 0; if (!ck.bad) ck.push(d); if (ck.length > 90) { ck.shift(); ck.bad = 0; }
		m = ck.slice().sort(function (x, y) { return x - y; }); ckAt = m.length ? m[m.length >> 1] : d; return n * r + ckAt;
	}
	function score() {
		var t = MM.track && MM.track(), k = t && t.k || ''; if (k === sKey) return sc; sKey = k; sc = k ? null : false;
		if (k) fetch(BASE + k + '.bin' + VER).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
			if (sKey !== k) return; var v = new DataView(b), o = [], x = 0, i, p; if (b.byteLength < 40 || b.byteLength % 4) throw 0;
			for (i = 0; i < b.byteLength; i += 4) { x += v.getUint16(i, true); p = v.getUint8(i + 2); if (p !== 1) o.push([x / 500, p, v.getUint8(i + 3) / 100]); }
			sc = { n: o }; MM.jump = 1;
		}).catch(function () { if (sKey === k) { sc = false; MM.jump = 1; } });
		return sc;
	}
	MM.score = score;
	function seat(n) { while (!keys[n] && n < 60) n += 12; while (!keys[n] && n > 60) n -= 12; return keys[n] ? n : 0; }
	function first(a, t) { var l = 0, h = a.length, m; while (l < h) { m = (l + h) >> 1; if (a[m][0] < t) l = m + 1; else h = m; } return l; }
	function read() {
		var a = sc.n, e, n, i, dup, last = null;
		if (sAt < 0) sAt = first(a, clock);
		for (; sAt < a.length && a[sAt][0] < clock + LEAD + .25; sAt++) {
			e = a[sAt]; if (!e[1]) { beats.push(e[0]); continue; } n = seat(e[1]); if (!n) continue;
			for (dup = 0, i = notes.length; i-- && !dup;) { last = notes[i]; if (last.n === n) { if (Math.abs(last.t - e[0]) < .07) dup = 1; else if (last.t + last.d > e[0] - .03) last.d = Math.max(.07, e[0] - .03 - last.t); } }
			if (dup) continue; notes.push({ n: n, t: e[0], d: e[2] });
			/* спутник: та же нота через октаву или две, в тот же миг, комета поменьше */
			if (P.small || notes.length > 44) continue; i = n < 52 ? n - 12 : n + (sAt % 3 ? 12 : 24); if (!keys[i] || i > 100) i = n < 52 ? n + 12 : n - 24; if (keys[i] && !notes.some(function (o) { return o.n === i && Math.abs(o.t - e[0]) < .16; })) notes.push({ n: i, t: e[0], d: Math.min(e[2], .3), z: .72 });
		}
	}
	/* когда музыки нет, клавиатура тихо играет сама: только свет, без звука */
	var CH = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 55, 60, 64, 67], [43, 50, 55, 59, 62], [45, 52, 57, 60, 64], [38, 45, 50, 53, 57], [40, 47, 52, 56, 59]], SC = [69, 71, 72, 74, 76, 77, 79, 81, 83, 84], mel = 4;
	function dream() {
		while (made * 3.2 < clock + LEAD) {
			var c = CH[made % CH.length], t0 = made * 3.2 + LEAD, lo = P.small ? 12 : 0, i; made++;
			[0, 1, 2, 3, 4, 3, 2, 1].forEach(function (x, j) { var n = c[x] + (c[x] < 48 ? lo : 0); if (keys[n]) notes.push({ n: n, t: t0 + j * .4, d: j ? .38 : .9 }); if (n + 12 < 97 && keys[n + 12] && Math.random() < .55) notes.push({ n: n + 12, t: t0 + j * .4 + .2, d: .3 }); });
			for (i = 0; i < 8; i++) if (Math.random() < .62) { mel = Math.max(0, Math.min(9, mel + [-2, -1, 1, 2][Math.floor(rnd(0, 4))])); notes.push({ n: SC[mel] - lo, t: t0 + i * .4, d: rnd(.4, 1.1) }); }
		}
	}
	/* над текстом ноты почти прозрачные, чтобы заголовок читался */
	function block(c, k, y0, y1, up, z) { Z = z || 1;
		if (k.c < P.tx && y0 < P.ty) {
			c.save(); c.beginPath(); c.rect(0, 0, P.w, P.ty); c.clip(); P.a = P.small ? .12 : .3; body(c, k, y0, y1, up); c.restore();
			c.save(); c.beginPath(); c.rect(0, P.ty, P.w, P.h); c.clip(); P.a = 1; body(c, k, y0, y1, up); c.restore();
		} else { P.a = 1; body(c, k, y0, y1, up); }
	}
	/* магическая комета: впереди золотая звезда, за ней прямой веер лучей, он расширяется и растворяется; 12 кадров, лучи текут назад */
	var FN = 12, FW = 128, FH = 440, HY = 400, seed = [];
	for (var zi = 0; zi < 4096; zi++) seed.push(Math.random());
	function nz(x, y, per) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, q = function (a, b) { return seed[((a + 40) * 53 + ((b % per) + per) % per * 131) & 4095]; }; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }
	function flame(n) {
		var s = D.createElement('canvas'), x, im, d, px, py, o = 0, t = n / FN * 6; s.width = FW; s.height = FH; x = s.getContext('2d'); im = x.createImageData(FW, FH); d = im.data;
		for (py = 0; py < FH; py++) for (px = 0; px < FW; px++, o += 4) {
			var u = Math.abs((px + .5) / FW * 2 - 1), su = (px + .5) / FW * 2 - 1, v = (HY - py) / HY; if (v < -.02) continue; v = Math.max(0, v);
			var w = .13 + .62 * Math.pow(v, .8), q = su / w, r = Math.exp(-q * q * 2.1), f = Math.pow(1 - v, 1.45), core = Math.exp(-q * q * 17) * Math.pow(1 - v, 2.3);
			var ray = Math.pow(nz(q * 4.6 + 12, v * 1.5 + 3, 99) * .6 + nz(q * 11 + 30, v * 2.2 + 9, 99) * .4, 1.6) * 2.1, flow = .72 + .56 * nz(q * 3 + 5, v * 7 - t, 6), h = r * f * ray * flow * .95 + core * .95;
			h *= Math.min(1, (HY * 1.02 - py) / 8); if (h < .004) continue; h = Math.min(1.1, h);
			var R = Math.min(1, h * 1.9), G = Math.min(1, h * 1.22 + h * h * .2), B = Math.min(1, h * .3 + h * h * h * .62), A = Math.max(R, G, B);
			d[o] = 255 * R / A; d[o + 1] = 255 * G / A; d[o + 2] = 255 * B / A; d[o + 3] = 255 * A;
		}
		x.putImageData(im, 0, 0); return s;
	}
	var fire = [], Z = 1;
	function body(c, k, y0, y1, up) {
		if (y1 < 0 || y1 - y0 < 1 || !fire.length) return;
		var w = Math.max(10, k.b ? P.u * .62 : P.u * .78) * Z, L = Math.max(y1 - y0, w * 3) * 1.25 + w * 9, hy = up ? y0 : y1, f = .92 + .08 * Math.sin(T * 13 + k.n * 2.1), r = w * 1.7, m = fire[Math.floor(T * 18 + k.n * 5) % fire.length];
		c.save(); c.globalCompositeOperation = 'lighter'; glow(k.c, hy, w * 6 * f, w * 6 * f, 36, .5 * P.a);
		c.globalAlpha = P.a; c.translate(k.c, hy); if (up) c.scale(1, -1); if (k.n % 2) c.scale(-1, 1); c.drawImage(m, -r, -L * HY / FH, r * 2, L); c.restore();
		c.save(); c.globalCompositeOperation = 'lighter'; glow(k.c, hy, w * 2.1, w * 2.1, 48, P.a); glow(k.c, hy, w * 1.1, w * 1.1, 48, P.a); glow(k.c, hy, w * 4.4 * f, w * .34, 48, .8 * P.a); glow(k.c, hy, w * .34, w * 3.4 * f, 48, .7 * P.a); c.restore(); c.globalAlpha = 1;
	}
	function frame(dt) {
		if (!P) return; if (fire.length < FN) fire.push(flame(fire.length)); var R = P.c.getBoundingClientRect(); P.L = R.left; P.T = R.top; if ((R.bottom < 0 || R.top > H) && !calm) return;
		var c = P.g, y = P.y, i, k, n, live = MM.audio && !MM.audio.paused, S = live ? score() : false, on = live && (S || (S === null ? 1 : MM.ahead)); T += dt; if (!on) clock += dt; mine -= dt; amp *= 1 - 1.6 * dt;
		if (!!on !== wasOn || MM.jump) { wasOn = !!on; MM.jump = 0; notes.forEach(function (o) { if (o.on && keys[o.n] && !voices[o.n]) keys[o.n].on = 0; }); notes = []; beats = []; ear = heard = null; lastN = offT = 0; beat = { p: 0, t: -1 }; clock = made = 0; sAt = -1; ck = []; aT = on ? MM.audio.currentTime : 0; gT = MM.ghost ? MM.ghost.currentTime : 0; }
		if (on) { aT = S ? steady(MM.audio) : sync(MM.audio, aT, dt); if (MM.quickNow && S === false) { if (!heard) heard = Attack(); if (!MM.audio.seeking) { if (!hq) hq = new Float32Array(MM.quickNow.frequencyBinCount); MM.quickNow.getFloatFrequencyData(hq); if (isFinite(hq[9])) heard.feed(hq, MM.quickNow.context.sampleRate / MM.quickNow.fftSize, aT); } } if (S) { clock = aT - late() + .016; if (!MM.audio.seeking) read(); } else clock = aT - off - late() + .045; }
		while (beats.length && clock >= beats[0]) { beats.shift(); amp = 1; hit(1); }
		if (!calm) { if (on) { if (S === false) hear(dt); } else if (mine <= 0) dream(); else made = Math.max(made, Math.ceil(clock / 3.2)); }
		for (i = notes.length; i--;) { n = notes[i]; k = keys[n.n]; if (!n.on && clock >= n.t) { n.on = 1; k.v *= .45; light(n.n, n.hit ? 1.5 : S ? (n.z ? .25 : .5) : .8); if (n.hit) { amp = 1; hit(1); } } if (n.d && clock >= n.t + n.d) { notes.splice(i, 1); if (!voices[n.n] && !notes.some(function (o) { return o.on && o.n === n.n; })) k.on = 0; if (!S || n.d > .45) puff(k); } }
		for (i in keys) { k = keys[i]; if (!calm) { k.v += (k.on - k.v) * Math.min(1, dt * (k.on ? 30 : 6)); if (k.v < .003) k.v = 0; if (k.on) for (n = 0; n < (S ? 2 : 6); n++) spark(k.c + rnd(-5, 5), y - 2, hue(k), rnd(-30, 30), rnd(-200, -60), rnd(1.4, 3.4)); } }
		c.setTransform(P.k, 0, 0, P.k, 0, 0); c.clearRect(0, 0, P.w, P.h);
		if (!P.fall) { P.fall = 1; P.dark = c.createLinearGradient(0, y - 70, 0, y); P.dark.addColorStop(0, 'rgba(1,3,14,0)'); P.dark.addColorStop(1, 'rgba(1,3,16,.72)'); P.line = c.createLinearGradient(0, y - 16, 0, y + 12); P.line.addColorStop(0, 'rgba(60,110,255,0)'); P.line.addColorStop(.5, 'rgba(110,170,255,.75)'); P.line.addColorStop(1, 'rgba(60,110,255,0)'); }
		c.fillStyle = P.dark; c.fillRect(0, y - 70, P.w, 70);
		c.strokeStyle = 'rgba(150,175,230,.14)'; c.lineWidth = 1; for (i in keys) if (i % 12 === 0) { c.beginPath(); c.moveTo(keys[i].x, y - 60); c.lineTo(keys[i].x, y); c.stroke(); }
		c.drawImage(base, 0, y, P.w, P.kh + 14); c.globalCompositeOperation = 'lighter';
		for (i in keys) { k = keys[i]; if (k.v < .02) continue; var h = hue(k), q = c.createLinearGradient(0, y, 0, y + k.h); q.addColorStop(0, 'rgba(255,255,255,' + k.v + ')'); q.addColorStop(.3, hsl(h, 100, 72, k.v * .95)); q.addColorStop(1, hsl(h - 8, 100, 48, k.v * .55)); c.fillStyle = q; c.fillRect(k.x + 1, y, k.w - 2, k.h); glow(k.c, y + P.kh * .2, P.u * (P.small ? 6 : 15), P.kh * 1.9, h, k.v * (S ? .3 : .55)); glow(k.c, y, P.u * 4, P.u * 4, h, k.v); }
		for (i = 0; i < 44; i++) { var s = .5 + .5 * Math.sin(T * (.5 + i % 5 * .13) + i * 2.4); glow(((i / 44 + T * .006 * (i % 3 - 1) + 2) % 1) * P.w, y - 4 - s * 8, P.w / 9, 34 + s * (58 + amp * 50), 222, .2 + s * .16); }
		c.fillStyle = P.line; c.fillRect(0, y - 16, P.w, 28); c.fillStyle = '#F2F8FF'; c.fillRect(0, y - 1.5, P.w, 3); c.globalCompositeOperation = 'source-over';
		var sp = y / LEAD; notes.forEach(function (o) { var y1 = y - (o.t - clock) * sp; block(c, keys[o.n], o.d ? y1 - o.d * sp * .94 : -10, Math.min(y1, y), 0, o.z); if (!calm && y1 > 0 && y1 < y && Math.random() < dt * (S ? 18 : 34)) (function (z) { spark(keys[o.n].c + rnd(-1, 1) * (4 + z * .13), y1 - z, rnd(36, 50), rnd(-14, 14), rnd(-40, 30), rnd(.5, 1.5)); })(rnd(10, 170)); });
		for (i = rise.length; i--;) { n = rise[i]; k = keys[n.n]; if (!k) { rise.splice(i, 1); continue; } if (voices[n.n] && n.live) n.h += dt * 190; else { n.live = 0; n.o += dt * 250; } if (n.o > y) { rise.splice(i, 1); continue; } block(c, k, y - n.o - n.h, y - n.o, 1); if (!calm && Math.random() < dt * 20) spark(k.c + rnd(-4, 4), y - n.o - n.h, hue(k), rnd(-24, 24), rnd(20, 90), rnd(.5, 1.3)); }
		c.globalCompositeOperation = 'lighter';
		for (i in keys) { k = keys[i]; if (k.v < .02) continue; glow(k.c, y, S ? 120 : 190, 10, 46, k.v * (S ? .6 : 1)); glow(k.c, y, 10, 150, 46, k.v * .9); glow(k.c, y, 54, 54, 46, k.v); }
		for (i = dust.length; i--;) {
			var d = dust[i]; d.t += dt; var f = d.t / d.l; if (f >= 1) { dust[i] = dust[dust.length - 1]; dust.pop(); continue; }
			d.vx += (Math.sin(d.y * .021 + T * 1.7) * 125 + Math.sin(d.y * .055 - T * 2.3 + d.s * .25) * 80) * dt; d.vx *= 1 - 1.4 * dt; d.vy *= 1 - .5 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
			c.fillStyle = hsl(d.h, 100, 82, (1 - f) * (.55 + .45 * Math.sin(d.s + T * 14))); c.fillRect(d.x, d.y, d.z, d.z);
		}
		c.globalCompositeOperation = 'source-over';
	}
	function code(e) {
		if (!P || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return null;
		var i = TYPE.indexOf(e.code), r = $('.keyspace').getBoundingClientRect(); return i < 0 || r.bottom < 0 || r.top > H ? null : 60 + i;
	}
	addEventListener('keydown', function (e) { var n = code(e); if (n && !e.repeat) down(n); });
	addEventListener('keyup', function (e) { var i = TYPE.indexOf(e.code); if (i >= 0) up(60 + i); });
	addEventListener('blur', function () { Object.keys(voices).forEach(up); });

	/* ---------- солнце: кипящая поверхность, корона, протуберанцы ---------- */
	var SUN = null, SN = 170;
	function sunInit() {
		var w = 256, h = 128, o = [5, 10, 20, 40, 64].map(function (f, q) { var t = [], y = Math.ceil(f / 2) + 2; for (var i = 0; i < f * 2 * y; i++) t.push(Math.random()); return { f: f * 2, t: t, y: y, a: Math.pow(.62, q) }; }), n = new Float32Array(w * h), x, y, m = 0;
		for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var v = 0; o.forEach(function (l) { var fx = x / w * l.f, fy = y / h * (l.y - 1.01), ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, q = fy - iy; u = u * u * (3 - 2 * u); q = q * q * (3 - 2 * q); var A = l.t[iy * l.f + ix % l.f], B = l.t[iy * l.f + (ix + 1) % l.f], C = l.t[(iy + 1) * l.f + ix % l.f], E = l.t[(iy + 1) * l.f + (ix + 1) % l.f]; v += Math.abs((A + (B - A) * u) * (1 - q) + (C + (E - C) * u) * q - .5) * 2 * l.a; }); n[y * w + x] = v; if (v > m) m = v; }
		for (x = 0; x < n.length; x++) n[x] /= m;
		var c = D.createElement('canvas'); c.width = c.height = SN; var g2 = c.getContext('2d'), px2 = [];
		for (y = 0; y < SN; y++) for (x = 0; x < SN; x++) { var X = (x + .5) / SN * 2 - 1, Y = (y + .5) / SN * 2 - 1, d = X * X + Y * Y; if (d > 1) continue; var Z = Math.sqrt(1 - d); px2.push((y * SN + x) * 4, Math.floor((Math.atan2(X, Z) / 6.2832 + 1) * w), Math.min(h - 1, Math.floor((Math.asin(Y) / 3.1416 + .5) * h)), .38 + .62 * Math.pow(Z, .55), Math.min(1, (1 - Math.sqrt(d)) * SN / 2.4) * 255); }
		var pal = []; for (x = 0; x < 256; x++) { v = x / 255; pal.push(Math.min(255, 150 + v * 420), Math.min(255, 20 + Math.pow(v, 1.15) * 330), Math.min(255, Math.pow(v, 2.6) * 330)); }
		SUN = { n: n, w: w, c: c, g: g2, d: g2.createImageData(SN, SN), p: px2, pal: pal, f: [] };
		for (x = 0; x < 7; x++) SUN.f.push([Math.random() * 6.283, .1 + Math.random() * .16, Math.random() * 6]);
	}
	function sunDraw(el, now) {
		if (MM.sun && MM.sun(el, now / 1000, energy)) return;
		if (!SUN) sunInit(); var S = SUN, o = S.d.data, t = now / 1000, s1 = Math.floor(t * 5), s2 = Math.floor(t * 9), i, e, p = S.p;
		for (i = 0; i < p.length; i += 5) { var a = S.n[p[i + 2] * S.w + (p[i + 1] + s1) % S.w], rw = (p[i + 2] * 2 + 40) % 256, b = S.n[(rw > 127 ? 255 - rw : rw) * S.w + (p[i + 1] * 2 + 600 - s2 % 256) % S.w], v = Math.max(0, Math.min(1, (1.12 - (a * .95 + b * .45)) * p[i + 3] + energy * .3)), k = Math.floor(v * 255) * 3; e = p[i]; o[e] = S.pal[k]; o[e + 1] = S.pal[k + 1]; o[e + 2] = S.pal[k + 2]; o[e + 3] = p[i + 4]; }
		S.g.putImageData(S.d, 0, 0);
		var c = el.getContext('2d'), w = el.width, m = w / 2, r = w * .205; c.clearRect(0, 0, w, w); c.globalCompositeOperation = 'lighter';
		var q = c.createRadialGradient(m, m, r * .8, m, m, m * (.92 + energy * .08)); q.addColorStop(0, 'rgba(255,200,100,.95)'); q.addColorStop(.14, 'rgba(255,140,40,.55)'); q.addColorStop(.42, 'rgba(255,90,20,.2)'); q.addColorStop(1, 'rgba(255,60,10,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w);
		for (i = 0; i < 74; i++) { var an = i / 74 * 6.2832 + Math.sin(t * .13 + i) * .05, L = r * (1.22 + .62 * Math.pow(Math.abs(Math.sin(i * 2.7 + t * .5) * Math.sin(i * 1.13 - t * .31)), 1.4) + energy * .6), wd = .035 + .03 * Math.sin(i * 5.1); var x1 = m + Math.cos(an) * L, y1 = m + Math.sin(an) * L, z = c.createLinearGradient(m + Math.cos(an) * r, m + Math.sin(an) * r, x1, y1); z.addColorStop(0, 'rgba(255,190,90,.42)'); z.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = z; c.beginPath(); c.moveTo(m + Math.cos(an - wd) * r * .97, m + Math.sin(an - wd) * r * .97); c.lineTo(x1, y1); c.lineTo(m + Math.cos(an + wd) * r * .97, m + Math.sin(an + wd) * r * .97); c.fill(); }
		c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; c.drawImage(S.c, m - r, m - r, r * 2, r * 2); c.globalCompositeOperation = 'lighter';
		S.f.forEach(function (f) { var a0 = f[0] + t * .03, h0 = 1.12 + .2 * Math.abs(Math.sin(t * .33 + f[2])), A = Math.abs(Math.sin(t * .24 + f[2])); [[5, .22], [1.7, .85]].forEach(function (k) { c.beginPath(); c.moveTo(m + Math.cos(a0 - f[1]) * r * .985, m + Math.sin(a0 - f[1]) * r * .985); c.bezierCurveTo(m + Math.cos(a0 - f[1] * 1.25) * r * h0 * 1.12, m + Math.sin(a0 - f[1] * 1.25) * r * h0 * 1.12, m + Math.cos(a0 + f[1] * 1.25) * r * h0 * 1.12, m + Math.sin(a0 + f[1] * 1.25) * r * h0 * 1.12, m + Math.cos(a0 + f[1]) * r * .985, m + Math.sin(a0 + f[1]) * r * .985); c.strokeStyle = 'rgba(255,' + (k[0] > 2 ? 90 : 170) + ',60,' + k[1] * A + ')'; c.lineWidth = k[0] * w / 520; c.stroke(); }); });
		q = c.createRadialGradient(m, m, r * .82, m, m, r * 1.12); q.addColorStop(0, 'rgba(255,170,60,0)'); q.addColorStop(.55, 'rgba(255,190,90,.5)'); q.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over';
	}

	/* ---------- орбита альбомов ---------- */
	var orb = null;
	function orbit() {
		orb = null; var box = $('.orbit'); if (!box || calm) return;
		var cards = $$('.card', box); if (cards.length < 3) return;
		box.classList.add('spin'); var sun = D.createElement('canvas'); sun.className = 'sunc'; sun.width = sun.height = 900; box.appendChild(sun); orb = { sun: sun, box: box, c: cards, a: 0, v: 0, goal: null, hold: false, drag: null };
		var moved = 0;
		box.onpointerdown = function (e) { if (e.target.closest('button')) return; orb.drag = e.clientX; moved = 0; orb.goal = null; };
		box.onpointermove = function (e) { if (!orb || orb.drag === null) return; var d = e.clientX - orb.drag; orb.drag = e.clientX; moved += Math.abs(d); orb.a += d * .0042; orb.v = d * .1; };
		box.onpointerup = box.onpointercancel = box.onpointerleave = function () { if (orb) orb.drag = null; };
		box.ondragstart = function () { return false; };
		box.addEventListener('click', function (e) { if (moved > 8 && e.target.closest('a')) { e.preventDefault(); e.stopPropagation(); } }, true);
		box.onmouseover = function (e) { if (orb) orb.hold = !!e.target.closest('.card'); }; box.onmouseleave = function () { if (orb) orb.hold = false; };
		box.onfocusin = null;
		box.addEventListener('focusin', function (e) { var i = cards.indexOf(e.target.closest('.card')); if (i >= 0 && e.target.matches(':focus-visible')) turn(-i * Math.PI * 2 / cards.length); });
		$$('[data-turn]', box).forEach(function (b) { b.onclick = function () { var st = Math.PI * 2 / cards.length; turn((Math.round(orb.a / st) + +b.dataset.turn) * st); }; });
	}
	function turn(a) { var p = Math.PI * 2; orb.goal = a + Math.round((orb.a - a) / p) * p; }
	function spin(dt) {
		if (!orb) return; var n = orb.c.length, w = orb.box.clientWidth, rx = Math.min(w * .4, 500), ry = Math.min(130, w * .24), vis = orb.box.getBoundingClientRect(); if (vis.bottom < 0 || vis.top > H) return; sunDraw(orb.sun, performance.now());
		if (orb.goal !== null) { orb.a += (orb.goal - orb.a) * Math.min(1, dt * 5); }
		else if (orb.drag === null) { orb.v *= .95; orb.a += ((orb.hold ? 0 : .13 + energy * .5) + orb.v) * dt; }
		for (var i = 0; i < n; i++) {
			var t = orb.a + i * Math.PI * 2 / n, z = Math.cos(t), s = .46 + (z + 1) * .27, c = orb.c[i];
			c.style.transform = 'translate(-50%,-50%) translate(' + (Math.sin(t) * rx).toFixed(1) + 'px,' + (z * ry).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
			c.style.zIndex = z > 0 ? 70 + Math.round(z * 40) : 50 + Math.round(z * 40); c.style.opacity = (.45 + (z + 1) * .275).toFixed(2);
		}
		orb.box.style.setProperty('--e', energy.toFixed(3));
	}

	/* ---------- появление блоков ---------- */
	var io = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
	function reveal() { if (io) $$('.sec h2,.split>*,.grid>.card,.vids>.yt,.album>*,.entry>details,.gb-entry').forEach(function (e, i) { if (e.getBoundingClientRect().top < H) return; e.classList.add('wait'); e.style.transitionDelay = i % 4 * 70 + 'ms'; io.observe(e); }); }

	function page() { if (!P) piano(); orbit(); reveal(); nebula(); }
	function loop(now) {
		var dt = Math.min(.05, rdt = (now - last) / 1000 || 0); last = now;
		px += (tx - px) * .05; py += (ty - py) * .05;
		listen(now); draw(dt, now); nebula(); spin(dt); frame(dt); requestAnimationFrame(loop);
	}
	addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
	var rt, rw = innerWidth; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (touch && rw === innerWidth) return; rw = innerWidth; size(); piano(); }, 150); });
	var snd = $('.sounds'); if (snd) { var dk = $('#deck'), tg = function (v) { dk.classList.toggle('open', v); snd.setAttribute('aria-expanded', dk.classList.contains('open')); }; snd.onclick = function () { tg(); }; D.addEventListener('keydown', function (e) { if (e.key === 'Escape') tg(false); }); D.addEventListener('pointerdown', function (e) { if (!e.target.closest('.dock')) tg(false); }); if (window.ResizeObserver) new ResizeObserver(deckH).observe(dk); }
	D.addEventListener('mm:page', page);
	size(); page();
	if (calm) addEventListener('scroll', nebula, { passive: true }); else requestAnimationFrame(loop);
})();
