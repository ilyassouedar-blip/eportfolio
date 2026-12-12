/* Menu mobile + trace de progression de lecture */
(function () {
	var nav = document.getElementById('navbar'), btn = document.getElementById('nav-toggle'), bar = document.getElementById('progress');
	if (btn && nav) {
		btn.addEventListener('click', function () {
			var open = nav.classList.toggle('menu-open');
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		nav.querySelectorAll('.nav-link, .nav-logo').forEach(function (l) {
			l.addEventListener('click', function () { nav.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); });
		});
	}
	if (bar) {
		var tick = function () {
			var h = document.documentElement.scrollHeight - window.innerHeight;
			bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ')';
		};
		window.addEventListener('scroll', tick, { passive: true });
		window.addEventListener('resize', tick);
		tick();
	}
})();
