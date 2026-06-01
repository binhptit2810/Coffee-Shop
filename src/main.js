import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

import { init3DScene, handle3DScroll } from './scene3d';
import { initCoffeeSteam } from './steamEffect';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Sub-Systems
  init3DScene();
  initCoffeeSteam();
  initSmoothScroll();
  initLoader();
  initSpaceTabs();
  initBookingForm();
  initAudioControl();
  initMobileMenu();
  initScrollAnimations();
});

/* ----------------------------------------------------
   SMOOTH SCROLL (Lenis)
   ---------------------------------------------------- */
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth cubic-out
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
  });

  // Sync scroll with GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // Bind scroll progress events
  lenis.on('scroll', (e) => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? e.scroll / scrollHeight : 0;
    
    // 1. Update 3D Background Camera Scroll Depth
    handle3DScroll(progress);
    
    // 2. Update top progress bar width
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) {
      progressBar.style.width = `${progress * 100}%`;
    }
    
    // 3. Navigation bar state transition
    const header = document.querySelector('.header');
    if (header) {
      if (e.scroll > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // 4. Update Navigation active links based on section positions
    updateActiveNavLink(e.scroll);
  });
}

function updateActiveNavLink(scrollY) {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  
  let currentSectionId = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 150;
    const sectionHeight = section.offsetHeight;
    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      currentSectionId = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSectionId}`) {
      link.classList.add('active');
    }
  });
}

/* ----------------------------------------------------
   PREMIUM LOADER SCREEN
   ---------------------------------------------------- */
function initLoader() {
  const loader = document.getElementById('loader');
  
  // Ensure loader hides even if assets take slightly too long
  const forceHideTimeout = setTimeout(hideLoader, 4000);

  window.addEventListener('load', () => {
    clearTimeout(forceHideTimeout);
    // Add small delay to ensure rendering completes
    setTimeout(hideLoader, 1500);
  });

  function hideLoader() {
    if (!loader || loader.classList.contains('fade-out')) return;

    loader.classList.add('fade-out');
    document.body.classList.remove('loading');

    // Trigger Hero Entrance Animation
    animateHeroEntrance();
  }
}

function animateHeroEntrance() {
  // Setup stagger fade-in of text and visual elements
  gsap.fromTo('.hero-section .animate-item', 
    {
      opacity: 0,
      y: 40
    },
    {
      opacity: 1,
      y: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power3.out',
      delay: 0.4
    }
  );

  // Fade in nav header elements
  gsap.fromTo('.header', 
    { opacity: 0, y: -20 },
    { opacity: 1, y: 0, duration: 1, ease: 'power2.out', delay: 1.0 }
  );

  // Coffee cup subtle pop-in
  gsap.fromTo('.coffee-cup-wrapper',
    { scale: 0.9, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.5, ease: 'power4.out', delay: 0.6 }
  );
}

/* ----------------------------------------------------
   SCROLL REVEAL ANIMATIONS (GSAP ScrollTrigger)
   ---------------------------------------------------- */
function initScrollAnimations() {
  // 1. Intro Section Reveal
  gsap.fromTo('.intro-visual-panel',
    { opacity: 0, x: -60 },
    {
      opacity: 1, x: 0, duration: 1.2, ease: 'power3.out',
      scrollTrigger: {
        trigger: '.intro-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    }
  );

  gsap.fromTo('.intro-text-panel',
    { opacity: 0, x: 60 },
    {
      opacity: 1, x: 0, duration: 1.2, ease: 'power3.out',
      scrollTrigger: {
        trigger: '.intro-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    }
  );

  // 2. Signature Drinks Stagger
  gsap.fromTo('.sig-card',
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.signature-section',
        start: 'top 70%',
        toggleActions: 'play none none none'
      }
    }
  );

  // 3. Space Section Split Reveal
  gsap.fromTo('.space-text',
    { opacity: 0, x: -50 },
    {
      opacity: 1, x: 0, duration: 1.2, ease: 'power3.out',
      scrollTrigger: {
        trigger: '.space-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    }
  );

  gsap.fromTo('.space-visual',
    { opacity: 0, x: 50 },
    {
      opacity: 1, x: 0, duration: 1.2, ease: 'power3.out',
      scrollTrigger: {
        trigger: '.space-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    }
  );

  // 4. Menu Section Columns Reveal
  gsap.fromTo('.menu-column',
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 1.2,
      stagger: 0.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.menu-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    }
  );

  // 5. Booking Section Card Reveal
  gsap.fromTo('.booking-card',
    { opacity: 0, y: 60, scale: 0.96 },
    {
      opacity: 1, y: 0, scale: 1, duration: 1.4, ease: 'power4.out',
      scrollTrigger: {
        trigger: '.booking-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    }
  );
}

/* ----------------------------------------------------
   INTERACTIVE TABS (Space Section)
   ---------------------------------------------------- */
function initSpaceTabs() {
  const tabBtns = document.querySelectorAll('.space-tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const spaceImages = document.querySelectorAll('.space-main-img');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetIndex = parseInt(btn.getAttribute('data-index'), 10);

      // Reset Active Button States
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Swap Text Panels
      tabPanes.forEach(pane => pane.classList.remove('active'));
      const activePane = document.getElementById(`pane-${targetIndex}`);
      if (activePane) activePane.classList.add('active');

      // Swap Images with crossfade class
      spaceImages.forEach(img => img.classList.remove('active'));
      const activeImg = document.getElementById(`space-img-${targetIndex}`);
      if (activeImg) activeImg.classList.add('active');
    });
  });
}

/* ----------------------------------------------------
   BOOKING FORM HANDLING
   ---------------------------------------------------- */
function initBookingForm() {
  const form = document.getElementById('reservation-form');
  const successScreen = document.getElementById('booking-success-screen');
  const resetBtn = document.getElementById('btn-reset-booking');

  // Set default reservation date to today or tomorrow
  const dateInput = document.getElementById('booking-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today;
  }

  if (form && successScreen) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Submit Button Loading state
      const submitBtn = form.querySelector('.btn-submit');
      const origText = submitBtn.innerHTML;
      submitBtn.innerHTML = 'ĐANG XỬ LÝ...';
      submitBtn.disabled = true;

      // Simulate API post delay
      setTimeout(() => {
        submitBtn.innerHTML = origText;
        submitBtn.disabled = false;
        
        // Show Success screen with fade class
        successScreen.classList.add('show');
        
        // Clear fields safely
        form.reset();
        if (dateInput) {
          dateInput.value = new Date().toISOString().split('T')[0];
        }
      }, 1500);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        successScreen.classList.remove('show');
      });
    }
  }
}

/* ----------------------------------------------------
   AMBIENT AUDIO MANAGER
   ---------------------------------------------------- */
function initAudioControl() {
  const audioBtn = document.getElementById('audio-btn');
  const audio = document.getElementById('ambient-audio');
  
  if (audioBtn && audio) {
    // Set low ambient volume
    audio.volume = 0.15;

    audioBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => {
          audioBtn.classList.add('playing');
        }).catch(err => {
          console.warn("Audio play prevented by browser autoplay policy.", err);
        });
      } else {
        audio.pause();
        audioBtn.classList.remove('playing');
      }
    });
  }
}

/* ----------------------------------------------------
   MOBILE HAMBURGER INTERACTION
   ---------------------------------------------------- */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const overlay = document.querySelector('.mobile-nav-overlay');
  const links = document.querySelectorAll('.mobile-link');

  if (toggleBtn && overlay) {
    const toggleMenu = () => {
      const isOpen = toggleBtn.classList.contains('open');
      if (isOpen) {
        toggleBtn.classList.remove('open');
        overlay.classList.remove('open');
        if (lenis) lenis.start(); // enable scroll
      } else {
        toggleBtn.classList.add('open');
        overlay.classList.add('open');
        if (lenis) lenis.stop(); // block scroll when menu is active
      }
    };

    toggleBtn.addEventListener('click', toggleMenu);

    links.forEach(link => {
      link.addEventListener('click', () => {
        toggleBtn.classList.remove('open');
        overlay.classList.remove('open');
        if (lenis) lenis.start();

        // Smooth scroll to target section
        const targetId = link.getAttribute('href');
        if (lenis && targetId) {
          lenis.scrollTo(targetId);
        }
      });
    });
  }
}
