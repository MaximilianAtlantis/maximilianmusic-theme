/* Живые обложки: слои рисунка из исходников + векторные надписи (covers/*.svg), которые выводит световое перо */
(function () {
	var D = document, MM = window.MM = window.MM || {}, BASE = (D.currentScript && D.currentScript.src || '').replace(/covers\.js.*/, 'covers/');
	if (matchMedia('(prefers-reduced-motion:reduce)').matches && !window.MM_FORCE) return;
	var PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos, C = 16, OUT = 12.6, SW = 13.8, lib = {}, list = [], beat = 0;
	function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
	function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
	function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
	function mk(w, h) { var c = D.createElement('canvas'); c.width = w; c.height = h || w; return c; }

	/* ---------- загрузка ---------- */
	var ART = {
		atmosphere: [], time: ['a'], love: ['a'], creation: ['bust'], dreamlore: ['gal', 'deep'],
		dao: ['neb'], quasar: ['neb', 'slab'], quantum: ['space', 'hand', 'earth', 'clouds'],
		stellar: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'm', 'water']
	}, ORDER = ['artist', 'title', 'rays', 'album', 'title-ru', 'genre'];
	function get(k) {
		if (lib[k]) return lib[k];
		var L = lib[k] = { ok: false, i: k === 'creation' ? { glyph: glyphs() } : {}, g: [] }, left = ART[k].length + 1;
		function done() { if (!--left) L.ok = !L.bad; }
		ART[k].forEach(function (n) { var m = new Image(); m.onload = done; m.onerror = function () { L.bad = 1; }; m.src = BASE + k + '-' + n + '.webp'; L.i[n] = m; });
		(window.MM_SVG ? Promise.resolve(window.MM_SVG[k]) : fetch(BASE + k + '.svg').then(function (r) { if (!r.ok) throw 0; return r.text(); })).then(function (s) {
			var x = new DOMParser().parseFromString(s, 'image/svg+xml');
			L.g = Array.prototype.map.call(x.querySelectorAll('g[id]'), function (g) {
				return { id: g.id, f: g.getAttribute('fill'), s: g.getAttribute('stroke'), w: +g.getAttribute('stroke-width') || 0, glow: g.getAttribute('data-glow') || '#fff',
					p: Array.prototype.map.call(g.querySelectorAll('path'), function (p) { var d = p.getAttribute('d'), m = d.match(/M(-?[\d.]+) (-?[\d.]+)/); return { q: (d.match(/-?[\d.]+ -?[\d.]+/g) || []).reduce(function (a, n) { var y = +n.split(' ')[1]; return [Math.min(a[0], y), Math.max(a[1], y)]; }, [1e4, -1e4]), d: new Path2D(d), l: +p.getAttribute('data-l') || 600, x: +m[1], y: +m[2] }; }) };
			}).sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
			L.g.forEach(function (g, i) { var b = g.b = [1e4, 1e4, -1e4, -1e4]; g.p.forEach(function (p) { b[1] = Math.min(b[1], p.q[0]); b[3] = Math.max(b[3], p.q[1]); }); g.t = .5 + i * .5; g.st = Math.min(.14, 1.5 / g.p.length); L.end = Math.max(L.end || 0, g.t + g.st * g.p.length + 1.1); });
			done();
		}).catch(function () { L.bad = 1; });
		return L;
	}

	/* ---------- помощники рисования (единицы 0–1000) ---------- */
	function pic(c, m, a, cx, cy, sc, rot, dx, dy) {
		if (a <= .004) return; c.save(); c.globalAlpha *= Math.min(1, a); if (sc || rot || dx || dy) { c.translate(cx + (dx || 0), cy + (dy || 0)); if (rot) c.rotate(rot); if (sc) c.scale(sc, sc); c.translate(-cx, -cy); } c.drawImage(m, 0, 0, 1000, 1000); c.restore();
	}
	function disc(c, m, x, y, r, rot, a) { c.save(); c.globalAlpha *= a === undefined ? 1 : a; c.translate(x, y); c.rotate(rot || 0); c.drawImage(m, -r, -r, r * 2, r * 2); c.restore(); }
	function glow(c, x, y, r, col, a) { if (a <= 0) return; var q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + col + ',' + cl(a) + ')'); q.addColorStop(.35, 'rgba(' + col + ',' + cl(a * .35) + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
	function add(c, f) { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); }
	function burst(c, x, y, r0, r1, n, t, col, a) { for (var i = 0; i < n; i++) { var g = i / n * PI2 + t * .12 + sin(i * 3.7) * .1, L = r0 + (r1 - r0) * (.35 + .65 * Math.abs(sin(i * 2.3 + t * .9) * cos(i * 1.1 - t * .5))), w = .02 + .02 * Math.abs(sin(i * 5)), q = c.createLinearGradient(x + cos(g) * r0, y + sin(g) * r0, x + cos(g) * L, y + sin(g) * L); q.addColorStop(0, 'rgba(' + col + ',' + a + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x + cos(g - w) * r0, y + sin(g - w) * r0); c.lineTo(x + cos(g) * L, y + sin(g) * L); c.lineTo(x + cos(g + w) * r0, y + sin(g + w) * r0); c.fill(); } }
	var ST = (function () { var r = rnd(77), a = []; for (var i = 0; i < 70; i++) a.push([r() * 1000, r() * 1000, .6 + r() * 1.8, r() * 6.3, .6 + r() * 2]); return a; })();
	function twinkle(c, t, n, a, y1) { c.fillStyle = '#fff'; for (var i = 0; i < n; i++) { var s = ST[i], v = Math.pow(.5 + .5 * sin(t * s[4] + s[3]), 3) * a, y = s[1] * (y1 || 1); if (v < .03) continue; c.globalAlpha = v; c.beginPath(); c.arc(s[0], y, s[2] * 1.7, 0, PI2); c.fill(); if (i % 6 === 0) { c.globalAlpha = v * .6; c.fillRect(s[0] - 13, y - .7, 26, 1.4); c.fillRect(s[0] - .7, y - 13, 1.4, 26); } } c.globalAlpha = 1; }
	function comet(c, t, per, col) { var f = (t % per) / 1.1, k = Math.floor(t / per), r = rnd(k * 97 + 13); r(); if (f > 1) return; var x = r() * 600 + 300, y = r() * 300, L = 230, px = x - f * 560, py = y + f * 270, q = c.createLinearGradient(px, py, px + L, py - L * .48); q.addColorStop(0, 'rgba(' + col + ',' + sin(f * Math.PI) + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); c.strokeStyle = q; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + L, py - L * .48); c.stroke(); }
	function glyphs() { var m = mk(512), c = m.getContext('2d'), s = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜ0123456789ZX:=*+<>'; c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff'; c.font = '700 50px "MS Gothic","Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (var i = 0; i < 64; i++) { c.save(); c.translate(i % 8 * 64 + 32, Math.floor(i / 8) * 64 + 34); c.scale(-1, 1); c.fillText(s[i % s.length], 0, 0, 58); c.restore(); } return m; }
	/* ---------- 3D-сцены на видеокарте ---------- */
	var GH = 'precision highp float;varying vec2 v;uniform float t,u,e,z;uniform sampler2D A,B;' +
		'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
		'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}' +
		'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}' +
		'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' +
		'float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
		'float f3(vec3 p){float s=0.,a=.53;for(int i=0;i<4;i++){s+=a*n3(p);p=p.yzx*2.03+vec3(3.1,1.7,5.2);a*=.5;}return s;}' +
		'mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}' +
		'vec3 star(vec2 p,float n,float d){vec2 g=p*n,i=floor(g),f=fract(g)-.5;float h=h1(i);if(h<d)return vec3(0);vec2 o=vec2(h1(i+3.1),h1(i+7.7))-.5;float r=length(f-o*.7),k=(h-d)/(1.-d);float w=.55+.45*sin(t*(1.+k*4.)+h*90.);return mix(vec3(.7,.82,1.),vec3(1.,.85,.7),h1(i+1.3))*w*(.002/(r*r+.0012)*smoothstep(.45,.0,r))*(.25+k);}';
	var SUNF = 'vec4 sun(vec2 d,float s,float en){float r=length(d),T=t*.13;vec3 c=vec3(0);float al=0.;vec2 a=d/max(r,1e-3);' +
		'if(r<1.){float Z=sqrt(1.-r*r);vec3 n=vec3(d,Z);n.xz=ro(T*.55+s)*n.xz;n.xy=ro(.3)*n.xy;vec3 q=n*2.1+s*7.;vec3 w=vec3(f3(q+T),f3(q+5.2-T),f3(q+9.1+T*.7));' +
		'float m=f3(q+w*2.1+T*.4),g=f3(n*13.+w*3.+T*2.4),l=1.-abs(2.*f3(n*4.6+w*1.6-T*.8)-1.);float h=m*.72+(g-.5)*.42+pow(l,7.)*.34+.1+en*.12;' +
		'c=mix(vec3(.34,.035,0.),vec3(.95,.24,.015),smoothstep(.2,.46,h));c=mix(c,vec3(1.,.58,.09),smoothstep(.42,.62,h));c=mix(c,vec3(1.,.93,.66),smoothstep(.6,.86,h));' +
		'c*=.62+.55*pow(Z,.45);c+=vec3(1.,.42,.08)*pow(1.-Z,2.6)*.85;al=smoothstep(1.,.982,r);c*=al;}' +
		'float o=max(r-1.,0.),st=f3(vec3(a*2.1,T*1.4+s-r*.35)),s2=f3(vec3(a*8.,T*2.-r*1.3)),s3=f3(vec3(a*22.,r*2.-T*3.));float ra=st*st*(.45+s2*.9+s3*.5)*2.6;' +
		'float g=exp(-o*3.4)*ra*.62+exp(-o*13.)*.8+exp(-o*46.)*.7;float fl=smoothstep(.5,.78,f3(vec3(a*5.,T*2.6-r*3.))+.24-o*2.6)*smoothstep(0.,.02,o);' +
		'vec3 k=vec3(1.,.4,.09)*g+vec3(1.,.8,.5)*exp(-o*30.)*.5+vec3(1.,.3,.05)*fl*.75;k*=(1.-al)*(1.+en*.8);return vec4(c+k,al);}';
	var GLS = {
		sol: ['vec2 sph(vec3 n){return vec2(atan(n.x,n.z)/6.28318+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159);}void main(){vec2 d=(v-.5)*2./.36;d.y=-d.y;float r=length(d);vec2 a=d/max(r,1e-3);vec3 c=vec3(0);float al=0.;' +
			'if(r<1.){float Z=sqrt(1.-r*r);vec3 n=vec3(d,Z);n.xy=ro(.12)*n.xy;n.xz=ro(-t*.045)*n.xz;vec3 w=vec3(f3(n*7.+t*.09),f3(n*7.+4.-t*.08),f3(n*7.+9.+t*.07))-.5;vec3 m=normalize(n+w*.035);vec3 x=texture2D(A,sph(m)).rgb;vec3 m2=normalize(n-w.yzx*.05);vec3 x2=texture2D(A,sph(m2)).rgb;' +
			'float g=n3(n*46.+t*.35)*.5+n3(n*90.-t*.5)*.5;float h=x.r*.62+x2.r*.3+(g-.5)*.16;float hot=pow(x.b,2.6)*.7;float mu=pow(Z,.62);' +
			'c=mix(vec3(.93,.36,.03),vec3(1.,.66,.14),smoothstep(.2,.52,h));c=mix(c,vec3(1.,.9,.52),smoothstep(.46,.78,h));c=mix(c,vec3(1.,.985,.86),clamp(hot*1.3*(1.+.25*sin(t*1.3+x.g*9.)),0.,1.));c*=mix(vec3(1.,.62,.3),vec3(1.12,1.1,1.02),mu);c+=vec3(1.,.8,.42)*pow(mu,2.)*.22;c+=vec3(1.,.55,.15)*pow(1.-Z,3.)*.5;al=smoothstep(1.,.985,r);c*=al;}' +
			'float o=max(r-1.,0.),an=atan(d.y,d.x);float U=an/6.28318;float co=0.;if(o<.30){float q=o/.30;co=texture2D(B,vec2(fract(-U+t*.0022),q*.94+.02+.02*sin(t*.5+an*9.))).r*(1.-q*q);}' +
			'float n1=f3(vec3(a*2.4,t*.10-r*.25)),n4=f3(vec3(a*9.,t*.14-r*.5)),n5=f3(vec3(a*26.,t*.2));float ray=pow(n1*.55+n4*.45,2.4)*2.6+pow(n5,4.)*.8;' +
			'vec3 k=vec3(1.,.66,.22)*co*1.05+vec3(1.,.93,.72)*exp(-o*26.)*1.05+vec3(1.,.74,.34)*exp(-o*6.)*.72+vec3(1.,.5,.14)*exp(-o*2.1)*(.24+ray*.5);k*=(1.-al)*(1.+e*.9);' +
			'float f=smoothstep(2.74,1.5,r);k*=f;c+=k;gl_FragColor=vec4(c,max(al,clamp(max(c.r,max(c.g,c.b))*.85,0.,1.)));}', ['map', 'corona']],
		sun: [SUNF + 'void main(){vec2 d=(v-.5)*2./.4;vec4 s=sun(d,0.,e);float f=smoothstep(2.5,1.5,length(d));vec3 c=s.rgb*mix(f,1.,s.a);gl_FragColor=vec4(c,max(s.a,clamp(max(c.r,max(c.g,c.b))*.75,0.,1.)));}', []],
		time: [SUNF + 'vec2 mir(vec2 p){return 1.-abs(1.-mod(p,2.));}void main(){vec2 C=vec2(.5,.43);vec2 p=v-C;float r=length(p);vec3 c=vec3(0);' +
			'for(int i=0;i<2;i++){float f=fract(t*.05+float(i)*.5),w=1.-abs(2.*f-1.);vec2 q=ro(t*.05+(f-.5)*2.4*exp(-r*2.))*p*(1.1-f*.45);c+=w*texture2D(A,mir(q+.5)).rgb;}' +
			'c=pow(c,vec3(1.35))*vec3(.5,.62,1.1)+star(v+t*.004,22.,.86)*.8;float an=atan(p.y,p.x);c+=vec3(.25,.4,1.)*pow(n2(vec2(cos(an),sin(an))*7.+vec2(t*.2,-t*.13)),4.)*exp(-r*2.2)*1.3;' +
			'float o=t*.42+2.6;vec2 P=C+vec2(cos(o)*.37,sin(o)*.115-cos(o)*.12);float dp=sin(o),R=.118*(1.+.28*dp);' +
			'vec4 b=sun(p/.232,0.,e),s=sun((v-P)/R,2.3,e);vec2 L=P-C;float k=clamp(dot(p,L)/dot(L,L),0.,1.),dl=length(p-L*k);float br=exp(-dl*34.)*(.35+f3(vec3(p*14.,t*.7))*1.2)*smoothstep(1.,.0,length(L)*2.-.1);' +
			'if(dp>0.){c=c*(1.-b.a)+b.rgb;c+=vec3(1.,.5,.15)*br;c=c*(1.-s.a)+s.rgb;}else{c=c*(1.-s.a)+s.rgb;c+=vec3(1.,.5,.15)*br;c=c*(1.-b.a)+b.rgb;}' +
			'c+=vec3(.5,.65,1.)*exp(-abs(p.y)*150.)*exp(-abs(p.x)*3.2)*.55;gl_FragColor=vec4(c,1.);}', ['a']],
		dao: ['vec2 mir(vec2 p){return 1.-abs(1.-mod(p,2.));}float yy(vec2 q){float a=length(q-vec2(0.,.5))-.5,b=length(q+vec2(0.,.5))-.5;if(a<0.)return -a;if(b<0.)return b;return q.x>0.?min(a,b):-min(a,b);}' +
			'void main(){vec2 C=vec2(.5,.392),p=v-C;float r=length(p),a=atan(p.y,p.x),R=.232,x=r/R;vec2 d=p/max(r,1e-4);float lr=log(max(r,.01));vec3 c;' +
			'{vec2 lp=vec2(a/3.14159+lr*.62-t*.045,lr*.85+t*.07);vec3 n=texture2D(A,mir(lp)).rgb,n4=texture2D(A,mir(vec2(a/3.14159*2.-lr*.5+t*.03,lr*1.4+t*.11)+.37)).rgb;float l=dot(n,vec3(.36)),l2=dot(n4,vec3(.36));c=mix(vec3(l)*vec3(.35,.5,1.35),n,.42)*1.15;c+=vec3(.5,.35,1.2)*l2*l2*.55;float arm=pow(.5+.5*sin(a*4.+lr*7.-t*1.5+n2(d*4.+t*.2)*2.),5.);c+=mix(vec3(.25,.55,1.),vec3(.75,.35,1.),l)*arm*exp(-abs(x-1.75)*1.6)*.6;c*=mix(1.2,.5,smoothstep(1.9,3.2,x))*mix(.34,1.,smoothstep(1.35,1.75,x));c+=star(ro(t*.05)*p*(1.-.06*sin(t*.3)),24.,.86)*smoothstep(1.2,1.7,x);}' +
			'float o=max(x-1.,0.),ny=n2(d*16.+vec2(t*.8,-t*.6));c+=vec3(.55,.75,1.)*(exp(-o*24.)*.85+pow(ny,3.)*exp(-o*5.)*.4)*(1.+e);' +
			'if(x>1.1&&x<1.52){float rot=a+t*.14,s=rot/.7854,k=floor(s),lo=(fract(s)-.5)*.7854;float id=mod(k,8.);float bits=id<.5?7.:id<1.5?6.:id<2.5?5.:id<3.5?4.:id<4.5?0.:id<5.5?1.:id<6.5?2.:3.;float y=(x-1.16)/.27*3.,li=floor(y),fy=fract(y);float al=lo*x;if(li>=0.&&li<3.){float b=mod(floor(bits/(li<.5?1.:li<1.5?2.:4.)),2.);float bar=smoothstep(.0,.12,fy-.2)*smoothstep(.0,.12,.72-fy)*smoothstep(.265,.25,abs(al));if(b<.5)bar*=smoothstep(.03,.042,abs(al));float gl=smoothstep(.34,.0,abs(al))*.10;c=c*(1.-bar*.55)+vec3(.82,.93,1.)*bar*(1.05+.35*sin(t*1.7+k))+vec3(.35,.6,1.)*gl;}}' +
			'c+=vec3(.7,.85,1.)*(exp(-abs(x-1.53)*150.)*.6+exp(-abs(x-1.1)*170.)*.75);' +
			'if(x<1.015){float W=.5-.5*cos(t*.40),op=smoothstep(.12,.78,W),X=max(x,.018),lg=-log(X);float sp=t*.36+.62*(t-sin(t*.40)/.40);float tw=op*(lg*2.5+(1.-x)*2.1);vec2 q=ro(-sp-tw)*p/R;float wv=(n2(q*5.+t*.4)-.5)*.06*(1.-x*.6);float f=yy(q)+wv;float sc=mix(1.,max(x,.10),op);f/=sc;float Y=smoothstep(-.03,.03,f);' +
			'vec2 fl=q*.55+vec2(sin(t*.13),cos(t*.11))*.2;vec2 tu=vec2((a-sp-tw)/3.14159,lg*.5+t*.17);vec3 nb=mix(texture2D(A,mir(fl+.5+(fb(q*2.4+t*.12)-.5)*.22)).rgb,texture2D(A,mir(tu)).rgb*1.15,op);float l=dot(nb,vec3(.34));' +
			'float st=pow(.5+.5*sin((a-sp-tw)*18.+n2(vec2(lg*3.+t*.8,a*2.))*5.),3.)*op;float pf=fb(mix(q*3.+vec2(t*.13,-t*.1),vec2(cos(a-sp-tw)*2.4,sin(a-sp-tw)*2.4)+vec2(lg*2.2+t*.7),op));' +
			'vec3 yang=mix(vec3(.30,.58,1.),vec3(1.),smoothstep(.25,.72,pf+l*.3))*(.98+.25*exp(-dot(q,q)*3.));yang=mix(yang,yang*(.7+nb*.7),.55);yang=mix(yang,vec3(.10,.34,.95)*(.35+pf*1.1)+vec3(.75,.92,1.)*pow(pf,2.)*1.5+vec3(.5,.75,1.)*st*.5,op*.85);' +
			'vec3 yin=pow(nb,vec3(1.4))*mix(vec3(.32,.4,.95)*.8,vec3(.70,.42,1.25),op)+vec3(.006,.01,.05)+vec3(.35,.2,.9)*st*.28;for(int i=0;i<3;i++){float g=fract(t*.09+float(i)/3.);yin+=star(ro(-sp*.3)*p/R*(1.25-g)*.34+float(i)*2.3,30.,.8)*sin(g*3.1416)*1.5;}' +
			'float d1=length(q-vec2(0.,.5)),d2=length(q+vec2(0.,.5)),ey=1.-op;vec3 k=mix(yin,yang,Y);' +
			'float e1=smoothstep(.165,.15,d1)*ey;k=mix(k,yin*1.3+vec3(.1,.2,.7)*exp(-d1*16.),e1);k+=vec3(.35,.6,1.)*exp(-abs(d1-.16)*70.)*.9*ey;k+=vec3(1.,.93,.8)*(smoothstep(.115,.09,d2)*1.1+exp(-max(d2-.1,0.)*17.)*.85*(1.+.2*sin(t*2.)+e))*ey;' +
			'k+=vec3(.45,.7,1.)*(exp(-abs(f)*mix(26.,13.,op))*.8+exp(-abs(f)*mix(110.,60.,op))*1.1)*(.75+.5*n2(q*9.-t*1.4));' +
			/* глубина: кольца уходят внутрь, стены темнеют, в конце — другой космос */
			'float rg=fract(lg*1.15+t*.42);k+=vec3(.45,.75,1.)*(exp(-rg*13.)+exp(-(1.-rg)*30.))*.42*op*smoothstep(.12,.4,x);k*=mix(1.,mix(.55,1.05,smoothstep(.22,.95,x)),op);' +
			'float H=.36*op*(1.+.03*sin(t*1.7)+e*.12);if(H>.01){float hx=x/H;vec2 w=ro(t*.10)*p/R;vec3 far=pow(texture2D(A,mir(w*(.42+.05*sin(t*.2))+vec2(.30,.22)+t*.006)).rgb,vec3(1.5))*vec3(1.2,1.3,1.9);far+=star(w*.9+t*.01,16.,.72)*1.5;far+=vec3(1.,.93,.8)*exp(-x*15.)*1.5+vec3(.4,.65,1.)*exp(-x*5.)*.55;float m=smoothstep(1.05,.88,hx+(n2(vec2(cos(a),sin(a))*3.+t*.8)-.5)*.16);k=mix(k,far,m);k+=vec3(.70,.90,1.)*(exp(-abs(hx-1.)*9.)*.95+exp(-abs(hx-1.)*2.6)*.30)*op;}' +
			'k*=mix(1.,.5,smoothstep(.72,.98,x)*(1.-op));k+=vec3(.55,.78,1.)*pow(min(x,1.),14.)*1.1;c=mix(c,k,smoothstep(1.012,.99,x));}' +
			'gl_FragColor=vec4(c,1.);}', ['neb']],
		galaxy: ['vec2 mir(vec2 p){return 1.-abs(1.-mod(p,2.));}void main(){vec2 p=(v-vec2(.5,.455))*2.;float T=t*.17,k=.5-.5*cos(t*.16);p=ro(.22+.12*sin(t*.11))*p;float inc=mix(.80,1.16,k),ds=mix(2.05,1.78,k);vec3 rd=normalize(vec3(p,1.7)),o=vec3(.10*sin(t*.13),0,-ds);rd.yz=ro(inc-1.5708)*rd.yz;o.yz=ro(inc-1.5708)*o.yz;rd.y+=1e-4;' +
			'vec2 bq=p*.36+vec2(sin(t*.05),cos(t*.043))*.10;vec3 bg=texture2D(B,mir(bq+.5)).rgb;float nb=fb(p*1.2+vec2(t*.012,3.)),n6=fb(p*2.3-t*.015+7.);vec3 c=bg*bg*1.1+vec3(.34,.07,.55)*pow(nb,2.6)*n6*.9+vec3(.03,.22,.5)*pow(fb(p*1.6+11.),2.8)*n6;for(int i=0;i<4;i++){float f=fract(t*.03+float(i)*.25);c+=star(p*(1.15-f)*.7+float(i)*3.7,20.,.88)*sin(f*3.1416)*1.2;}' +
			'vec3 acc=vec3(0);float sg=rd.y>0.?1.:-1.;for(int i=0;i<11;i++){float h=(float(i)-5.)*.016*sg,q=(h-o.y)/rd.y;if(q<0.)continue;vec2 g=ro(-T)*(o+rd*q).xz;float r=length(g);if(r>1.22)continue;vec3 x=texture2D(A,vec2(.4535,.481)+g*.41).rgb;float l=dot(x,vec3(.34)),th=.018+.15*exp(-r*5.)+l*.06;float w=exp(-h*h/(th*th));acc+=pow(x,vec3(1.95))*w*smoothstep(1.22,.7,r)*(i==5?1.75:.045);}' +
			'float dk=(-o.y)/rd.y,cr=length((o+rd*dk).xz);float dim=smoothstep(.0,.55,dot(acc,vec3(.4)));c=c*(1.-dim*.75)+acc*1.12*(1.+e*.7);c+=vec3(1.,.74,.46)*exp(-cr*10.)*.32*(1.+e)+vec3(1.,.95,.85)*exp(-cr*34.)*.9+vec3(.6,.35,1.)*exp(-cr*2.3)*.10;' +
			'if(dk>0.){vec2 g=ro(-T)*(o+rd*dk).xz;float r=length(g);vec2 G=g*64.,I=floor(G);float hh=h1(I);float l=dot(texture2D(A,vec2(.4535,.481)+(I+.5)/64.*.41).rgb,vec3(.34));c+=step(.84,hh)*smoothstep(.44,.0,length(fract(G)-.5))*smoothstep(1.2,.6,r)*l*(.45+.55*sin(t*2.4+hh*300.))*mix(vec3(1.,.8,.65),vec3(.65,.85,1.),smoothstep(.1,.6,r))*2.4;}' +
			'c=1.-exp(-c*1.5);c=mix(vec3(dot(c,vec3(.33))),c,1.22);gl_FragColor=vec4(c*z,z);}', ['gal', 'deep']],
		quasar: ['vec4 bx(vec3 o,vec3 d,vec3 b){vec3 m=1./d,n=m*o,k=abs(m)*b,a=-n-k,c=-n+k;float N=max(max(a.x,a.y),a.z),F=min(min(c.x,c.y),c.z);if(N>F||F<0.)return vec4(-1.);return vec4(N,-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz));}vec2 mir(vec2 p){return 1.-abs(1.-mod(p,2.));}' +
			'void main(){vec2 p=(v-vec2(.5,.42))*2.;vec3 d=normalize(vec3(p.x,-p.y,2.6)),o=vec3(0,0,-6.4);float Y=t*.38,X=.24+.1*sin(t*.31),Z=.13*sin(t*.23)+.12;vec3 D=d,O=o;D.xy=ro(Z)*D.xy;O.xy=ro(Z)*O.xy;D.yz=ro(X)*D.yz;O.yz=ro(X)*O.yz;vec3 Dr=D,Or=O;D.xz=ro(Y)*D.xz;O.xz=ro(Y)*O.xz;' +
			'float rr=length(p);vec2 nq=ro(.05*sin(t*.09))*p*(.40-.045*sin(t*.11));vec2 u0=nq+.5+vec2(sin(t*.061),cos(t*.047))*.05;float hl=dot(texture2D(A,mir(u0)).rgb,vec3(.34));vec3 c=texture2D(A,mir(u0+(hl-.35)*vec2(sin(t*.23),cos(t*.19))*.035)).rgb;c=c*c*.85+c*.38;c+=vec3(.25,.45,1.)*fb(p*2.+t*.05)*fb(p*1.3-t*.04)*.16;for(int i=0;i<4;i++){float f=fract(t*.035+float(i)*.25);c+=star(p*(1.12-f)*.55+float(i)*4.1,20.,.86)*sin(f*3.1416)*1.5;}' +
			'vec3 b=vec3(.62,1.24,.17);vec4 h=bx(O,D,b);' +
			'if(h.x>0.){vec3 q=O+D*h.x,n=h.yzw;vec2 uv=abs(n.z)>.5?vec2(q.x/b.x,q.y/b.y):abs(n.x)>.5?vec2(q.z/b.z*.18+.8,q.y/b.y):vec2(q.x/b.x,q.z/b.z*.09+.9);uv=vec2(uv.x*sign(n.z+n.x*.5+.01),-uv.y)*.5+.5;vec3 tx=texture2D(B,uv).rgb;float lm=dot(tx,vec3(.33));float s=.003;vec2 gd=vec2(dot(texture2D(B,uv+vec2(s,0)).rgb,vec3(.33))-lm,dot(texture2D(B,uv+vec2(0,s*.5)).rgb,vec3(.33))-lm);' +
			'vec3 tg=abs(n.z)>.5?vec3(1,0,0):vec3(0,0,1);vec3 N=normalize(n-tg*gd.x*2.2+vec3(0,1,0)*gd.y*2.2);N.xz=ro(-Y)*N.xz;vec3 l1=normalize(vec3(.6*sin(t*.5),.5,-1.)),V=-Dr;float df=max(dot(N,l1),0.),sp=pow(max(dot(reflect(-l1,N),V),0.),18.),sp2=pow(max(dot(reflect(-normalize(vec3(-.8,-.2,-.5)),N),V),0.),10.);' +
			'vec3 g=pow(tx,vec3(1.1))*vec3(1.25,1.02,.62);vec3 s0=g*(.2+.62*df)+vec3(1.,.82,.45)*sp*.75*lm+vec3(.45,.4,1.)*sp2*.45;vec3 rf=reflect(d,normalize(N));s0+=g*.95*pow(texture2D(A,mir(rf.xy*.5+.5+t*.01)).rgb,vec3(1.3));float wv=pow(.5+.5*sin(q.y*3.2-t*1.9),14.);s0+=vec3(1.,.72,.25)*wv*lm*1.6*(1.+e*2.);vec3 bb=abs(q)/b;float ed=max(max(min(bb.x,bb.y),min(bb.y,bb.z)),min(bb.x,bb.z));s0+=vec3(1.,.8,.42)*smoothstep(.955,1.,ed)*1.1;c=s0;}' +
			'c+=vec3(1.,.7,.3)*exp(-rr*2.6)*.16*(1.+e*2.);gl_FragColor=vec4(c,1.);}', ['neb', 'slab']],
		earth: ['void main(){vec2 d=(v-vec2(.42,.47))/.2;float r=length(d);vec3 L=normalize(vec3(.55,.5,.62));vec4 o=vec4(0);if(r<1.){vec3 n=vec3(d.x,-d.y,sqrt(1.-r*r)),m=n;m.xy=ro(.36)*m.xy;float lo=atan(m.x,m.z)/6.28318+.24-t*.018,la=.5-asin(clamp(m.y,-1.,1.))/3.14159;' +
			'vec3 c=pow(texture2D(A,vec2(fract(lo),la)).rgb,vec3(.82))*1.25;float cl=texture2D(B,vec2(fract(lo-t*.004),la)).r,sh=texture2D(B,vec2(fract(lo-t*.004-.006),la-.006)).r;float w=smoothstep(.12,.0,c.r-c.b*.55);c*=1.-sh*.45;float df=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);c=mix(c,vec3(1.),clamp(cl*1.35,0.,.95));' +
			'c=c*(.16+1.4*pow(df,.7))+vec3(.9,.95,1.)*s*w*.55;float f=pow(1.-n.z,2.4);c+=vec3(.25,.55,1.)*f*(.25+df)*1.35;vec2 K=(vec2(.513,.342)-vec2(.42,.47))/.2;float q=length(d-K);c+=vec3(.6,.6,1.)*exp(-q*3.6)*z*.7;float al=smoothstep(1.,.985,r);o=vec4(c*al,al);}' +
			'float x=max(r-1.,0.),g=exp(-x*8.)*.55*(.35+.75*max(dot(normalize(vec3(d.x,-d.y,.25)),L),0.));o.rgb+=vec3(.25,.55,1.)*g*(1.-o.a);o.a=max(o.a,g*.6);gl_FragColor=o;}', ['earth', 'clouds']],
		sky: ['vec3 S;float D0;vec3 sky(vec2 p){float y=max(p.y,0.);vec3 dz=vec3(.03,.13,.5),dh=vec3(.42,.68,.95),nz=vec3(.005,.012,.06),nh=vec3(.03,.07,.2);float dw=pow(clamp(1.-abs(S.y-.1)*2.6,0.,1.),1.4);vec3 zc=mix(nz,dz,D0),hc=mix(nh,dh,D0);hc=mix(hc,vec3(1.,.42,.16),dw*.85);zc=mix(zc,vec3(.16,.1,.38),dw*.6);vec3 c=mix(hc,zc,pow(clamp(y*1.25,0.,1.),.52));' +
			'vec2 q=p-S.xy;float r=length(q);vec3 sc=mix(vec3(1.,.5,.18),vec3(1.,.95,.82),D0);float up=smoothstep(-.12,.02,S.y);c+=sc*(exp(-r*5.)*.5+exp(-r*16.)*.6)*up;c+=sc*smoothstep(.047,.04,r)*1.4*up;' +
			'float nt=1.-smoothstep(.0,.55,D0);if(nt>.02){c+=(star(p+vec2(t*.002,0),26.,.84)+star(p+vec2(t*.002,0),12.,.88)*1.4)*nt*smoothstep(.02,.3,y);vec2 mw=ro(.7)*(p-vec2(.4,.5));c+=vec3(.3,.34,.62)*exp(-mw.y*mw.y*22.)*fb(mw*5.+2.)*nt*.55;' +
			'for(int i=0;i<3;i++){float f=float(i),x=p.x*2.2+f*.6,yb=.26+f*.09+.09*sin(x*2.1+t*.22+f*2.)+.05*sin(x*4.7-t*.31),dy=y-yb;float cu=(dy>0.?exp(-dy*7.5):exp(dy*46.))*(.35+.75*n2(vec2(x*13.+sin(t*.2+f)*2.,t*.35+f*9.)));c+=mix(vec3(.12,1.,.52),vec3(.62,.25,1.),clamp(dy*3.6,0.,1.))*cu*nt*.52;}vec2 mo=p-vec2(.8,.72);float ml=length(mo);c+=vec3(.95,.95,.85)*(smoothstep(.042,.038,ml)*smoothstep(.036,.044,length(mo+vec2(.018,-.01)))+exp(-ml*16.)*.22)*nt;}' +
			'vec2 g=vec2(p.x-.5,1.)/(y+.13);vec2 w=g*vec2(1.25,.75)+vec2(t*.035,t*.05);float n=fb(w+fb(w*1.7-t*.03)*.9);float dn=smoothstep(.44,.82,n);vec2 ld=normalize(S.xy-p+1e-3)*vec2(.1,-.1);float n4=fb(w+ld+fb((w+ld)*1.7-t*.03)*.9),li=clamp((n-n4)*3.2+.55,0.,1.);vec3 cs=mix(vec3(.02,.03,.09),vec3(.4,.5,.7),D0),cl=mix(vec3(.12,.17,.34),vec3(1.),D0);cs=mix(cs,vec3(.3,.12,.26),dw);cl=mix(cl,vec3(1.,.62,.34),dw);' +
			'c=mix(c,mix(cs,cl,li)+sc*exp(-r*5.)*.35*up,dn*.88*smoothstep(-.01,.1,y));float an=atan(q.y,q.x);c+=sc*pow(n2(vec2(an*9.,t*.12)),2.)*exp(-r*1.9)*(.16+.42*dw+.12*D0)*up;return c;}' +
			'void main(){float a=t*.19;S=vec3(.74-.1*sin(a),.12+.5*cos(a),0.);D0=smoothstep(-.02,.42,S.y);vec2 p=vec2(v.x,1.-v.y);float h=.17;vec3 c;if(p.y>h)c=sky(vec2(p.x,p.y-h));else{float d=h-p.y,k=1./(d+.035);vec2 rp=vec2((n2(vec2(p.x*k*2.2,k*1.6+t*1.1))-.5)*.05,(n2(vec2(p.x*k*3.,k*2.6-t*1.4))-.5)*.16)*(d*3.+.12);c=sky(vec2(p.x+rp.x,max(d*1.7+rp.y,0.)))*mix(vec3(.45,.6,.78),vec3(.62,.75,.9),D0);float gl=pow(n2(vec2(p.x*k*4.,k*5.-t*2.)),9.);c+=vec3(1.,.75,.5)*gl*exp(-abs(p.x-S.x)*7.)*2.2;c=mix(c,sky(vec2(p.x,.0)),exp(-d*60.)*.6);}gl_FragColor=vec4(c,1.);}', []],
		rain: ['float gl(vec2 i,vec2 f){float h=h1(i*1.7+.3),id=floor(h1(i+floor(t*(.25+h*1.6)+h*9.)*.37)*64.);vec2 q=(vec2(mod(id,8.),floor(id/8.))+clamp(f,.02,.98))/8.;return texture2D(B,q).r;}' +
			'float br(float x,float y,float n){float h=h1(vec2(x,n)),s=.16+.2*h1(vec2(x*3.1,n+2.)),L=.75+.75*h1(vec2(x*7.7,n+5.));float w=(t*s+h*31.)+.05*sin(t*.6+h*40.);return 1.-fract(w-y/L);}' +
			'vec3 layer(vec2 p,float n,float g){vec2 G=p*vec2(n,n*.78),i=floor(G),f=fract(G);float y=i.y/(n*.78);float b=br(i.x,y,n),nx=br(i.x,y+1./(n*.78),n);float hd=step(b+.3,nx)*0.+step(.965,b);float a=pow(b,2.6);float c=gl(i,vec2((f.x-.5)*.95+.5,f.y));vec3 col=mix(vec3(0.,.16,.04),vec3(.06,.86,.24),smoothstep(.02,.6,a));col=mix(col,vec3(.55,1.,.62),smoothstep(.6,1.,a));col=mix(col,vec3(.92,1.,.94),hd);float hl=length((f-.5)*vec2(1.,.8));return col*c*(a*1.25+.03+hd*.9)*g+vec3(.03,.75,.2)*exp(-hl*3.)*(a*a*.16+hd*.4)*g;}' +
			'void main(){vec2 p=v;vec3 c=vec3(0.,.012,.004)+layer(p,36.,1.)+layer(p*1.0+vec2(.013,.37),58.,.34);float r=length((p-vec2(.5,.42))*vec2(1.,.9));c*=.4+.85*smoothstep(.1,.52,r);vec2 H=vec2(.5,.2);float an=atan(p.y-H.y,p.x-H.x);c+=vec3(1.,.9,.55)*pow(n2(vec2(an*9.,t*.22)),2.6)*exp(-length(p-H)*3.1)*.75*(1.+e)+vec3(.5,1.,.65)*exp(-r*5.)*.2;gl_FragColor=vec4(c,1.);}', ['bust', 'glyph']],
		angel: ['float gw(float y){float w=mix(.104,.060,smoothstep(.34,.435,y));w=mix(w,.098,smoothstep(.435,.55,y));return w+.17*pow(smoothstep(.5,.84,y),1.25);}' +
			'vec4 silk(float s,float y,float q,float fr){float m=s*fr*1.15+n2(vec2(s*1.7+q,y*4.2-t*.22))*6.2+.9*sin(y*11.-t*.8+q+s);float a=.5+.5*sin(m),b=cos(m),f2=.5+.5*sin(m*2.3+n2(vec2(s*5.,y*9.-t*.3))*4.);float L=clamp(.34+.42*a+.26*b+.18*f2,0.,1.3);L+=(n2(vec2(s*40.+q,y*7.))-.5)*.10;vec3 c=mix(vec3(.66,.60,.82),vec3(1.,.90,.76),smoothstep(.10,.78,L));c=mix(c,vec3(1.,.995,.96),smoothstep(.80,1.12,L));return vec4(c*.96,L);}' +
			'void main(){float B=.009*sin(t*.8);vec2 p=vec2(v.x-.5,v.y-B);vec4 o=vec4(0);vec3 G=vec3(0);' +
			/* нимб */
			'vec2 h=p-vec2(0.,.232);float r=length(h),an=atan(h.y,h.x);float ring=exp(-abs(r-.112)*330.)+.55*exp(-abs(r-.124)*520.)+exp(-abs(r-.112)*46.)*.42;float ry=pow(n2(vec2(cos(an)*9.+t*.12,sin(an)*9.-t*.1)),2.)*exp(-max(r-.112,0.)*9.)*smoothstep(.104,.118,r);float bd=pow(.5+.5*cos(an*24.+t*.5),26.)*exp(-abs(r-.136)*300.);G+=vec3(1.,.78,.32)*ring*(1.+e)+vec3(1.,.86,.5)*(ry*.95+bd)+vec3(1.,.72,.28)*smoothstep(.112,.0,r)*.42;' +
			/* рукава */
			'for(int i=0;i<2;i++){float d=i==0?-1.:1.;vec2 q=vec2(p.x*d,p.y);float u=(q.x-.07)/.185;if(u>0.&&u<1.){float top=.318+.115*u-.03*sin(u*3.1416)+.004*sin(t*1.1+u*3.),len=.035+.235*pow(u,1.1)*(1.-.62*smoothstep(.72,1.,u))+.010*sin(u*15.+t*1.3);float k=(q.y-top)/len;if(k>0.&&k<1.2){vec4 s=silk(k*.8-u*1.2+d,q.x*1.6+k*.12,d*3.,8.);float ed=1.+.1*sin(u*21.-t*1.1);float al=smoothstep(0.,.05,k)*smoothstep(ed,ed-.1,k)*smoothstep(0.,.1,u)*smoothstep(1.,.95,u)*mix(.96,.62,k);vec3 c=s.rgb*mix(1.,.8,k)+vec3(1.,.75,.3)*exp(-abs(k-ed+.1)*22.)*.7;o=mix(o,vec4(c,1.),al);}}}' +
			/* платье */
			'float y=p.y;if(y>.32&&y<.86){float sw=smoothstep(.46,.84,y);float x=p.x-sw*(.030*sin(y*10.-t*.9)+.012*sin(y*23.-t*1.7));float w=gw(y)*(1.+sw*.05*sin(y*31.-t*1.5));float s=x/w;vec4 k=silk(s*1.25,y,0.,mix(5.,9.,smoothstep(.42,.6,y)));float he=.80+.030*sin(s*4.+t*.7)+.02*sin(s*11.-t*1.1)-.09*s*s;float al=smoothstep(1.,.93,abs(s))*smoothstep(.325,.375,y)*mix(1.,.0,pow(smoothstep(.56,he+.02,y),1.7));vec3 c=k.rgb*(1.05-.3*s*s);c=mix(c,c*vec3(.62,.92,1.15),smoothstep(.55,.8,y));c+=vec3(1.,.8,.4)*exp(-abs(abs(s)-.955)*34.)*.5;' +
			/* пояс и лента */
			'float bl=y-.437-.012*s*s;c=mix(c,vec3(1.,.80,.34)*(.75+.5*pow(.5+.5*cos(s*3.+t),4.)),smoothstep(.0075,.0055,abs(bl)));float rp=(y-.445)*15.5-t*.12,rx=.80*sin(rp),rz=cos(rp);float rw=.10+.03*sin(y*30.+t);float rk=(s-rx)/rw*.55;if(y>.445&&rz>-.05&&abs(rk)<1.){float rl=.55+.45*cos(rk*2.4+rz*2.+sin(y*40.-t)*.8);c=mix(c,mix(vec3(.03,.18,.62),vec3(.45,.85,1.),rl),smoothstep(1.,.8,abs(rk))*smoothstep(-.05,.2,rz));}' +
			'o=mix(o,vec4(c,1.),al);G+=vec3(.35,.8,1.)*pow(n2(vec2(s*7.,y*7.-t*.5)),2.)*smoothstep(1.35,.4,abs(s))*smoothstep(.55,.8,y)*smoothstep(.90,.78,y)*.75;}' +
			'vec2 uv=(p+vec2(.126,-.1542))/vec2(.2556,.252);float ch=smoothstep(.55,.9,uv.y);uv.x+=.006*sin(uv.y*13.-t*1.3)*smoothstep(.12,.3,abs(uv.x-.49))*(1.-ch);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 b=texture2D(A,uv);b.rgb*=1.06;o=mix(o,vec4(b.rgb,1.),b.a);}' +
			'G+=vec3(.5,.95,1.)*exp(-length(p-vec2(0.,.205))*150.)*(.7+.4*sin(t*2.7));float hr=length(p-vec2(0.,.352));G+=mix(vec3(1.,.85,.5),vec3(.6,1.,1.),.5+.5*sin(t))*exp(-hr*30.)*(.26+.16*sin(t*2.)+e);' +
			'float g=clamp(max(G.r,max(G.g,G.b)),0.,1.);vec3 c=o.rgb*o.a+G*(1.-o.a*.45);gl_FragColor=vec4(min(c,1.),max(o.a,g));}', ['bust']],
		morph: ['uniform vec4 P[10];uniform vec4 s;void main(){vec2 p=v;float f=z;vec2 a=vec2(0),b=vec2(0);float W=6.;for(int i=0;i<10;i++){vec2 m=mix(P[i].xy,P[i].zw,f),d=p-m;float w=1./(dot(d,d)+.0016);w*=sqrt(w)*.05;a+=w*(P[i].xy-m);b+=w*(P[i].zw-m);W+=w;}vec2 qa=p+a/W,qb=p+b/W,c=vec2(.5,.33);qa=(qa-c)/s.x+c;qb=(qb-c)/s.y+c;float n=fb(p*5.)-.5;float g=clamp(f+n*.5*sin(f*3.1416),0.,1.);g=smoothstep(.12,.88,g);vec3 A1=texture2D(A,qa).rgb,B1=texture2D(B,qb).rgb;vec3 k=mix(A1,B1,g);k+=k*sin(f*3.1416)*.12;gl_FragColor=vec4(k,1.);}', []],
	};
	var GL = null, gcv = null, gdead = false;
	function glInit() {
		gcv = mk(64); var g = gcv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!g) { gdead = true; return; }
		gcv.addEventListener('webglcontextlost', function (x) { x.preventDefault(); GL = null; }); gcv.addEventListener('webglcontextrestored', function () { gcv = null; glInit(); });
		var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); GL = { g: g, p: {}, id: Math.random() };
	}
	function prog(n) {
		var P = GL.p[n]; if (P) return P; var g = GL.g, p = g.createProgram(); P = GL.p[n] = { ok: false, u: {}, p: p };
		[[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, GH + GLS[n][0]]].forEach(function (s) { var o = g.createShader(s[0]); g.shaderSource(o, s[1]); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) console.warn('covers', n, g.getShaderInfoLog(o)); g.attachShader(p, o); });
		g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); P.ok = g.getProgramParameter(p, g.LINK_STATUS); ['t', 'u', 'e', 'z', 'A', 'B', 's', 'P[0]'].forEach(function (k) { P.u[k] = g.getUniformLocation(p, k); }); return P;
	}
	/* рисует сцену n на общий холст видеокарты и возвращает его */
	function glsl(n, L, w, t, u, e, z, X) {
		if (gdead) return null; if (!GL) { if (!gcv) glInit(); if (!GL) return null; } var g = GL.g, P = prog(n), i; if (!P.ok) return null;
		w = Math.round(w); if (gcv.width !== w) gcv.width = gcv.height = w; g.viewport(0, 0, w, w); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(P.p); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
		var T = X ? X.t : GLS[n][1]; if (T.length) { if (!L.tx || L.txid !== GL.id) { L.tx = {}; L.txid = GL.id; } T.forEach(function (k, i) {
			g.activeTexture(g.TEXTURE0 + i); var N = !L.tx[k], x = L.tx[k] || (L.tx[k] = g.createTexture()); g.bindTexture(g.TEXTURE_2D, x);
			if (N || k === 'dyn') { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, L.i[k]); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE); }); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q, g.LINEAR); }); if (k === 'slab' || k === 'gal' || k === 'map') { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } }
			g.uniform1i(P.u[i ? 'B' : 'A'], i); }); }
		if (X) { g.uniform4fv(P.u['P[0]'], X.p); g.uniform4f(P.u.s, X.s[0], X.s[1], 0, 0); }
		g.uniform1f(P.u.t, t % 2000); g.uniform1f(P.u.u, u || 0); g.uniform1f(P.u.e, e || 0); g.uniform1f(P.u.z, z === undefined ? 1 : z); g.drawArrays(g.TRIANGLES, 0, 3); return gcv;
	}
	var GW = 300, fine = 1;
	function gsc(c, L, n, t, u, e, z) { var m = glsl(n, L, n === 'quasar' ? Math.max(200, Math.min(1100, GW * 2) * fine) : Math.max(140, Math.min(760, Math.max(GW, Math.min(GW * 1.6, 620)) * fine)), t, u, e, z); if (m) c.drawImage(m, 0, 0, 1000, 1000); return !!m; }
	/* солнце для карусели альбомов */
	var sol = null;
	MM.sun = function (cv, t, e) {
		if (!sol) { sol = { i: {}, n: 0 }; [['map', 'sun-map'], ['corona', 'sun-corona']].forEach(function (k) { var m = new Image(); m.onload = function () { sol.n++; }; m.src = BASE + k[1] + '.webp'; sol.i[k[0]] = m; }); }
		if (sol.n < 2) return !gdead; var m = glsl('sol', sol, Math.round(Math.min(900, Math.max(640, cv.width)) * fine), t, 0, e); if (!m) return false; var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = 'high'; c.drawImage(m, 0, 0, cv.width, cv.height); return true;
	};
	/* молния: ломаная с ветвями, каждый удар свой */
	function crack(r, x, y, x2, y2, d, lv, w, out) {
		var p = [[x, y], [x2, y2]], i, j, q; for (j = 0; j < 6; j++) { q = [p[0]]; for (i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], nx = b[1] - a[1], ny = a[0] - b[0], k = (r() - .5) * d; q.push([(a[0] + b[0]) / 2 + nx * k, (a[1] + b[1]) / 2 + ny * k], b); } p = q; }
		out.push([p, w]); if (lv) for (i = 0; i < 4; i++) { j = Math.floor(6 + r() * (p.length - 16)); var o = p[j], g = Math.atan2(y2 - y, x2 - x) + (r() < .5 ? -1 : 1) * (.35 + r() * .7), l = Math.hypot(x2 - x, y2 - y) * (.16 + r() * .26); crack(r, o[0], o[1], o[0] + cos(g) * l, o[1] + sin(g) * l, d, lv - 1, w * .5, out); }
	}
	function strike(c, seed, x, y, x2, y2, a, w) {
		if (a <= .02) return; var r = rnd(seed * 7919 + 17), out = []; r(); r(); crack(r, x, y, x2, y2, .62, 2, w, out); c.lineJoin = c.lineCap = 'round';
		[[15, '110,80,255', .1], [6, '130,140,255', .3], [1.9, '240,245,255', 1]].forEach(function (k) { out.forEach(function (s) { c.strokeStyle = 'rgba(' + k[1] + ',' + a * k[2] * (.45 + .55 * s[1]) + ')'; c.lineWidth = k[0] * Math.max(.4, s[1]); c.beginPath(); s[0].forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); }); });
	}
	function flash(f) { return f < .06 ? f / .06 : Math.exp(-(f - .06) * 2.9) * (.7 + .3 * sin(f * 90)); }
	function shade(c, a, top, bot) { var q = c.createLinearGradient(0, 0, 0, top); q.addColorStop(0, 'rgba(0,2,12,' + a + ')'); q.addColorStop(1, 'rgba(0,2,12,0)'); c.fillStyle = q; c.fillRect(0, 0, 1000, top); q = c.createLinearGradient(0, bot, 0, 1000); q.addColorStop(0, 'rgba(0,2,12,0)'); q.addColorStop(.45, 'rgba(0,2,12,' + a * .8 + ')'); q.addColorStop(1, 'rgba(0,2,12,' + a + ')'); c.fillStyle = q; c.fillRect(0, bot, 1000, 1000 - bot); }
	function flare(c, x, y, s, a) { if (a <= 0) return; glow(c, x, y, s, '200,235,255', a * .7); c.fillStyle = 'rgba(255,255,255,' + a + ')'; for (var i = 0; i < 4; i++) { var g = i * Math.PI / 4, l = i % 2 ? s * .5 : s * 1.2; c.beginPath(); c.moveTo(x + cos(g) * l, y + sin(g) * l); c.lineTo(x - sin(g) * 1.8, y + cos(g) * 1.8); c.lineTo(x - cos(g) * l, y - sin(g) * l); c.lineTo(x + sin(g) * 1.8, y - cos(g) * 1.8); c.fill(); } }
	function thump(t) { var f = t * .95 % 1; return Math.exp(-Math.pow((f - .12) / .06, 2)) + .55 * Math.exp(-Math.pow((f - .37) / .08, 2)) - .25 * Math.exp(-Math.pow((f - .24) / .05, 2)); }

	/* ---------- сцены: L — слои, k — номер кадра, t — время, u — секунда внутри кадра, e — громкость ---------- */
	/* опорные точки для морфинга: глаза, нос, рот, подбородок, макушка, бока, плечи */
	var SEQ = ['m', 'j', 'f', 'h', 'g', 'i', 'k', 'c', 'e', 'd'], PT = {
		dyn: [.45, .39, .55, .39, .5, .415, .5, .47, .5, .565, .5, .265, .35, .415, .65, .415, .35, .62, .65, .62], m: [.42, .38, .58, .38, .5, .42, .5, .5, .5, .65, .5, .19, .27, .42, .73, .42, .3, .75, .7, .75],
		j: [.3, .45, .72, .45, .51, .47, .51, .6, .51, .7, .51, .25, .2, .5, .83, .5, .1, .85, .9, .85], f: [.57, .42, .71, .43, .655, .52, .65, .585, .67, .655, .6, .1, .46, .35, .75, .35, .15, .85, .85, .88],
		g: [.4, .345, .57, .345, .49, .44, .5, .525, .5, .565, .48, .04, .09, .17, .9, .17, .1, .85, .9, .85], h: [.24, .395, .42, .395, .28, .53, .28, .58, .3, .61, .4, .12, .22, .3, .6, .33, .17, .85, .83, .82],
		i: [.385, .47, .6, .46, .53, .6, .545, .69, .55, .79, .5, .08, .18, .4, .77, .4, .1, .97, .85, .97], k: [.43, .46, .6, .455, .5, .585, .5, .655, .5, .72, .55, .15, .33, .5, .73, .53, .35, .95, .85, .93],
		c: [.48, .3, .54, .3, .515, .33, .515, .36, .51, .39, .5, .19, .44, .32, .57, .31, .36, .55, .67, .54], e: [.475, .415, .535, .41, .51, .46, .51, .5, .52, .6, .5, .26, .43, .42, .6, .42, .28, .7, .75, .7],
		d: [.46, .4, .54, .4, .5, .46, .5, .5, .5, .53, .5, .2, .415, .36, .585, .36, .27, .62, .73, .62] };
	function emblem(c, L, a, k) { c.drawImage(L.i.b, 0, 0, 1000, 1000); add(c, function () { glow(c, 500, 420, 400, '255,160,50', .6); burst(c, 500, 420, 215, 400, 30, a, '255,200,110', .3); }); c.save(); c.translate(500, 420); var w = cos(a); c.scale(Math.abs(w) < .04 ? .04 : w, 1); c.drawImage(L.i.m, -230, -230, 460, 460); c.restore(); }
	function eclipse(c, L, u, t, e) {
		pic(c, L.i.a, 1, 500, 460, 1.06 + (u / 14) * .1 + e * .03, sin(t * .1) * .03); var X = 500, Y = 415, R = 150, m = X - 720 * (1 - ease((u - .5) / 5)) + 720 * ease((u - 9.4) / 4.2), tot = Math.exp(-Math.pow((m - X) / 45, 2));
		add(c, function () { twinkle(c, t, 50, .85); comet(c, t, 4.1, '255,220,190'); glow(c, X, Y, 480, '255,150,80', .55); }); var g = glsl('sun', L, Math.max(140, Math.min(600, GW * fine * .75)), t, 0, e + tot * .5, 1); if (g) c.drawImage(g, X - R / .4, Y - R / .4, R * 5, R * 5);
		c.save(); c.beginPath(); c.arc(X, Y, R * 2.3, 0, PI2); c.clip(); c.globalAlpha = ease(1 - (Math.abs(m - X) - R * 1.6) / (R * .6)); c.fillStyle = '#040208'; c.beginPath(); c.arc(m, Y, R * 1.015, 0, PI2); c.fill(); c.restore();
		if (tot > .03) add(c, function () { burst(c, X, Y, R, 330 + e * 200, 46, t, '255,235,215', tot * .5); c.strokeStyle = 'rgba(255,235,205,' + tot * .9 + ')'; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, R, 0, PI2); c.stroke(); flare(c, X + R * .72, Y - R * .7, 110 + 30 * sin(t * 3), tot); });
	}
	/* большие крылья: каждое перо отдельно */
	var FTH = null;
	function feather() { var m = mk(110, 420), c = m.getContext('2d'), i, y; c.beginPath(); c.moveTo(55, 418); c.bezierCurveTo(18, 330, 6, 150, 40, 30); c.bezierCurveTo(46, 8, 66, 4, 74, 26); c.bezierCurveTo(104, 150, 92, 330, 55, 418); c.closePath(); c.save(); c.clip(); var q = c.createLinearGradient(0, 420, 0, 0); q.addColorStop(0, '#ffe9b8'); q.addColorStop(.28, '#fffaf0'); q.addColorStop(.62, '#f1efff'); q.addColorStop(.86, '#c9d6ff'); q.addColorStop(1, '#8fc6ff'); c.fillStyle = q; c.fillRect(0, 0, 110, 420);
		q = c.createLinearGradient(0, 0, 110, 0); q.addColorStop(0, 'rgba(70,90,160,.5)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(.6, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(60,80,150,.62)'); c.fillStyle = q; c.fillRect(0, 0, 110, 420); c.lineWidth = 1; for (i = 0; i < 110; i++) { y = 414 - i * 3.7; c.strokeStyle = i % 3 ? 'rgba(110,120,190,.10)' : 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(56, y); c.quadraticCurveTo(28, y - 12, 2, y - 34); c.moveTo(56, y); c.quadraticCurveTo(84, y - 12, 108, y - 34); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(255,250,235,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(55, 418); c.quadraticCurveTo(52, 200, 58, 20); c.stroke(); c.strokeStyle = 'rgba(120,130,180,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(57, 418); c.quadraticCurveTo(54.5, 200, 60, 20); c.stroke(); return m; }
	function wings(c, t, e) { /* крылья ангела: дуга кости, четыре ряда перьев, всё внутри кадра */
		if (!FTH) FTH = feather(); var B = 9 * sin(t * .8), fl = sin(t * 1.15), fs = sin(t * 1.15 - .7); [-1, 1].forEach(function (d) {
			c.save(); c.translate(500 + d * 52, 352 + B); c.scale(d, 1); c.rotate(-.035 * fl);
			var bone = function (s) { var a = 1 - s, P1 = [60, -175 - 10 * fl], P2 = [178, -262 - 12 * fl], P3 = [252, -128 - 16 * fl]; return [3 * a * a * s * P1[0] + 3 * a * s * s * P2[0] + s * s * s * P3[0], 3 * a * a * s * P1[1] + 3 * a * s * s * P2[1] + s * s * s * P3[1]]; };
			[[24, 1, .95, 46, 0], [22, .67, .96, 40, 4], [20, .43, .97, 33, 6], [19, .26, 1, 26, 6], [21, .135, 1, 19, 3]].forEach(function (r, z) { for (var i = 0; i < r[0]; i++) {
				var s = i / (r[0] - 1), b = bone(.05 + s * .95), an = Math.PI - .02 - s * .28 - Math.pow(s, 5) * .16 + fs * .045 * s + sin(t * 1.9 - i * .45 + z) * .012, l = (250 + 262 * Math.sin(Math.min(1, s * 1.12) * 1.5)) * r[1] * (1 - .3 * Math.pow(s, 7)); if (z > 2) an -= .12;
				c.save(); c.translate(b[0], b[1] + r[4]); c.rotate(an); c.globalAlpha = r[2]; c.drawImage(FTH, -r[3] / 2, -l, r[3], l); c.restore(); } });
			c.restore(); });
	}
	/* звёздный тетраэдр, медленно вращается вокруг ангела */
	function merkaba(c, t, X, Y, R) {
		var V = [[0, -1, 0]], i, j, k; for (i = 0; i < 3; i++) V.push([Math.sqrt(8) / 3 * cos(i * PI2 / 3), 1 / 3, Math.sqrt(8) / 3 * sin(i * PI2 / 3)]);
		[1, -1].forEach(function (q) { var g = t * .34 * q, A = V.map(function (p) { var x = p[0] * cos(g) - p[2] * sin(g), z = p[0] * sin(g) + p[2] * cos(g), f = 1 / (1 + z * .12); return [X + x * R * f, Y + p[1] * q * R * f, z]; });
			for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) { var h = .5 - (A[i][2] + A[j][2]) * .22; [[7, .10], [1.6, .75]].forEach(function (w) { c.strokeStyle = 'rgba(' + (q > 0 ? '255,214,120' : '150,235,255') + ',' + w[1] * h + ')'; c.lineWidth = w[0]; c.beginPath(); c.moveTo(A[i][0], A[i][1]); c.lineTo(A[j][0], A[j][1]); c.stroke(); }); k = (t * .22 + i * .31 + j * .17) % 1; glow(c, A[i][0] + (A[j][0] - A[i][0]) * k, A[i][1] + (A[j][1] - A[i][1]) * k, 15, '255,250,220', .9 * h); }
			A.forEach(function (p, i) { flare(c, p[0], p[1], 34, .3 + .5 * Math.pow(.5 + .5 * sin(t * 1.5 + i * 1.7 + q), 3)); }); });
	}
	var SC = {
		atmosphere: { n: 1, d: function (c, L, k, t, u, e) { gsc(c, L, 'sky', t, u, e); add(c, function () { if (cos(t * .19) < 0) comet(c, t, 5.3, '200,230,255'); }); shade(c, .5, 190, 740); } },
		time: { n: 1, d: function (c, L, k, t, u, e) {
			gsc(c, L, 'time', t, u, e); var X = 500, Y = 430, i, s = t % 60, m = Math.floor(s);
			add(c, function () {
				c.lineCap = 'round'; for (i = 0; i < 60; i++) { var g = i / 60 * PI2 - Math.PI / 2, on = (m + 60 - i) % 60, h = Math.max(.2, 1 - on * .09), r = i % 5 ? 12 : 24; c.strokeStyle = on < 11 ? 'rgba(255,215,130,' + h + ')' : 'rgba(150,200,255,' + h + ')'; c.lineWidth = i % 5 ? 2.2 : 4; c.beginPath(); c.moveTo(X + cos(g) * 296, Y + sin(g) * 296); c.lineTo(X + cos(g) * (296 + r), Y + sin(g) * (296 + r)); c.stroke(); }
				g = s / 60 * PI2 - Math.PI / 2; for (i = 0; i < 26; i++) { var a = g - i * .022; c.strokeStyle = 'rgba(255,205,110,' + (1 - i / 26) * .5 + ')'; c.lineWidth = 5; c.beginPath(); c.arc(X, Y, 308, a - .024, a); c.stroke(); } flare(c, X + cos(g) * 308, Y + sin(g) * 308, 34, 1);
				for (i = 0; i < 3; i++) { c.strokeStyle = 'rgba(140,190,255,' + (.34 - i * .08) + ')'; c.lineWidth = 1.6; c.setLineDash([90 + i * 50, 26, 8, 26]); c.lineDashOffset = t * (i % 2 ? 26 : -34) * (1 + i * .4); c.beginPath(); c.arc(X, Y, 338 + i * 15, 0, PI2); c.stroke(); } c.setLineDash([]);
			}); shade(c, .6, 190, 690);
		} },
		love: { n: 1, m: function (c, t, e) { var b = 1 + .036 * thump(t) + e * .03; c.translate(490, 520); c.scale(b, b); c.translate(-490, -520); }, d: function (c, L, k, t, u, e) {
			var b = thump(t); c.fillStyle = '#fff'; c.fillRect(0, 0, 1000, 1000); glow(c, 490, 520, 700, '255,40,70', .1 + .16 * Math.max(0, b) + e * .3); c.save(); c.globalCompositeOperation = 'multiply'; pic(c, L.i.a, 1, 490, 520, 1 + .036 * b + e * .03); c.restore();
			add(c, function () { glow(c, 330 + 20 * b, 340, 260, '255,120,120', .16 + .2 * Math.max(0, b)); });
		} },
		creation: { n: 1, d: function (c, L, k, t, u, e) {
			gsc(c, L, 'rain', t, u, e); add(c, function () { glow(c, 500, 350, 520, '255,226,160', .42 + e * .3); glow(c, 500, 600, 380, '90,220,255', .16); merkaba(c, t, 500, 440, 330); });
			wings(c, t, e); gsc(c, L, 'angel', t, u, e);
			add(c, function () { for (var i = 0; i < 26; i++) { var s = ST[i], f = (t * .06 * s[4] + s[3]) % 1, x = 500 + (s[0] - 500) * .62 + sin(t * .7 + s[3]) * 16, y = 830 - f * 640; glow(c, x, y, 5 + s[2] * 4, i % 3 ? '255,224,150' : '150,235,255', sin(f * Math.PI) * .9); } }); shade(c, .6, 110, 790);
		} },
		dreamlore: { n: 1, d: function (c, L, k, t, u, e) {
			gsc(c, L, 'galaxy', t, u, e, 1); add(c, function () { twinkle(c, t, 34, .8); comet(c, t, 4.7, '190,215,255'); comet(c, t + 2.9, 7.3, '255,210,150'); }); shade(c, .5, 180, 720);
		} },
		dao: { n: 1, d: function (c, L, k, t, u, e) {
			gsc(c, L, 'dao', t, u, e); add(c, function () { for (var i = 0; i < 2; i++) { var f = (t * .8 + i * .5) % 1, s = Math.floor(t * .8 + i * .5) * 2 + i, g = (s * 2.399) % PI2, h = g + 1 + (s % 3) * .4; strike(c, s, 500 + cos(g) * 234, 392 + sin(g) * 234, 500 + cos(h) * 234, 392 + sin(h) * 234, flash(f) * .6, .5); } }); shade(c, .6, 130, 730);
		} },
		quasar: { n: 1, d: function (c, L, k, t, u, e) { gsc(c, L, 'quasar', t, u, e); shade(c, .5, 150, 700); } },
		quantum: { n: 1, d: function (c, L, k, t, u, e) {
			var a = ease((u - .2) / 2), away = ease((u - 13.2) / 2.4), w = cl((u - 2.1) / .2) * (1 - cl((u - 13) / .5)), b = a - away, X = 513, Y = 342; pic(c, L.i.space, 1, 500, 640, 1.07 + .05 * sin(t * .13), 0, sin(t * .09) * 22, sin(t * .11) * 8); add(c, function () { twinkle(c, t, 60, .9, .55); comet(c, t, 6.1, '190,210,255'); });
			var fr = t * 2, s = Math.floor(fr), f = fr - s, F = flash(f) * w; gsc(c, L, 'earth', t, u, e, w * (.35 + .65 * F + e));
			add(c, function () { if (!w) return;
				strike(c, s * 3 + 1, X, Y, 1010, 120 + (s * 37 % 160), F, 1.5); if (s % 2) strike(c, s * 3 + 2, X, Y, 540 + (s * 53 % 260), -20, F * .9, 1.1);
				c.save(); c.beginPath(); c.arc(420, 470, 203, 0, PI2); c.clip(); for (var i = 0; i < 3; i++) { var q = t * 2.3 + i / 3, m = Math.floor(q), g = 1.35 + ((m * 7 + i * 5) % 9) / 9 * 1.7; strike(c, m * 5 + i, X, Y, X + cos(g) * (190 + m % 4 * 45), Y + sin(g) * (190 + m % 4 * 45), flash(q - m) * w * .9, .7); }
				for (i = 0; i < 3; i++) { g = ((u - 2.1) * .42 + i / 3) % 1; if (u - 2.1 < i * .8) continue; c.strokeStyle = 'rgba(160,215,255,' + (1 - g) * .6 * w + ')'; c.lineWidth = 6 * (1 - g) + 1; c.beginPath(); c.arc(X, Y, g * 440, 0, PI2); c.stroke(); } c.restore(); });
			var dx = (1 - b) * 560 + sin(t * .9) * 2, dy = (1 - b) * 260 + sin(t * 1.3) * 2; c.save(); c.translate(1000 + dx, 640 + dy); c.rotate((1 - b) * .1 + sin(t * .8) * .004); c.translate(-1000, -640); c.shadowColor = 'rgba(80,170,255,' + (.75 + .25 * F) + ')'; c.shadowBlur = 26 * GW / 1000; c.drawImage(L.i.hand, 505, 335, 501, 341.6); c.restore(); add(c, function () { if (!w) return; c.lineCap = 'round'; for (var i = 0; i < 3; i++) { var q = t * 1.5 + i / 3, m = Math.floor(q), g = q - m, k0 = .06 + m * .37 % .5; strike(c, m * 7 + i, 540 + k0 * 380, 372 + k0 * 215 + i * 9, 540 + (k0 + .3) * 380, 385 + (k0 + .3) * 215 + i * 12, flash(g) * .55 * b, .35); } for (i = 0; i < 16; i++) { var s2 = ST[i], f2 = (t * .16 * s2[4] + s2[3]) % 1; glow(c, 985 - f2 * 460 + sin(s2[3] + t) * 14, 600 - f2 * 245 + cos(s2[3] * 2 + t) * 26, 5 + s2[2] * 3, '150,215,255', sin(f2 * Math.PI) * .8 * b); } });
			add(c, function () { if (!w) return; burst(c, X, Y, 6, 170 + 130 * F + e * 200, 26, t * 2, '225,225,255', .3 * w); glow(c, X, Y, 55 + 50 * F, '215,225,255', (.3 + .22 * F + 1.6 * Math.exp(-(u - 2.1) * 2.4)) * w); flare(c, X, Y, 70 + 50 * F, w); }); shade(c, .62, 170, 650);
		} },
		stellar: { n: 1, d: function (c, L, k, t, u, e) {
			var Z = 4 * C, T = (k * C + u) % Z, first = k * C + u < Z, B0 = 13, D = (Z - B0) / SEQ.length, M = 2, j = T < B0 ? -1 : Math.min(SEQ.length - 1, Math.floor((T - B0) / D)), l = T < B0 ? T : T - B0 - j * D;
			if (j < 0 && first && T < M) l = M; var zs = function (q, x) { return 1.02 + .014 * x; };
			if (!L.i.mm) { var m = L.i.mm = mk(800), g = m.getContext('2d'); g.scale(.8, .8); emblem(g, L, 0, 1); }
			var key = function (q) { return q === 'm' ? 'mm' : q; };
			if (l < M) { var A = j < 0 ? SEQ[SEQ.length - 1] : j ? SEQ[j - 1] : 'dyn', B = j < 0 ? 'dyn' : SEQ[j];
				if (A === 'dyn' || B === 'dyn') { if (!L.i.dyn) { L.i.dyn = mk(560); } var y = L.i.dyn.getContext('2d'); y.setTransform(.56, 0, 0, .56, 0, 0); eclipse(y, L, j < 0 ? T : 13.9, t, e); y.setTransform(1, 0, 0, 1, 0, 0); }
				var pa = PT[A], pb = PT[B], sa = A === 'dyn' ? 1 : zs(A, D + l), sb = B === 'dyn' ? 1 : zs(B, l), P = [], f = ease(l / M), n; for (n = 0; n < 10; n++) P.push(.5 + (pa[n * 2] - .5) * sa, .33 + (pa[n * 2 + 1] - .33) * sa, .5 + (pb[n * 2] - .5) * sb, .33 + (pb[n * 2 + 1] - .33) * sb);
				var G = glsl('morph', L, Math.max(140, Math.min(800, Math.max(GW, Math.min(GW * 1.5, 620)))), t, u, e, f, { t: [key(A), key(B)], p: new Float32Array(P), s: [sa, sb] }); if (G) c.drawImage(G, 0, 0, 1000, 1000);
			} else if (j < 0) eclipse(c, L, T, t, e); else if (SEQ[j] === 'm') { c.save(); c.translate(500, 330); c.scale(zs(0, l), zs(0, l)); c.translate(-500, -330); emblem(c, L, ease((l - M) / (D - M)) * PI2, 1); c.restore(); } else pic(c, L.i[SEQ[j]], 1, 500, 330, zs(0, l));
			if (j >= 0) { if (SEQ[j] === 'j' && l > M) add(c, function () { glow(c, 510, 480, 330, '255,130,30', sin((l - M) / (D - M) * Math.PI) * (.25 + .15 * sin(t * 2) + e * .5)); }); add(c, function () { twinkle(c, t, 46, .7); for (var i = 0; i < 24; i++) { var p = ST[i + 20], g = (t * (.05 + p[4] * .03) + p[3]) % 1; glow(c, p[0] + sin(t * .7 + p[3]) * 30, 1000 - g * 1000, 9 + p[2] * 5, '255,190,110', sin(g * Math.PI) * .7); } }); }
			shade(c, j < 0 ? .55 : .7, 165, 650);
		} }
	};

	/* ---------- надписи ---------- */
	function gold(c, g, k) { /* золотая фаска, как в стиле слоя из Фотошопа */
		if (!g.gr) { var b = g.b, q = c.createLinearGradient(0, b[1], 0, b[3]); [[0, '#fffbe0'], [.12, '#e9cf86'], [.3, '#8a6a2c'], [.46, '#fff0b8'], [.6, '#b08a3e'], [.78, '#4d3a14'], [.9, '#d8b768'], [1, '#fff6d0']].forEach(function (s) { q.addColorStop(s[0], s[1]); }); g.gr = q; }
		c.lineJoin = 'round'; [['rgba(6,4,20,.9)', 7.5], ['#72ba95', 5.6], ['#241804', 4.7], [g.gr, 3.8]].forEach(function (s) { c.strokeStyle = s[0]; c.lineWidth = s[1] * k; g.p.forEach(function (p) { c.stroke(p.d); }); }); c.save(); c.translate(0, -.7 * k); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8 * k; g.p.forEach(function (p) { c.stroke(p.d); }); c.restore();
	}
	function water(c, L, t) { var q = L.wp || (L.wp = c.createPattern(L.i.water, 'repeat')); if (q.setTransform) q.setTransform(new DOMMatrix([.78, 0, 0, .78, sin(t * .35) * 60 + t * 9, t * 16])); return q; }
	function solid(c, g, p) { if (g.f === '#1a1fb0') { c.fillStyle = '#1b1fd0'; c.fill(p.d); c.strokeStyle = '#ecd28c'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(p.d); return; } if (g.f !== 'none') { if (g.s) { c.strokeStyle = g.s; c.lineWidth = g.w * 1.6; c.lineJoin = 'round'; c.stroke(p.d); } c.fillStyle = g.f; c.fill(p.d); } else { c.strokeStyle = g.s; c.lineWidth = 1.6; c.lineCap = 'round'; c.stroke(p.d); } }
	function bake(o, L) { /* готовая надпись: тень для чёткости, свечение, сама буква */
		var m = mk(o.w), c = m.getContext('2d'), s = o.w / 1000; c.setTransform(s, 0, 0, s, 0, 0); o.txt = m;
		if (o.k === 'stellar') {
			var a = o.msk = mk(o.w), x = a.getContext('2d'), h = o.sh = mk(o.w), y = h.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0); y.setTransform(s, 0, 0, s, 0, 0);
			L.g.forEach(function (g) { var k = g.id === 'artist' ? .72 : 1, i; y.fillStyle = y.strokeStyle = 'rgba(0,0,0,.6)'; y.lineWidth = 7 * k; y.shadowColor = '#000'; y.shadowBlur = 14 * s; for (i = 0; i < 5; i++) { y.save(); y.translate(0, 2.4 * i * k); g.p.forEach(function (p) { y.fill(p.d); y.stroke(p.d); }); y.restore(); if (i) y.shadowBlur = 0; }
				x.fillStyle = '#fff'; g.p.forEach(function (p) { x.fill(p.d); }); c.save(); c.beginPath(); g.p.forEach(function (p) { c.save(); c.clip(p.d); c.strokeStyle = 'rgba(0,0,30,.5)'; c.lineWidth = 13 * k; c.stroke(p.d); c.restore(); }); c.restore(); gold(c, g, k); }); return;
		}
		L.g.forEach(function (g) { if (g.f !== 'none') { c.shadowColor = o.k === 'love' ? 'rgba(90,0,14,.95)' : 'rgba(0,3,24,.95)'; c.shadowBlur = 9 * s; c.shadowOffsetY = 2.5 * s; for (var n = 0; n < 3; n++) g.p.forEach(function (p) { solid(c, g, p); }); } c.shadowOffsetY = 0; c.shadowColor = g.glow; c.shadowBlur = (g.id === 'rays' ? 9 : 17) * s; for (n = 0; n < (g.id === 'rays' ? 1 : 2); n++) g.p.forEach(function (p) { solid(c, g, p); }); c.shadowBlur = 0; g.p.forEach(function (p) { solid(c, g, p); }); });
	}
	var tmp = mk(8), t2 = mk(8);
	function wet(o, L, t) { /* вода течёт внутри букв */
		if (t2.width !== o.w) t2.width = t2.height = o.w; var g = t2.getContext('2d'), s = o.w / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, o.w, o.w); g.drawImage(o.msk, 0, 0); g.globalCompositeOperation = 'source-in'; g.setTransform(s, 0, 0, s, 0, 0); g.fillStyle = water(g, L, t); g.fillRect(0, 0, 1000, 1000); g.setTransform(1, 0, 0, 1, 0, 0); return t2;
	}
	function letters(c, o, L, u, t, fix) {
		var s = Math.max(1, 460 / o.w), full = u > L.end && u < OUT;
		if (full) {
			var a = cl((u - L.end) / .5), i; if (a < 1) L.g.forEach(function (g) { g.p.forEach(function (p) { solid(c, g, p); }); }); c.globalAlpha = a; if (o.sh) { c.drawImage(o.sh, 0, 0, 1000, 1000); c.drawImage(wet(o, L, t), 0, 0, 1000, 1000); } c.drawImage(o.txt, 0, 0, 1000, 1000); c.globalAlpha = 1; for (i = 0; i < 3; i++) shine(c, o, (u - L.end - .4 - i * 2.9) / 1.4); return;
		}
		L.g.forEach(function (g) {
			g.p.forEach(function (p, i) {
				var v = u < OUT ? cl((u - g.t - i * g.st) / 1.05) : 1 - cl((u - OUT - (i / g.p.length) * .55) / .6); if (v <= 0) return; var f = ease((v - .5) / .5), d = cl(v / .72);
				if (f > 0) { c.globalAlpha = f; solid(c, g, p); }
				if (v < 1) { c.globalAlpha = 1 - Math.pow(f, 3); c.setLineDash([p.l * d + .1, p.l * 1.1]); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = o.k === 'stellar' ? '#ffcf6a' : g.glow; c.lineWidth = 9 * s; c.globalAlpha *= .45; c.stroke(p.d); c.globalAlpha /= .45; c.strokeStyle = '#fff'; c.lineWidth = 2.2 * s; c.stroke(p.d); c.setLineDash([]); if (Math.random() < .3 && o.sp.length < 70) o.sp.push([p.x + Math.random() * 30, p.y - Math.random() * 40, (Math.random() - .5) * 90, -20 - Math.random() * 90, 0, 2 + Math.random() * 3]); }
				c.globalAlpha = 1;
			});
		});
	}
	function shine(c, o, f) {
		if (f <= 0 || f >= 1) return; if (tmp.width !== o.w) tmp.width = tmp.height = o.w; var g = tmp.getContext('2d'), w = o.w, x = (f * 1.7 - .35) * w; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, w); if (o.msk) g.drawImage(o.msk, 0, 0); g.drawImage(o.txt, 0, 0); g.globalCompositeOperation = 'source-in';
		var q = g.createLinearGradient(x - w * .16, 0, x + w * .16, w * .1); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); c.save(); c.globalAlpha = .75; c.globalCompositeOperation = 'lighter'; c.drawImage(tmp, 0, 0, 1000, 1000); c.restore();
	}

	/* ---------- один кадр обложки ---------- */
	function frame(o, now) {
		var L = lib[o.k], S = SC[o.k], c = o.c, t = (now - o.t0) / 1000, k = Math.floor(t / C), u = t - k * C, s = o.w / 1000, e = beat, T = t + o.ph;
		if (gdead) return; if (!o.txt) bake(o, L); GW = o.w;  c.setTransform(s, 0, 0, s, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; S.d(c, L, k, T, u, e);
		if (S.n > 1 && S.w === 'iris' && u > SW) {
			var f = ease((u - SW) / (C - SW - .1)), x = S.at[0], y = S.at[1], i; c.save(); c.beginPath();
			c.arc(x, y, f * 900, 0, PI2);
			c.save(); c.clip(); S.d(c, L, k + 1, T, 0, e); c.restore(); if (f < 1) { c.globalCompositeOperation = o.k === 'love' ? 'source-over' : 'lighter'; c.strokeStyle = o.k === 'love' ? 'rgba(255,60,90,' + (1 - f) + ')' : 'rgba(190,225,255,' + (1 - f) * .8 + ')'; c.lineWidth = 12; c.stroke(); } c.restore();
		}
		c.save(); if (S.m) S.m(c, T, e); letters(c, o, L, u, T); c.restore();
		var dt = Math.min(.1, (now - (o.n || now)) / 1000); o.n = now; c.save(); if (o.k !== 'love') c.globalCompositeOperation = 'lighter'; c.fillStyle = o.k === 'love' ? '#ffd0d8' : '#fff';
		for (i = o.sp.length; i--;) { var p = o.sp[i]; p[4] += dt; if (p[4] > 1) { o.sp.splice(i, 1); continue; } p[0] += p[2] * dt; p[1] += p[3] * dt; p[3] += 130 * dt; c.globalAlpha = 1 - p[4]; c.fillRect(p[0], p[1], p[5], p[5]); } c.restore();
	}

	/* ---------- логотип: золото и живая вода ---------- */
	var LG = null, lgAt = 0, lgT = 0;
	function logo() {
		var im = D.querySelector('.logo .name img'); if (!im || LG) return; LG = { im: im };
		(window.MM_SVG ? Promise.resolve(window.MM_SVG.logo) : fetch(BASE + 'logo.svg').then(function (r) { return r.text(); })).then(function (x) {
			var d = new DOMParser().parseFromString(x, 'image/svg+xml'), vb = d.documentElement.getAttribute('viewBox').split(' '), w = new Image(); LG.w = +vb[2]; LG.h = +vb[3];
			LG.g = Array.prototype.map.call(d.querySelectorAll('g[id]'), function (g) { var b = [0, 1e4, 0, -1e4]; return { id: g.id, b: b, p: Array.prototype.map.call(g.querySelectorAll('path'), function (p) { var q = p.getAttribute('d'); (q.match(/-?[\d.]+ -?[\d.]+/g) || []).forEach(function (n) { var y = +n.split(' ')[1]; b[1] = Math.min(b[1], y); b[3] = Math.max(b[3], y); }); return { d: new Path2D(q) }; }) }; });
			w.onload = function () { LG.water = w; }; w.src = BASE + 'stellar-water.webp';
		}).catch(function () {});
	}
	function drawLogo(now) {
		var o = LG; if (!o || !o.water || now < lgAt || !o.im.offsetWidth) return; lgAt = now + 33 * Math.max(1, load / 19); var W = Math.round(Math.min(2000, o.im.offsetWidth * Math.min(2, devicePixelRatio || 1))), s = W / o.w, H = Math.round(o.h * s);
		if (o.W !== W) {
			o.W = W; o.cv = o.cv || mk(8); o.cv.width = W; o.cv.height = H; o.a = mk(W, H); o.b = mk(W, H); o.m = mk(W, H); o.t = mk(W, H); if (!o.cv.parentNode) { o.cv.setAttribute('aria-hidden', 'true'); o.im.parentNode.appendChild(o.cv); }
			var sh = o.a.getContext('2d'), gd = o.b.getContext('2d'), ms = o.m.getContext('2d'); [sh, gd, ms].forEach(function (c) { c.setTransform(s, 0, 0, s, 0, 0); });
			o.g.forEach(function (g) { var k = .8, i; g.gr = null; sh.fillStyle = sh.strokeStyle = 'rgba(0,0,0,.55)'; sh.lineWidth = 6 * k; sh.shadowColor = 'rgba(70,130,255,.9)'; sh.shadowBlur = 11 * s; for (i = 0; i < 4; i++) { sh.save(); sh.translate(0, 1.7 * i * k); g.p.forEach(function (p) { sh.fill(p.d); sh.stroke(p.d); }); sh.restore(); if (i) sh.shadowBlur = 0; } ms.fillStyle = '#fff'; g.p.forEach(function (p) { ms.fill(p.d); }); g.p.forEach(function (p) { gd.save(); gd.clip(p.d); gd.strokeStyle = 'rgba(0,0,40,.45)'; gd.lineWidth = 9 * k; gd.stroke(p.d); gd.restore(); }); gold(gd, g, k); });
		}
		var t = now / 1000, c = o.cv.getContext('2d'), x = o.t.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(o.m, 0, 0); x.globalCompositeOperation = 'source-in'; o.pt = o.pt || x.createPattern(o.water, 'repeat'); if (o.pt.setTransform) o.pt.setTransform(new DOMMatrix([s * .62, 0, 0, s * .62, (sin(t * .35) * 46 + t * 9) * s, t * 14 * s])); x.fillStyle = o.pt; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(80,130,255,.22)'; x.fillRect(0, 0, W, H);
		c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.drawImage(o.a, 0, 0); c.drawImage(o.t, 0, 0); c.drawImage(o.b, 0, 0);
		var f = (t % 6) / 1.7; if (f < 1) { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(o.m, 0, 0); x.drawImage(o.b, 0, 0); x.globalCompositeOperation = 'source-in'; var X = (f * 1.4 - .2) * W, q = x.createLinearGradient(X - W * .09, 0, X + W * .09, H * .3); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; c.drawImage(o.t, 0, 0); }
	}

	/* ---------- показ ---------- */
	var io = new IntersectionObserver(function (l) { l.forEach(function (x) { var o = x.target._mm; if (!o) return; o.vis = x.isIntersecting; if (o.vis) get(o.k); }); }, { rootMargin: '120px' });
	function scan() {
		list.forEach(function (o) { io.unobserve(o.el); }); list = [];
		D.querySelectorAll('[data-live]').forEach(function (el, i) {
			var k = el.dataset.live; if (!SC[k] || el._mm) { if (el._mm) { list.push(el._mm); io.observe(el); } return; }
			var cv = mk(8), o = el._mm = { el: el, k: k, cv: cv, c: cv.getContext('2d'), sp: [], ph: i * 2.7, i: i, at: 0 }; cv.setAttribute('aria-hidden', 'true'); list.push(o); io.observe(el);
			(el.closest('a') || el).addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && o.t0) { var u = (performance.now() - o.t0) / 1000 % C; if (u > lib[k].end + .5 && u < OUT) o.t0 -= (OUT - u) * 1000; } });
		});
	}
	function size(o) { var w = o.el.offsetWidth; if (!w) return false; w = Math.max(160, Math.min(900, Math.round(w * Math.min(w < 260 ? 1.5 : 2, devicePixelRatio || 1)))); if (Math.abs(w - o.w) > 4 || !o.w) { o.w = o.cv.width = o.cv.height = w; o.txt = null; } return true; }
	var load = 17, prev = 0;
	function loop(now) {
		requestAnimationFrame(loop); if (D.hidden) { prev = 0; return; } if (prev) load += (Math.min(100, now - prev) - load) * .05; prev = now; var heavy = Math.max(1, Math.min(4, Math.pow(load / 19, 2))); fine = heavy > 2 ? .55 : heavy > 1.3 ? .75 : 1; drawLogo(now); beat += ((MM.energy || 0) * .8 - beat) * .25; var t = performance.now(), q = list.filter(function (o) { return o.vis && lib[o.k] && lib[o.k].ok && now >= o.at; }).sort(function (a, b) { return a.at - b.at; });
		for (var i = 0; i < q.length; i++) {
			var o = q[i]; if (i && (i > (heavy > 1.3 ? 0 : 3) || performance.now() - t > 6)) break; if (!o.t0) { if (!size(o)) continue; o.t0 = now - (o.i % 9) * -350; o.el.appendChild(o.cv); }
			if (now < o.t0) { o.at = o.t0; frame(o, o.t0); continue; } if (!o.ck || now > o.ck) { size(o); o.ck = now + 1500; var r = o.el.getBoundingClientRect().width / o.el.offsetWidth; o.slow = r < .66; }
			frame(o, now); o.at = now + (o.slow ? 140 : 30) * heavy;
		}
	}
	MM.still = function (k, w, u) { var L = get(k); if (!L.ok) return null; var cv = mk(w), o = { k: k, w: w, cv: cv, c: cv.getContext('2d'), sp: [], ph: 0, t0: 0 }; Math.floor(u); frame(o, u * 1000); return cv.toDataURL('image/jpeg', .86); };
	D.addEventListener('mm:page', scan); scan(); logo(); requestAnimationFrame(loop);
})();
