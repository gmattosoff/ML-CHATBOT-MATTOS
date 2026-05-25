/**
 * Main JS - BioVida Clínica
 * Smooth scroll, form validation, mobile menu
 */

document.addEventListener('DOMContentLoaded', function() {

    // Smooth scroll
    document.querySelectorAll('.scroll-link').forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                var offset = 80;
                var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: top, behavior: 'smooth' });

                var nav = document.querySelector('header nav');
                if (nav && nav.classList.contains('active')) {
                    nav.classList.remove('active');
                }
            }
        });
    });

    // Mobile menu toggle
    var menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            var nav = document.querySelector('header nav');
            if (nav) nav.classList.toggle('active');
        });
    }

    // Contact form
    var contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            var nome = document.getElementById('nome').value.trim();
            var email = document.getElementById('email').value.trim();

            if (!nome || !email) {
                alert('Por favor, preencha seu nome e e-mail.');
                return;
            }

            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Por favor, insira um e-mail válido.');
                return;
            }

            alert('Obrigado, ' + nome + '! Sua mensagem foi enviada com sucesso. Entraremos em contato em breve.');
            contactForm.reset();
        });
    }

    // Header scroll effect
    window.addEventListener('scroll', function() {
        var header = document.querySelector('header');
        if (header) {
            if (window.scrollY > 50) {
                header.style.padding = '8px 0';
                header.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
            } else {
                header.style.padding = '15px 0';
                header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.15)';
            }
        }
    });

    // Animate elements on scroll
    var observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.service-card, .team-card, .prep-card, .exam-item').forEach(function(el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});
