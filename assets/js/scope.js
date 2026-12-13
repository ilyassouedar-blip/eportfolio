/* Écran d'oscilloscope de l'accueil : un signal FM (voie 1, ambre) et son message démodulé (voie 2, vert) */
(function () {
	var c = document.getElementById('scope');
	if (!c) return;
	var ctx = c.getContext('2d');
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var W, H, dpr, t0 = performance.now();
	var bootStart = null;          /* allumage de l'écran */
	var demod = 0, demodT = 0;     /* 0 = signal FM, 1 = message démodulé seul */

	function size() {
		dpr = Math.min(window.devicePixelRatio || 1, 2);
		W = c.clientWidth; H = c.clientHeight;
		c.width = W * dpr; c.height = H * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	function grid() {
		var cols = 14, rows = 8, i, x, y;
		ctx.lineWidth = 1;
		ctx.strokeStyle = 'rgba(61,220,151,0.07)';
		ctx.beginPath();
		for (i = 0; i <= cols; i++) { x = Math.round(W * i / cols) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
		for (i = 0; i <= rows; i++) { y = Math.round(H * i / rows) + 0.5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
		ctx.stroke();
		ctx.strokeStyle = 'rgba(61,220,151,0.16)';
		ctx.beginPath();
		ctx.moveTo(0, H / 2 + 0.5); ctx.lineTo(W, H / 2 + 0.5);
		ctx.moveTo(W / 2 + 0.5, 0); ctx.lineTo(W / 2 + 0.5, H);
		ctx.stroke();
		/* graduations fines sur les axes */
		ctx.strokeStyle = 'rgba(61,220,151,0.22)';
		ctx.beginPath();
		for (i = 0; i <= cols * 5; i++) { x = Math.round(W * i / (cols * 5)) + 0.5; ctx.moveTo(x, H / 2 - 4); ctx.lineTo(x, H / 2 + 4); }
		ctx.stroke();
	}

	var xEnd = 0;   /* limite droite des traces : colonne de gauche en mode trois colonnes */
	function trace(fn, color, glow, width) {
		ctx.save();
		ctx.lineJoin = 'round'; ctx.lineCap = 'round';
		ctx.strokeStyle = color; ctx.lineWidth = width;
		ctx.shadowColor = glow; ctx.shadowBlur = 10;
		ctx.beginPath();
		for (var x = 0; x <= xEnd; x += 2) {
			var y = fn(x);
			if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
		}
		ctx.stroke();
		ctx.restore();
	}

	function draw(now) {
		if (c.clientWidth !== W || c.clientHeight !== H) size();
		if (!W || !H) { if (!reduce) requestAnimationFrame(draw); return; }
		var t = reduce ? 2.2 : (now - t0) / 1000;
		if (bootStart === null) bootStart = now;
		var b = reduce ? 1 : Math.min(1, (now - bootStart) / 1700);
		var bo = b < 0.18 ? 0 : (function (k) { return k * k * (3 - 2 * k); })((b - 0.18) / 0.82);
		demod += ((reduce ? 0 : demodT) - demod) * 0.09;
		ctx.clearRect(0, 0, W, H);
		/* halo d'écran */
		var g = ctx.createRadialGradient(W * 0.72, H * 0.45, 20, W * 0.72, H * 0.45, W * 0.7);
		g.addColorStop(0, 'rgba(61,220,151,0.10)'); g.addColorStop(1, 'rgba(61,220,151,0)');
		ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
		grid();

		var leftEl = document.querySelector('.hero-left');
		var three = !!(leftEl && leftEl.offsetWidth > 0);
		var L = three ? leftEl.getBoundingClientRect().right - c.getBoundingClientRect().left : 0;
		xEnd = three ? Math.min(W, L + 40) : W;
		var span = three ? Math.max(L, 420) * 1.6 : Math.max(W, 900);
		/* message : sinusoïde lente ; porteuse modulée en fréquence par ce message */
		var msg = function (x) { return Math.sin((x / span) * Math.PI * 2 * 1.6 - t * 0.9); };
		var phase = function (x) {
			/* porteuse + intégrale du message (-cos) = modulation de fréquence */
			var fc = 0.024, u = (x / span) * Math.PI * 2 * 1.6 - t * 0.9;
			return x * fc * 2 * Math.PI - 5.2 * Math.cos(u) - t * 4;
		};
		var amp = H * 0.13 * bo;
		var fm = function (x) { return H * 0.40 + Math.sin(phase(x)) * amp; };
		ctx.globalAlpha = Math.min(1, b * 6) * (1 - 0.9 * demod);
		trace(fm, '#ffb020', 'rgba(255,176,32,0.7)', 2);
		ctx.globalAlpha = Math.min(1, b * 6);
		trace(function (x) { return H * 0.74 - msg(x) * amp * 0.9 * (1 + 0.25 * demod); }, '#3ddc97', 'rgba(61,220,151,' + (0.7 + 0.3 * demod) + ')', 2.2 + 1.3 * demod);
		ctx.globalAlpha = 1;

		/* voile pour garder le texte lisible à gauche */
		var v;
		if (three) {
			v = ctx.createLinearGradient(Math.max(0, L - 100), 0, Math.max(L + 10, 1), 0);
			v.addColorStop(0, 'rgba(12,26,33,0)'); v.addColorStop(1, 'rgba(12,26,33,0.97)');
			ctx.fillStyle = v; ctx.fillRect(Math.max(0, L - 100), 0, W, H);
			v = null;
		} else {
		v = ctx.createLinearGradient(0, 0, W, 0);
		var te = W < 700 ? 1 : Math.min(0.66, 700 / W); /* le texte reste sur fond calme, les traces vivent à droite */
		v.addColorStop(0, 'rgba(12,26,33,0.97)'); v.addColorStop(te, W < 700 ? 'rgba(12,26,33,0.82)' : 'rgba(12,26,33,0.93)'); v.addColorStop(Math.min(1, te + 0.18), 'rgba(12,26,33,0.1)'); v.addColorStop(1, 'rgba(12,26,33,0)');
		ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
		}
		/* fondu bas vers le fond de l'accueil */
		var f = ctx.createLinearGradient(0, H * 0.7, 0, H);
		f.addColorStop(0, 'rgba(12,26,33,0)'); f.addColorStop(1, 'rgba(12,26,33,1)');
		ctx.fillStyle = f; ctx.fillRect(0, H * 0.7, W, H * 0.3);


		/* lecture façon oscilloscope, en haut à droite */
		var tx = Math.max(W - 372, W * 0.52), ty = 22;
		var sx = three ? 28 : 112, sy = three ? 18 : 0;   /* en trois colonnes : lecture empilée à gauche */
		if (three) tx = 28;
		if (W >= 700) {
		ctx.save();
		ctx.font = '600 12px "Instrument Sans", sans-serif';
		ctx.textBaseline = 'top';
		ctx.fillStyle = demod > 0.5 ? 'rgba(255,176,32,0.35)' : '#ffb020'; ctx.fillText('1   2.00 V/div', tx, ty);
		ctx.fillStyle = '#3ddc97'; ctx.fillText('2   1.00 V/div', three ? tx : tx + 112, three ? ty + sy : ty);
		ctx.fillStyle = 'rgba(201,216,211,0.8)'; ctx.fillText('50.0 \u00b5s/div', three ? tx : tx + 224, three ? ty + 2 * sy : ty);
		ctx.fillStyle = 'rgba(201,216,211,0.55)'; ctx.fillText(demod > 0.5 ? 'DEMOD  message out' : 'FM  fc \u2248 200 kHz', three ? tx : tx + 224, three ? ty + 3 * sy : ty + 18);
		/* repère de déclenchement */
		ctx.fillStyle = '#ffb020';
		ctx.beginPath(); ctx.moveTo(0, H * 0.40 - 6); ctx.lineTo(10, H * 0.40); ctx.lineTo(0, H * 0.40 + 6); ctx.fill();
		ctx.fillStyle = '#3ddc97';
		ctx.beginPath(); ctx.moveTo(0, H * 0.74 - 6); ctx.lineTo(10, H * 0.74); ctx.lineTo(0, H * 0.74 + 6); ctx.fill();
		ctx.restore();
		}
		if (!reduce) requestAnimationFrame(draw);
	}

	/* démodulation : on passe sur « Explore My Work » */
	var btn = document.querySelector('.hero-buttons .btn-outline');
	if (btn) {
		['mouseenter', 'focus'].forEach(function (ev) { btn.addEventListener(ev, function () { demodT = 1; }); });
		['mouseleave', 'blur'].forEach(function (ev) { btn.addEventListener(ev, function () { demodT = 0; }); });
	}

	size();
	window.addEventListener('resize', function () { size(); if (reduce) draw(0); });
	requestAnimationFrame(draw);
})();
