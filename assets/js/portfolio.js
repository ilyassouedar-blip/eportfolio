/* Portfolio SPA Navigation — IEO */
(function () {
	'use strict';

	var views    = document.querySelectorAll('.view');
	var navLinks = document.querySelectorAll('.nav-link');

	function showView(name) {
		if (!document.getElementById('view-' + name)) return;

		/* Désactiver tous les liens */
		navLinks.forEach(function (l) { l.classList.remove('active'); });

		/* Masquer toutes les vues et réinitialiser les animations scroll */
		views.forEach(function (v) {
			v.classList.remove('active');
			v.style.display = 'none';
			v.querySelectorAll('[data-animate]').forEach(function (el) {
				el.classList.remove('is-visible');
			});
		});

		/* Activer la vue cible avec animation */
		var target     = document.getElementById('view-' + name);
		var targetLink = document.querySelector('[data-section="' + name + '"]');

		target.style.display = 'block';
		target.offsetHeight;          /* force reflow pour déclencher la transition */
		target.classList.add('active');

		if (targetLink) targetLink.classList.add('active');

		/* URL & scroll */
		var url = name === 'home' ? window.location.pathname : '#' + name;
		history.pushState({ section: name }, '', url);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	/* Clics sur les liens de navigation */
	navLinks.forEach(function (link) {
		link.addEventListener('click', function (e) {
			e.preventDefault();
			showView(this.dataset.section);
		});
	});

	/* Boutons "retour accueil" dans les sections */
	document.querySelectorAll('[data-back]').forEach(function (btn) {
		btn.addEventListener('click', function (e) {
			e.preventDefault();
			showView('home');
		});
	});

	/* Bouton/logo retour accueil */
	var logo = document.getElementById('nav-logo');
	if (logo) {
		logo.addEventListener('click', function (e) {
			e.preventDefault();
			showView('home');
		});
	}

	/* Initialisation au chargement */
	/* Sans attendre « load » : une ressource lente (police, grosse image, réseau instable) ne doit jamais laisser la page blanche */
	var started = false;
	function init() {
		if (started) return;
		started = true;
		var hash = window.location.hash.slice(1);
		/* Cacher toutes les vues sauf home par défaut */
		views.forEach(function (v) { v.style.display = 'none'; });
		showView(hash && document.getElementById('view-' + hash) ? hash : 'home');
		document.body.classList.remove('is-preload');
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
	window.addEventListener('load', init);

	/* Navigation navigateur (précédent / suivant) */
	window.addEventListener('popstate', function (e) {
		var name = (e.state && e.state.section) || window.location.hash.slice(1) || 'home';
		showView(name);
	});

	/* Animations d'apparition au scroll (IntersectionObserver) */
	if ('IntersectionObserver' in window) {
		var scrollObserver = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
				}
			});
		}, { threshold: 0.12 });

		document.querySelectorAll('[data-animate]').forEach(function (el) {
			scrollObserver.observe(el);
		});
	} else {
		/* Fallback navigateurs anciens */
		document.querySelectorAll('[data-animate]').forEach(function (el) {
			el.classList.add('is-visible');
		});
	}


	/* ── Formspree AJAX submission ── */
	var contactForm = document.getElementById('contact-form');
	var formSuccess = document.getElementById('form-success');

	if (contactForm && formSuccess) {
		contactForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var data = new FormData(contactForm);
			fetch(contactForm.action, {
				method: 'POST',
				body: data,
				headers: { 'Accept': 'application/json' }
			}).then(function (res) {
				if (res.ok) {
					contactForm.style.display = 'none';
					formSuccess.style.display = 'flex';
				} else {
					res.json().then(function (json) {
						alert(json.errors ? json.errors.map(function(e){ return e.message; }).join(', ') : 'Something went wrong. Please try again.');
					});
				}
			}).catch(function () {
				alert('Network error. Please try again.');
			});
		});
	}

})();
