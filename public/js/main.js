// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    nav.classList.toggle('open');
  });
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      nav.classList.remove('open');
    });
  });
}

// Header scroll shadow
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}

// Active nav link
const navLinks = document.querySelectorAll('.nav-link');
const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
navLinks.forEach(link => {
  const href = link.getAttribute('href').replace(/\/$/, '') || '/';
  if (href === currentPath || (currentPath !== '/' && href !== '/' && currentPath.startsWith(href))) {
    link.classList.add('active');
  }
});

// Scroll animations
const fadeEls = document.querySelectorAll('.fade-up');
if (fadeEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  fadeEls.forEach(el => observer.observe(el));
}

// Contact form
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const submitBtn = contactForm.querySelector('[type="submit"]');
  const msgEl = document.getElementById('formMessage');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (msgEl) { msgEl.className = 'form-message'; msgEl.textContent = ''; }

    const data = Object.fromEntries(new FormData(contactForm));

    submitBtn.classList.add('btn-loading');
    submitBtn.textContent = 'Sending…';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success) {
        if (msgEl) {
          msgEl.className = 'form-message success';
          msgEl.textContent = json.message || "Thank you! We'll be in touch shortly.";
        }
        contactForm.reset();
      } else {
        throw new Error(json.error || 'Something went wrong.');
      }
    } catch (err) {
      if (msgEl) {
        msgEl.className = 'form-message error';
        msgEl.textContent = err.message;
      }
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.textContent = 'Send Enquiry';
    }
  });
}
