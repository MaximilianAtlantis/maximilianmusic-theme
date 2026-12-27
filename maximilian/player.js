(function () {
	'use strict';
	var MM = window.MM || {}, KEY = 'mm-player', $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
	var bar = $('#bar'), audio = new Audio(), q = [], cur = -1, seeking = false;
	var PLAY = 'M3 1l12 7-12 7z', PAUSE = 'M2 1h4v14H2zM10 1h4v14h-4z';
	var seek = $('.seek', bar), vol = $('.vol', bar), clock = $('time', bar), pp = $('.pp', bar), img = $('img', bar), nowT = $('.now b', bar), nowA = $('.now a', bar);
	audio.preload = 'metadata';
	function fmt(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
	function abs(u) { return new URL(u, location.href).href; }
	function src(b) { var l = b.closest('.tracks'); return abs(l.dataset.mode === 'demo' && b.dataset.demo ? b.dataset.demo : b.dataset.src); }
	function store(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
	function save() { if (cur >= 0) store(KEY, { q: q, cur: cur, t: audio.currentTime, on: !audio.paused, v: MM.keepV === undefined ? audio.volume : MM.keepV }); }
	function paint() {
		var t = q[cur], on = !audio.paused;
		bar.hidden = !t; document.body.classList.toggle('has-bar', !!t);
		$$('.track').forEach(function (b) {
			var me = !!t && src(b) === t.src;
			b.classList.toggle('on', me);
			$('path', b).setAttribute('d', me && on ? PAUSE : PLAY);
			b.setAttribute('aria-label', (me && on ? MM.pause : MM.play) + ': ' + $('span', b).textContent);
		});
		$('path', pp).setAttribute('d', on ? PAUSE : PLAY);
		pp.setAttribute('aria-label', on ? MM.pause : MM.play);
		if (!t) return;
		nowT.textContent = t.title; nowA.textContent = t.album;
		if (t.url) nowA.href = t.url; else nowA.removeAttribute('href');
		setTimeout(draw, 0); img.hidden = !t.cover; if (t.cover && img.src !== t.cover) img.src = t.cover;
	}
	function tick() {
		var d = audio.duration;
		clock.textContent = fmt(audio.currentTime) + (isFinite(d) ? ' / ' + fmt(d) : '');
		if (audio.paused || still) draw(); if (!seeking) seek.value = isFinite(d) && d ? Math.round(audio.currentTime / d * 1000) : 0;
	}
	/* ---------- волна: золотое сыграно, голубое впереди ---------- */
	var W = {}, HOT = null, still = matchMedia('(prefers-reduced-motion:reduce)').matches, big = $('.wave', bar), at = $('.at', bar), need = [], busy = false;
	function wkey(u) { return u; }
	function wave(u, cb) {
		var c = W[wkey(u)]; if (c && c.w) return c.w; if (c) return null; W[wkey(u)] = {};
		var set = function (d) { var w = d && d.w; if (!w || w.length < 20) return; W[wkey(u)] = { w: w }; draw(); if (!d.ok && MM.waveNonce) { need.push(u); exact(); } };
		if (window.MM_WAVES) { set({ ok: 1, w: window.MM_WAVES(u) }); return null; }
		var x = new URL(u), t = x.searchParams.get('mm'); if (!t) return null;
		fetch(x.origin + '/?mmw=' + encodeURIComponent(t), { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(set).catch(function () {}); return null;
	}
	function exact() { /* точный расчёт в браузере администратора, по одному треку */
		if (busy || !need.length || !window.OfflineAudioContext) return; busy = true; var u = need.shift(), t = new URL(u).searchParams.get('mm');
		fetch(u + '&full=1', { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new OfflineAudioContext(1, 1, 11025).decodeAudioData(b); }).then(function (a) {
			var n = 300, ch = [], r = [], i, k, c, s; for (c = 0; c < a.numberOfChannels; c++) ch.push(a.getChannelData(c)); var L = ch[0].length;
			for (i = 0; i < n; i++) { var p = Math.floor(i * L / n), q = Math.floor((i + 1) * L / n), pk = 0; s = 0; for (k = p; k < q; k++) for (c = 0; c < ch.length; c++) { var v = Math.abs(ch[c][k]); s += v * v; if (v > pk) pk = v; } r.push(Math.sqrt(s / ((q - p) * ch.length || 1)) * .75 + pk * .25); }
			var top = r.slice().sort(function (x, y) { return x - y; })[Math.floor(n * .985)] || 1; r = r.map(function (x) { return Math.round(100 * Math.pow(Math.min(1, x / top), 1.15)); }); W[wkey(u)] = { w: r }; draw();
			var f = new FormData(); f.append('wave', r.join(',')); f.append('n', MM.waveNonce); return fetch(location.origin + '/?mmw=' + encodeURIComponent(t), { method: 'POST', body: f, credentials: 'same-origin' });
		}).catch(function () {}).then(function () { busy = false; setTimeout(exact, 300); });
	}
	function bars(cv, w, f, live, hov) {
		var r = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth, h = cv.clientHeight; if (!cw || !h) return; if (cv.width !== Math.round(cw * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(cw * r); cv.height = Math.round(h * r); }
		var g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, cw, h); if (!w) { g.fillStyle = 'rgba(150,190,255,.35)'; g.fillRect(0, h * .62 - .5, cw, 1); return; }
		var st = h > 40 ? 4 : 3, bw = st - (h > 40 ? 1.4 : 1), n = Math.floor(cw / st), mid = h * .66, up = mid - 2, dn = h - mid - 1, i, k, e = live ? (MM.energy || 0) : 0, now = performance.now() / 1000;
		var G = g.createLinearGradient(0, 0, 0, mid); G.addColorStop(0, '#FFF6CC'); G.addColorStop(.45, '#FFCB55'); G.addColorStop(1, '#D98A1E'); var B = g.createLinearGradient(0, 0, 0, mid); B.addColorStop(0, '#CDE6FF'); B.addColorStop(1, '#5E8FE8');
		for (i = 0; i < n; i++) {
			var a = Math.floor(i * w.length / n), z = Math.max(a + 1, Math.ceil((i + 1) * w.length / n)), m = 0; for (k = a; k < z && k < w.length; k++) m = Math.max(m, w[k]); m /= 100;
			var x = (i + .5) / n, near = live && !still ? Math.exp(-Math.pow((x - f) * cw / 26, 2)) : 0, H = Math.max(2, up * Math.min(1, m * (1 + near * (.12 + e * .5 + .08 * Math.sin(now * 9 + i))))), on = x <= f;
			g.globalAlpha = 1; g.fillStyle = on ? G : hov >= 0 && x <= hov ? '#FFE7AE' : B; g.fillRect(i * st, mid - H, bw, H); g.globalAlpha = on ? .42 : .26; g.fillRect(i * st, mid + 1.5, bw, H / up * dn);
		}
		g.globalAlpha = 1; if (live && f > 0) { var X = f * cw, q = g.createRadialGradient(X, mid, 0, X, mid, h * .55); q.addColorStop(0, 'rgba(255,240,190,.85)'); q.addColorStop(.3, 'rgba(255,200,90,.32)'); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.fillRect(X - h * .55, 0, h * 1.1, h); g.fillStyle = '#FFF8DC'; g.fillRect(X - .75, 1, 1.5, h - 2); }
	}
	function pos() { return isFinite(audio.duration) && audio.duration ? audio.currentTime / audio.duration : 0; }
	var seen = window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { x.target._see = x.isIntersecting; }); draw(); }, { rootMargin: '150px' }) : null;
	function draw() {
		var t = q[cur], f = seeking ? seek.value / 1000 : pos(); if (t && !bar.hidden) bars(big, wave(t.src), f, true, HOT && HOT.cv === big ? HOT.f : -1);
		$$('.track').forEach(function (b) { var cv = $('.wv', b); if (!cv) return; if (seen && !cv._ob) { cv._ob = 1; seen.observe(cv); } if ((seen && !cv._see) || !cv.clientWidth) return; var u = src(b), me = !!t && u === t.src; bars(cv, wave(u), me ? f : 0, me, HOT && HOT.cv === cv ? HOT.f : -1); });
	}
	var last = 0;
	(function live(n) { requestAnimationFrame(live); if (audio.paused || document.hidden || still || n - last < 33) return; last = n; var t = q[cur]; if (!t) return; var f = seeking ? seek.value / 1000 : pos(), w = wave(t.src); bars(big, w, f, true, HOT && HOT.cv === big ? HOT.f : -1); var c = $('.track.on .wv'); if (c && c._see !== false && c.clientWidth) bars(c, w, f, true, HOT && HOT.cv === c ? HOT.f : -1); })(0);
	window.addEventListener('resize', draw);
	document.addEventListener('pointermove', function (e) {
		var cv = e.target.closest && (e.target.closest('.seek') ? big : e.target.closest('.wv')), was = HOT; if (!cv || e.pointerType === 'touch') HOT = null; else { var r = cv.getBoundingClientRect(); HOT = { cv: cv, f: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) }; }
		if (HOT && HOT.cv === big && isFinite(audio.duration)) { at.textContent = fmt(HOT.f * audio.duration); at.style.left = HOT.f * 100 + '%'; at.classList.add('on'); } else at.classList.remove('on'); if (HOT || was) draw();
	});
	/* видео с YouTube и Rutube открываются сразу на весь экран; выход: Esc, «Назад» телефона или крестик */
	/* площадка: Рутюб, YouTube или ВК Видео; выбор запоминается, по-русски сначала Рутюб */
	var PL = { rutube: 'rt', youtube: 'yt', vk: 'vk' }, KP = 'mm-place', PK = '';
	function keep(k) { PK = k; try { localStorage.setItem(KP, k); } catch (e) {} }
	function has(b, k) { return !!b.dataset[k === 'yt' ? 'id' : k]; }
	function place() { var v; try { v = localStorage.getItem(KP); } catch (e) {} v = v || PK; return v === 'rt' || v === 'yt' || v === 'vk' ? v : document.documentElement.lang === 'en' ? 'yt' : 'rt'; }
	function placeOf(b) { var k = place(); return has(b, k) ? k : ['rt', 'vk', 'mp4', 'yt'].filter(function (x) { return has(b, x); })[0]; }
	function films(k) {
		var g = $('.places'); if (k) keep(k); if (!g) return; k = place(); $$('[data-place]', g).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.place === k); });
		$$('.films').forEach(function (s) { var n = 0; $$('.film', s).forEach(function (f) { var y = $('.yt', f), ok = has(y, k) || has(y, 'mp4'); f.hidden = !ok; if (ok) n++; }); s.hidden = !n; });
	}
	function byHash() { films(PL[location.hash.slice(1)]); }
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-place],[data-go]'); if (!b) return; var k = b.dataset.place || b.dataset.go; if (b.dataset.go && !$('.places')) return keep(k);
		e.preventDefault(); films(k); for (var h in PL) if (PL[h] === k) history.replaceState(history.state, '', '#' + h); if (b.dataset.go) { b.blur(); $('#mnav').classList.remove('open'); $('.burger').setAttribute('aria-expanded', false); scrollTo({ top: 0, behavior: 'smooth' }); }
	}, true);
	byHash(); document.addEventListener('mm:page', byHash);
	var cin = null;
	function shut() { if (!cin) return; var c = cin; cin = null; if (c.f._m) removeEventListener('message', c.f._m); if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); c.o.remove(); document.documentElement.classList.remove('film'); if (c.b.isConnected) c.b.focus(); }
	function cinema(b) {
		if (cin) return; audio.pause(); var pl = placeOf(b), o = document.createElement('div'), f = document.createElement(pl === 'mp4' ? 'video' : 'iframe'), x = document.createElement('button'), en = document.documentElement.lang === 'en', rt = b.dataset.rt, vk = (b.dataset.vk || '').split('_');
		o.className = 'cinema'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', b.getAttribute('aria-label') || ''); x.type = 'button'; x.className = 'shut'; x.setAttribute('aria-label', en ? 'Close video' : 'Закрыть видео'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#FFE7A0" stroke-width="2.600" stroke-linecap="round"/></svg>'; x.onclick = shut;
		if (pl === 'mp4') { f.controls = f.autoplay = f.playsInline = true; }
		f.src = pl === 'mp4' ? b.dataset.mp4 : pl === 'rt' ? 'https://rutube.ru/play/embed/' + rt + '/?autoplay=1' : pl === 'vk' ? 'https://vkvideo.ru/video_ext.php?oid=' + vk[0] + '&id=' + vk[1] + '&hd=2&autoplay=1' : 'https://www.youtube.com/embed/' + b.dataset.id + '?autoplay=1&rel=0&playsinline=1'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write; screen-wake-lock'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || '';
		if (pl === 'rt') { /* Рутюб: «играть» просим, когда плеер готов, и повторяем, пока не заиграет */
			var tr = 0, ok = false, ask = function () { if (!ok && tr++ < 8 && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ type: 'player:play', data: {} }), 'https://rutube.ru'); };
			f._m = function (e) { if (e.source !== f.contentWindow) return; var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; } if (!d) return; if (d.type === 'player:changeState' && d.data && (d.data.isPlaying || d.data.state === 'playing')) ok = true; else if (d.type === 'player:canPlay') { ask(); setTimeout(ask, 700); setTimeout(ask, 2000); } };
			addEventListener('message', f._m); f.onload = function () { setTimeout(ask, 600); };
		}
		o.appendChild(f); o.appendChild(x); document.body.appendChild(o); document.documentElement.classList.add('film'); cin = { o: o, b: b, f: f }; x.focus();
		var go = o.requestFullscreen || o.webkitRequestFullscreen; if (go) { try { var r = go.call(o, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () { }); } catch (e) { } }
	}
	['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { if (cin && !(document.fullscreenElement || document.webkitFullscreenElement)) shut(); }); });
	document.addEventListener('keydown', function (e) { if (cin && e.key === 'Escape') shut(); });
	document.addEventListener('play', function (e) { var v = e.target; if (v.tagName !== 'VIDEO' || !v.closest('#main')) return; audio.pause(); if (v.currentTime > 1 || document.fullscreenElement) return; try { if (v.requestFullscreen) { var r = v.requestFullscreen(); if (r && r.catch) r.catch(function () { }); } else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); } catch (x) { } }, true);
	/* вставленные плееры Rutube превращаем в такие же картинки с кнопкой */
	function rutubes() {
		$$('#main iframe[src*="rutube.ru/play/embed/"]').forEach(function (f) {
			var m = f.src.match(/embed\/(\w+)/), b = document.createElement('button'), i = document.createElement('img'); if (!m) return; b.type = 'button'; b.className = 'yt'; b.dataset.rt = m[1]; b.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Watch video' : 'Смотреть видео');
			i.loading = 'lazy'; i.alt = ''; i.src = 'https://rutube.ru/api/video/' + m[1] + '/thumbnail/?redirect=1'; b.appendChild(i); if (f.style.position === 'absolute') b.style.cssText = 'position:absolute;inset:0;height:100%'; f.replaceWith(b);
		});
	}
	rutubes(); document.addEventListener('mm:page', rutubes);
	/* длинные названия: уменьшаем ровно настолько, чтобы поместились в строку, короткие не трогаем */
	function fit() {
		document.querySelectorAll('.track span').forEach(function (s) {
			s.style.fontSize = ''; s.classList.remove('two'); var f = parseFloat(getComputedStyle(s).fontSize), m = Math.max(15, f * .62);
			while (s.scrollWidth > s.clientWidth + 1 && f > m) s.style.fontSize = (f -= .5) + 'px';
			if (s.scrollWidth > s.clientWidth + 1) s.classList.add('two');
		});
	}
	fit(); document.addEventListener('mm:page', fit); addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
	/* анализ звука для космоса; на телефонах не включаем, чтобы музыка не прерывалась при блокировке экрана */
	MM.audio = audio; window.MM = MM; MM.track = function () { return q[cur]; };
	function wire() {
		if (MM.ctx) { if (MM.ctx.state === 'suspended') MM.ctx.resume(); return; }
		var ph = matchMedia('(pointer: coarse)').matches; if (!window.AudioContext || (ph && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent))) return; /* на телефоне слушаем только беззвучную копию: сама музыка не прервётся при блокировке экрана */
		try {
			var c = MM.ctx = new AudioContext(), n; c.resume();
			if (!ph) { n = c.createAnalyser(); n.fftSize = 8192; n.smoothingTimeConstant = .72; c.createMediaElementSource(audio).connect(n); n.connect(c.destination); MM.analyser = n; var q0 = MM.quickNow = c.createAnalyser(); q0.fftSize = 1024; q0.smoothingTimeConstant = 0; n.connect(q0); }
			/* беззвучная копия впереди основного звука: по ней падают ноты */
			var z = c.createGain(), a2 = c.createAnalyser(); z.gain.value = 0; a2.fftSize = 8192; a2.smoothingTimeConstant = .45;
			MM.ghost = new Audio(); var gs = c.createMediaElementSource(MM.ghost), a3 = c.createAnalyser(); a3.fftSize = 1024; a3.smoothingTimeConstant = 0; gs.connect(a2); gs.connect(a3); a3.connect(z); MM.quick = a3; a2.connect(z); z.connect(c.destination); MM.ahead = a2; ghost();
		} catch (e) {}
	}
	function ghost() {
		var a = MM.ghost; if (!a || !audio.src) return;
		if (MM.score && MM.score() !== false) { a.pause(); return; } /* есть партитура: вторая копия трека не нужна */
		if (a.src !== audio.src) { a.src = audio.src; MM.jump = 1; }
		var want = audio.currentTime + (MM.lead || 1.6);
		if (audio.paused || document.hidden || !document.querySelector('#deck:not(.off)') || want > audio.duration - .2) { a.pause(); return; }
		if (a.readyState && Math.abs(a.currentTime - want) > .3) a.currentTime = want + .05;
		if (a.paused) { var p = a.play(); if (p) p.catch(function () {}); }
	}
	audio.addEventListener('seeked', function () { MM.jump = 1; ghost(); });
	document.addEventListener('pointerdown', function () { if (!audio.paused) wire(); });
	function play() { var p = audio.play(); if (p) p.catch(function () { paint(); }); }
	function go(i) {
		if (i < 0 || i >= q.length) return;
		cur = i; audio.src = q[i].src; play(); paint(); save();
		if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: q[i].title, artist: 'Maximilian Atlantis', album: q[i].album, artwork: q[i].cover ? [{ src: q[i].cover }] : [] });
	}
	function toggle() { wire(); if (audio.paused) play(); else audio.pause(); }
	function start(b) {
		wire();
		if (cur >= 0 && q[cur].src === src(b)) return toggle();
		var l = b.closest('.tracks'); q = list(l); go($$('.track', l).indexOf(b));
	}
	function list(l) { return $$('.track', l).map(function (x) { return { src: src(x), title: $('span', x).textContent, album: l.dataset.album, cover: l.dataset.cover, url: l.dataset.url, demo: l.dataset.mode === 'demo', k: x.dataset.k ? x.dataset.k + (l.dataset.mode === 'demo' && x.dataset.demo ? 'd' : '') : '' }; }); }
	/* после последнего трека играет следующий альбом, после последнего альбома снова первый; песни и демо идут по кругу */
	var nx = null;
	function ahead() { /* следующий альбом загружаем заранее, пока играет последний трек */
		var t = q[cur], A = MM.albums || [], i = t ? A.indexOf(t.url) : -1; if (i < 0 || cur < q.length - 1 || A.length < 2) return null;
		var u = A[(i + 1) % A.length], key = u + (t.demo ? '#demo' : ''); if (nx && nx.key === key) return nx.p;
		var me = nx = { key: key }; me.p = fetch(u, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
			var l = $('.tracks', new DOMParser().parseFromString(h, 'text/html')); if (!l) throw 0; if (t.demo) l.dataset.mode = 'demo'; var n = list(l); if (!n.length) throw 0; return n;
		}).catch(function () { if (nx === me) nx = null; return null; }); return me.p;
	}
	function next() {
		if (cur < 0) return; if (cur < q.length - 1) return go(cur + 1);
		var p = ahead(), was = q[cur]; if (!p) return go(0);
		p.then(function (n) { if (q[cur] !== was) return; if (n) q = n; go(0); });
	}
	audio.addEventListener('ended', next); audio.addEventListener('play', ahead);
	audio.addEventListener('play', paint); audio.addEventListener('pause', paint);
	['timeupdate', 'play', 'pause'].forEach(function (x) { audio.addEventListener(x, ghost); }); audio.addEventListener('timeupdate', tick); audio.addEventListener('loadedmetadata', tick);
	pp.onclick = toggle;
	$('.next', bar).onclick = next;
	$('.prev', bar).onclick = function () { if (audio.currentTime > 4 || cur < 1) audio.currentTime = 0; else go(cur - 1); };
	seek.oninput = function () { seeking = true; draw(); };
	seek.onchange = function () { seeking = false; if (isFinite(audio.duration)) audio.currentTime = seek.value / 1000 * audio.duration; };
	vol.oninput = function () { audio.volume = vol.value / 100; };
	if ('mediaSession' in navigator) [['play', play], ['pause', function () { audio.pause(); }], ['nexttrack', function () { go(cur + 1); }], ['previoustrack', function () { go(cur - 1); }]].forEach(function (x) { try { navigator.mediaSession.setActionHandler(x[0], x[1]); } catch (e) {} });
	window.addEventListener('pagehide', save);

	/* длительность треков: по одному, чтобы не нагружать сайт */
	var probe = 0;
	function lengths() {
		var me = ++probe, list = $$('.track').filter(function (b) { return !b.closest('details:not([open])'); }).slice(0, 20), a = new Audio(); a.preload = 'metadata';
		(function next() {
			var b = list.shift(); if (!b || me !== probe) return;
			var u = src(b), k = 'mm-len:' + (b.dataset.k ? b.dataset.k + (u === b.dataset.demo ? 'd' : '') : u), c = store(k), put = function (s) { if (src(b) === u) $('i', b).textContent = fmt(s); };
			if (c) { put(c); return next(); }
			a.onloadedmetadata = function () { put(a.duration); store(k, a.duration); next(); }; a.onerror = next; a.src = u;
		})();
	}
	document.addEventListener('toggle', function (e) { if (e.target.open) lengths(); }, true);

	document.addEventListener('click', function (e) {
		var t = e.target, b;
		if ((b = t.closest('.track'))) {
			var cv = t.closest('.wv'); if (!cv || !e.detail) return start(b);
			/* щелчок по волне: играть с этого места */
			var r = cv.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), me = cur >= 0 && q[cur].src === src(b);
			if (!me) start(b); else { wire(); if (audio.paused) play(); }
			var jump = function () { if (isFinite(audio.duration)) audio.currentTime = f * audio.duration; }; if (me && audio.readyState) jump(); else audio.addEventListener('loadedmetadata', jump, { once: true }); return;
		}
		if (t.closest('[data-playfirst]')) { b = $('.track'); return b && start(b); }
		if ((b = t.closest('.mode [data-mode]'))) {
			var l = $('.tracks', b.closest('.txt')); l.dataset.mode = b.dataset.mode;
			$$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
			$$('i', l).forEach(function (x) { x.textContent = ''; }); paint(); draw(); return lengths();
		}
		if ((b = t.closest('.yt'))) return cinema(b);

		if ((b = t.closest('.burger'))) { var o = $('#mnav').classList.toggle('open'); return b.setAttribute('aria-expanded', o); }
		/* пока играет музыка, страницы меняются без перезагрузки */
		b = t.closest('a[href]');
		if (!b || MM.preview || audio.paused || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || b.target || b.closest('.lang')) return;
		var u = new URL(b.href);
		if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || /\/(wp-|guestbook|contact|birthday)|\.\w{2,4}$/.test(u.pathname)) return;
		e.preventDefault(); load(u.href, true);
	});
	document.addEventListener('error', function (e) { if (e.target.matches && e.target.matches('.yt img')) e.target.remove(); }, true);
	document.addEventListener('contextmenu', function (e) { if (e.target.closest('.track,.bar')) e.preventDefault(); });
	function load(u, push) {
		fetch(u).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
			var d = new DOMParser().parseFromString(h, 'text/html'), m = $('#main', d); if (!m) throw 0;
			if (push) history.pushState({ mm: 1 }, '', u);
			document.title = d.title; document.body.className = d.body.className;
			$('#main').replaceWith(document.adoptNode(m)); $('#mnav').replaceWith(document.adoptNode($('#mnav', d)));
			$('.burger').setAttribute('aria-expanded', false); window.scrollTo(0, 0); paint(); lengths(); draw(); document.dispatchEvent(new Event('mm:page'));
			if (window.ym) window.ym(97573722, 'hit', u);
		}).catch(function () { location.href = u; });
	}
	window.addEventListener('popstate', function () { if (audio.paused) location.reload(); else load(location.href, false); });

	var s = MM.preview ? null : store(KEY);
	if (s && s.q && s.q[s.cur]) {
		q = s.q; cur = s.cur; audio.volume = s.v; vol.value = s.v * 100; audio.src = q[cur].src;
		audio.addEventListener('loadedmetadata', function () { audio.currentTime = s.t || 0; if (s.on) play(); }, { once: true });
	}
	paint(); tick(); lengths(); draw();

	/* ---------- альбом собирается из космоса: буквы названия, части треков, звёздная пыль ---------- */
	var asmN = 0;
	function rn(a, b) { return a + Math.random() * (b - a); }
	function fly(el, d, far, dur) { /* издалека, по дуге, с поворотом и вспышкой на месте */
		var g = rn(0, 6.283), x = Math.cos(g) * rn(.45, 1) * far, y = Math.sin(g) * rn(.35, .8) * far, z = rn(-900, 420), r = rn(-200, 200);
		return el.animate([
			{ opacity: 0, transform: 'perspective(900px) translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotate3d(' + rn(-1, 1) + ',' + rn(-1, 1) + ',.6,' + r + 'deg) scale(.4)', easing: 'cubic-bezier(.16,.7,.2,1)' },
			{ opacity: 1, offset: .35 },
			{ opacity: 1, transform: 'perspective(900px) translate3d(' + -x * .018 + 'px,' + -y * .018 + 'px,0) rotate(0deg) scale(1.05)', offset: .84, easing: 'ease-out' },
			{ opacity: 1, transform: 'none' }], { duration: dur, delay: d, fill: 'backwards' });
	}
	function dust(rs, T) { /* искры слетаются к названию и строкам */
		var W0 = innerWidth, H0 = innerHeight, k = Math.min(1.5, devicePixelRatio || 1), c = document.createElement('canvas'), g = c.getContext('2d'), P = [], n = W0 < 700 ? 90 : 210, i, t0 = 0; if (!rs.length) return;
		c.className = 'dust'; c.setAttribute('aria-hidden', 'true'); c.width = W0 * k; c.height = H0 * k; document.body.appendChild(c); g.scale(k, k); g.globalCompositeOperation = 'lighter';
		for (i = 0; i < n; i++) { var r = rs[i % 3 ? 0 : i % rs.length], e = rn(0, 6.283), R = rn(.35, .8) * Math.max(W0, H0), X = r.left + Math.random() * r.width, Y = r.top + Math.random() * r.height; P.push({ x: X + Math.cos(e) * R, y: Y + Math.sin(e) * R, X: X, Y: Y, d: rn(0, .45), l: rn(.5, .75), s: rn(.7, 2), b: rn(-.9, .9), h: i % 4 ? '255,214,120' : '150,205,255' }); }
		(function f(now) {
			if (!t0) t0 = now; var q = (now - t0) / T; if (q > 1.25) return c.remove(); g.clearRect(0, 0, W0, H0);
			P.forEach(function (p) {
				var u = (q - p.d * .8) / p.l; if (u < 0 || u > 1.25) return; var v = Math.min(1, u), pt = function (v) { var w = 1 - Math.pow(1 - v, 3), a = p.b * (1 - w), dx = p.x - p.X, dy = p.y - p.Y, m = 1 - w; return [p.X + (dx * Math.cos(a) - dy * Math.sin(a)) * m, p.Y + (dx * Math.sin(a) + dy * Math.cos(a)) * m]; }, A = pt(v), B = pt(Math.max(0, v - .07)), al = Math.min(1, v * 4) * (u > 1 ? 1 - (u - 1) * 4 : 1);
				g.strokeStyle = 'rgba(' + p.h + ',' + al * .55 + ')'; g.lineWidth = p.s; g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(A[0], A[1]); g.stroke(); g.fillStyle = 'rgba(' + p.h + ',' + al * .3 + ')'; g.beginPath(); g.arc(A[0], A[1], p.s * 3.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,252,235,' + al + ')'; g.beginPath(); g.arc(A[0], A[1], p.s * .9, 0, 7); g.fill();
			}); requestAnimationFrame(f);
		})(performance.now());
	}
	function assemble(l, title) {
		if (still || !l.animate || document.hidden) return; var bs = $$('.track', l).slice(0, 14), far = Math.min(900, Math.max(320, innerWidth * .6)), rs = [], all = [], t0 = 0, h = title && $('h1,h2', l.closest('.txt') || l.parentNode);
		var doc = document.documentElement; asmN++; doc.classList.add('asm'); l.classList.add('asm');
		if (h && !h._t && !h.classList.contains('sr')) {
			var tx = h._t = h.textContent, i = 0; h.setAttribute('aria-label', tx); h.classList.add('asm'); rs.push(h.getBoundingClientRect()); h.textContent = '';
			tx.split(/(\s+)/).forEach(function (w) { if (!w.trim()) return h.appendChild(document.createTextNode(w)); var o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true'); w.split('').forEach(function (ch) { var x = document.createElement('span'); x.className = 'g3'; x.textContent = ch; o.appendChild(x); all.push(fly(x, 60 + 55 * i++, far, 1250)); }); h.appendChild(o); });
			t0 = 260;
			setTimeout(function () { h.textContent = tx; h.classList.remove('asm'); h.removeAttribute('aria-label'); h._t = null; h.animate([{ filter: 'url(#gold3d) brightness(1.9) drop-shadow(0 0 22px rgba(255,205,90,1))' }, { filter: 'url(#gold3d) brightness(1) drop-shadow(0 0 0 rgba(255,205,90,0))' }], { duration: 900, easing: 'ease-out' }); }, 60 + 55 * i + 1260);
		}
		all.push(l.animate([{ backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' }, {}], { duration: 900, delay: t0 + 500, fill: 'backwards' }));
		bs.forEach(function (b, j) {
			var d = t0 + 90 * j, r = b.getBoundingClientRect(); if (j % 2 === 0 && r.top < innerHeight) rs.push(r);
			all.push(b.animate([{ background: 'transparent', borderColor: 'transparent' }, {}], { duration: 700, delay: d + 700, fill: 'backwards' }));
			[$('svg', b), $('span', b), $('.wv', b), $('i', b)].forEach(function (x, m) { if (x) all.push(fly(x, d + 70 * m, far, 1200)); });
		});
		dust(rs, 1500);
		setTimeout(function () { l.classList.remove('asm'); if (!--asmN) doc.classList.remove('asm'); }, Math.max(2600, t0 + 90 * bs.length + 1450));
	}
	var asmO = window.IntersectionObserver ? new IntersectionObserver(function (x) { x.forEach(function (e) { if (e.isIntersecting) { asmO.unobserve(e.target); assemble(e.target, true); } }); }, { threshold: .12 }) : null;
	function gather() { if (asmO && !still) $$('.album .tracks,.split .tracks').forEach(function (l) { asmO.observe(l); }); }
	document.addEventListener('mm:page', gather); gather();
	document.addEventListener('toggle', function (e) { var l = e.target.open && $('.tracks', e.target); if (l) assemble(l, false); }, true);
	document.addEventListener('click', function (e) { var b = e.target.closest('.mode [data-mode]'), l = b && $('.tracks', b.closest('.txt')); if (l && !l.classList.contains('asm')) assemble(l, false); });
})();
