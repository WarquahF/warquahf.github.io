import { animate } from 'animejs';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = Array.from(document.querySelectorAll('.reveal'));

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('in'));
} else {
  document.documentElement.classList.add('motion-ready');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const siblings = Array.from(entry.target.parentElement?.querySelectorAll(':scope > .reveal') ?? []);
      const delay = Math.max(0, siblings.indexOf(entry.target)) * 80;
      entry.target.classList.add('in');
      animate(entry.target, {
        opacity: [0, 1],
        translateY: [28, 0],
        duration: 850,
        delay,
        ease: 'out(3)',
        onComplete: () => {
          entry.target.style.removeProperty('opacity');
          entry.target.style.removeProperty('transform');
        },
      });
    });
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });

  revealItems.forEach((item) => observer.observe(item));
}

// Keep Lenis for smooth anchor scrolling; Anime.js owns the reveal motion.
if (window.Lenis) {
  const lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
  window.__lenis = lenis;
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest?.('a[href^="#"]');
    if (!anchor || anchor.getAttribute('href').length < 2) return;
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -12 });
  });
}
