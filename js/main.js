/**
 * Dra. Patrícia Botelho Marandola - Scripts e Interações
 * Desenvolvido por: Mickael Soares
 */

document.addEventListener('DOMContentLoaded', () => {
  // Inicializa os ícones Lucide
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Header scroll shadow effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header?.classList.add('header-scrolled');
    } else {
      header?.classList.remove('header-scrolled');
    }
  });

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Accordion FAQ: Fecha os outros itens ao abrir um novo
  const faqItems = document.querySelectorAll('#faq details');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((otherItem) => {
          if (otherItem !== item && otherItem.open) {
            otherItem.open = false;
          }
        });
      }
    });
  });

  // Smooth scroll com offset para compensar o header fixo
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 80;
        const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight;

        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });

  // Lightbox da galeria de resultados
  const lightbox = document.getElementById('resultado-lightbox');
  const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-item]'));
  if (lightbox && lightboxTriggers.length > 0) {
    const imgEl = document.getElementById('lightbox-img');
    const tagEl = document.getElementById('lightbox-tag');
    const titleEl = document.getElementById('lightbox-title');
    const descEl = document.getElementById('lightbox-desc');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    let currentIndex = 0;

    const renderLightbox = (index) => {
      currentIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
      const trigger = lightboxTriggers[currentIndex];
      const img = trigger.querySelector('img');
      const rawSrc = trigger.dataset.lightboxSrc || '';
      imgEl.src = /^assets\/[a-zA-Z0-9._-]+$/.test(rawSrc) ? rawSrc : '';
      imgEl.alt = img ? img.alt : (trigger.dataset.lightboxTitle || '');
      tagEl.textContent = trigger.dataset.lightboxTag || '';
      titleEl.textContent = trigger.dataset.lightboxTitle || '';
      descEl.textContent = trigger.dataset.lightboxDesc || '';
    };

    const openLightbox = (index) => {
      renderLightbox(index);
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
      document.body.classList.add('overflow-hidden');
    };

    const closeLightbox = () => {
      lightbox.classList.add('hidden');
      lightbox.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    };

    lightboxTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => openLightbox(index));
    });

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => renderLightbox(currentIndex - 1));
    nextBtn?.addEventListener('click', () => renderLightbox(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    });
  }

  // Oculta o botão flutuante do WhatsApp ao chegar no rodapé
  const whatsappFloatBtn = document.getElementById('whatsapp-float-btn');
  const footer = document.querySelector('footer');
  if (whatsappFloatBtn && footer && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        const isFooterVisible = entries[0].isIntersecting;
        whatsappFloatBtn.classList.toggle('opacity-0', isFooterVisible);
        whatsappFloatBtn.classList.toggle('pointer-events-none', isFooterVisible);
        whatsappFloatBtn.classList.toggle('scale-90', isFooterVisible);
      },
      { threshold: 0.05 }
    );
    footerObserver.observe(footer);
  }
});


// =============================================================
// Scrollytelling Cinematográfico (GSAP + ScrollTrigger) & Carrossel 3D
// =============================================================
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  // 1. Animações GSAP + ScrollTrigger (respeitando prefers-reduced-motion)
  if (hasGsap && !prefersReducedMotion) {
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Barra de progresso de leitura no topo
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2
        }
      });
    }

    // Entrada cinematográfica no Hero (aguarda abertura se houver preloader)
    const heroItems = document.querySelectorAll('[data-hero-stagger]');
    const heroMedia = document.querySelector('[data-hero-media]');
    const heroImg = heroMedia?.querySelector('img');
    const heroBadge = document.querySelector('[data-hero-badge]');
    const heroSection = document.getElementById('hero');
    const preloader = document.getElementById('site-preloader');

    const playHeroEntrance = () => {
      const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      if (heroItems.length) {
        heroTl.from(heroItems, {
          y: 44,
          opacity: 0,
          duration: 0.95,
          stagger: 0.11,
          clearProps: 'transform,opacity'
        });
      }
      if (heroMedia) {
        heroTl.from(heroMedia, {
          clipPath: 'inset(14% 8% 14% 8% round 24px)',
          scale: 0.92,
          opacity: 0,
          duration: 1.1,
          clearProps: 'clipPath,opacity'
        }, 0.12);
      }
      if (heroImg) {
        heroTl.from(heroImg, { scale: 1.16, duration: 1.25, ease: 'power3.out' }, 0.12);
      }
      if (heroBadge) {
        heroTl.from(heroBadge, {
          y: 30,
          x: -20,
          opacity: 0,
          duration: 0.8,
          clearProps: 'opacity'
        }, 0.5);
      }
    };

    if (preloader) {
      document.body.classList.add('overflow-hidden');
      let finished = false;
      const finishPreloader = () => {
        if (finished) return;
        finished = true;
        document.body.classList.remove('overflow-hidden');
        gsap.to(preloader, {
          yPercent: -100,
          duration: 0.85,
          ease: 'power4.inOut',
          onStart: () => playHeroEntrance(),
          onComplete: () => {
            preloader.classList.add('is-done');
            if (typeof window.ScrollTrigger !== 'undefined') {
              ScrollTrigger.refresh();
            }
          }
        });
      };

      const introTl = gsap.timeline({ onComplete: finishPreloader });
      introTl
        .from('.preloader-logo', { scale: 0.82, y: 18, opacity: 0, duration: 0.75, ease: 'power3.out' })
        .from('.preloader-line', { scaleX: 0, duration: 0.55, ease: 'power2.out' }, '-=0.35')
        .from('.preloader-title', { y: 18, opacity: 0, duration: 0.65, ease: 'power3.out' }, '-=0.35')
        .from('.preloader-subtitle', { y: 12, opacity: 0, letterSpacing: '0.45em', duration: 0.65, ease: 'power3.out' }, '-=0.4')
        .to('.preloader-bar-fill', { scaleX: 1, duration: 1.65, ease: 'power2.inOut' }, '-=0.35')
        .to('.preloader-inner', { y: -14, opacity: 0, duration: 0.4, ease: 'power2.in' });

      // Permite pular clicando se o visitante quiser
      preloader.addEventListener('click', () => {
        introTl.kill();
        finishPreloader();
      });
    } else {
      playHeroEntrance();
    }

    // Parallax multicamadas no Hero vinculado ao scroll nativo
    if (heroSection && typeof window.ScrollTrigger !== 'undefined') {
      const heroTextCol = heroSection.querySelector('.space-y-6');
      if (heroTextCol) {
        gsap.to(heroTextCol, {
          y: -55,
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
      if (heroMedia) {
        gsap.to(heroMedia, {
          yPercent: -14,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
      if (heroImg) {
        gsap.to(heroImg, {
          scale: 1.14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        });
      }
      if (heroBadge) {
        gsap.to(heroBadge, {
          y: -95,
          x: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });
      }
    }

    // Curtain reveal (clip-path + zoom) na foto da seção Sobre
    const sobreImgBox = document.querySelector('#sobre .aspect-\\[4\\/3\\]');
    const sobreImg = sobreImgBox?.querySelector('img');
    if (sobreImgBox && typeof window.ScrollTrigger !== 'undefined') {
      gsap.from(sobreImgBox, {
        clipPath: 'inset(16% 0% 16% 0% round 24px)',
        y: 50,
        opacity: 0,
        duration: 1.05,
        ease: 'power4.out',
        clearProps: 'clipPath,transform,opacity',
        scrollTrigger: {
          trigger: sobreImgBox,
          start: 'top 84%',
          once: true
        }
      });
      if (sobreImg) {
        gsap.fromTo(sobreImg,
          { scale: 1.18, yPercent: -5 },
          {
            scale: 1.02,
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: '#sobre',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8
            }
          }
        );
      }
    }

    // Reveals marcantes em blocos e títulos
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.querySelector('.aspect-\\[4\\/3\\]')) return;
      gsap.from(el, {
        y: 48,
        scale: 0.96,
        opacity: 0,
        duration: 0.9,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Reveals 3D escalonados (cards de tratamentos, diferenciais e FAQ)
    document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      const items = Array.from(group.children);
      if (!items.length) return;
      gsap.from(items, {
        y: 60,
        rotationX: 12,
        scale: 0.92,
        opacity: 0,
        transformPerspective: 900,
        duration: 0.85,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true
        }
      });
    });

    // Tags de procedimentos ("Também realizamos") entrando em onda
    const tagPills = document.querySelectorAll('#tratamentos .flex-wrap span');
    if (tagPills.length) {
      gsap.from(tagPills, {
        y: 22,
        scale: 0.88,
        opacity: 0,
        duration: 0.5,
        stagger: 0.035,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: tagPills[0].parentElement,
          start: 'top 88%',
          once: true
        }
      });
    }
  } else {
    document.getElementById('site-preloader')?.classList.add('is-done');
  }

  // 2. Carrossel 3D Cinematográfico nos Resultados (#resultados-carousel-3d)
  const stage = document.getElementById('resultados-carousel-3d');
  if (stage) {
    const slides = Array.from(stage.querySelectorAll('[data-carousel-slide]'));
    const prevBtn = stage.querySelector('[data-carousel-prev]');
    const nextBtn = stage.querySelector('[data-carousel-next]');
    const dotsWrap = stage.querySelector('[data-carousel-dots]');
    let activeIdx = 0;
    let autoplayTimer = null;

    const getCircularOffset = (index, active, total) => {
      let diff = index - active;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    };

    const renderDots = () => {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel3d-dot' + (idx === activeIdx ? ' is-active' : '');
        dot.setAttribute('aria-label', `Ver resultado ${idx + 1}`);
        dot.setAttribute('aria-selected', String(idx === activeIdx));
        dot.addEventListener('click', () => {
          stopAutoplay();
          goTo(idx);
        });
        dotsWrap.appendChild(dot);
      });
    };

    const updateCarousel = (instant = false) => {
      const total = slides.length;
      const isCompact = window.innerWidth < 640;
      const spreadX = isCompact ? Math.min(window.innerWidth * 0.62, 235) : Math.min(window.innerWidth * 0.28, 340);
      const duration = instant || prefersReducedMotion ? 0 : 0.75;

      slides.forEach((slide, idx) => {
        const offset = getCircularOffset(idx, activeIdx, total);
        const abs = Math.abs(offset);
        const isActive = offset === 0;
        slide.classList.toggle('is-active', isActive);

        const targetX = offset * spreadX;
        const targetRotateY = prefersReducedMotion ? 0 : offset * -32;
        const targetScale = isActive ? 1.03 : abs === 1 ? 0.82 : 0.66;
        const targetOpacity = isActive ? 1 : abs === 1 ? (isCompact ? 0.35 : 0.74) : 0;
        const targetZ = isActive ? 30 : -170 * abs;

        if (hasGsap) {
          gsap.to(slide, {
            xPercent: -50,
            x: targetX,
            z: targetZ,
            rotateY: targetRotateY,
            scale: targetScale,
            opacity: targetOpacity,
            zIndex: 30 - abs * 10,
            duration,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        } else {
          slide.style.transform = `translate3d(calc(-50% + ${targetX}px), 0, ${targetZ}px) rotateY(${targetRotateY}deg) scale(${targetScale})`;
          slide.style.opacity = String(targetOpacity);
          slide.style.zIndex = String(30 - abs * 10);
        }
      });

      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((dot, idx) => {
          dot.classList.toggle('is-active', idx === activeIdx);
          dot.setAttribute('aria-selected', String(idx === activeIdx));
        });
      }
    };

    const goTo = (idx) => {
      activeIdx = (idx + slides.length) % slides.length;
      updateCarousel(false);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const startAutoplay = () => {
      if (prefersReducedMotion || autoplayTimer) return;
      autoplayTimer = setInterval(() => goTo(activeIdx + 1), 4600);
    };

    slides.forEach((slide, idx) => {
      slide.addEventListener('click', (e) => {
        stopAutoplay();
        if (idx !== activeIdx) {
          e.preventDefault();
          e.stopPropagation();
          goTo(idx);
        }
      });
    });

    prevBtn?.addEventListener('click', () => {
      stopAutoplay();
      goTo(activeIdx - 1);
    });
    nextBtn?.addEventListener('click', () => {
      stopAutoplay();
      goTo(activeIdx + 1);
    });

    stage.addEventListener('mouseenter', stopAutoplay);
    stage.addEventListener('mouseleave', startAutoplay);

    let touchStartX = 0;
    stage.addEventListener('touchstart', (e) => {
      stopAutoplay();
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goTo(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      }
    }, { passive: true });

    window.addEventListener('resize', () => updateCarousel(true));

    renderDots();
    if (hasGsap && !prefersReducedMotion && typeof window.ScrollTrigger !== 'undefined') {
      // Começa empilhado e abre em leque 3D quando o usuário chega na seção
      gsap.set(slides, { xPercent: -50, x: 0, z: -120, rotateY: 0, scale: 0.85, opacity: 0 });
      ScrollTrigger.create({
        trigger: stage,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          updateCarousel(false);
          startAutoplay();
        }
      });
    } else {
      updateCarousel(true);
    }
  }
});
