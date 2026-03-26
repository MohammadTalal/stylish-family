/* ===================================
   STYLISH FAMILY - Main JavaScript
   =================================== */

/* -------------------------------------------------
   GOOGLE REVIEWS CONFIGURATION
   -------------------------------------------------
   To use live Google Reviews, you need:
   1. A Google Cloud API key with Places API enabled
   2. Uncomment the <script> tag in index.html

   The Place ID below is for "Stylish Family clothing
   alteration & tailoring" in Burlington, ON.
   ------------------------------------------------- */
const GOOGLE_PLACE_ID = 'ChIJDf4i_Fyfoh0RAff' ; // Will be looked up by name if this doesn't work
const GOOGLE_PLACE_QUERY = 'Stylish Family clothing alteration & tailoring Burlington ON';
const GOOGLE_MAPS_LINK = 'https://maps.app.goo.gl/fnTKCbfurpve3A5t8';

// Google icon SVG (reused in templates)
const GOOGLE_ICON_SVG = `<svg class="google-icon-sm" viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>`;

/**
 * Called automatically when Google Maps JS API loads.
 * Fetches place details including reviews and renders them.
 */
function initGoogleReviews() {
  const mapDiv = document.getElementById('googleMap');
  const reviewsGrid = document.getElementById('reviewsGrid');
  if (!mapDiv || !reviewsGrid) return;

  const service = new google.maps.places.PlacesService(mapDiv);

  // Try direct Place ID first, fall back to text search
  fetchByPlaceId(service, reviewsGrid);
}

function fetchByPlaceId(service, reviewsGrid) {
  // First attempt: use text search to find the correct Place ID
  service.findPlaceFromQuery(
    {
      query: GOOGLE_PLACE_QUERY,
      fields: ['place_id']
    },
    (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results.length > 0) {
        fetchPlaceDetails(service, results[0].place_id, reviewsGrid);
      } else {
        console.log('Google Reviews: Could not find place. Showing fallback reviews.');
      }
    }
  );
}

function fetchPlaceDetails(service, placeId, reviewsGrid) {
  service.getDetails(
    {
      placeId: placeId,
      fields: ['name', 'rating', 'user_ratings_total', 'reviews', 'url']
    },
    (place, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && place) {
        renderGoogleReviews(place, reviewsGrid);
      } else {
        console.log('Google Reviews: Could not fetch details. Showing fallback reviews.');
      }
    }
  );
}

function renderGoogleReviews(place, reviewsGrid) {
  // Update the badge with real rating
  const ratingEl = document.getElementById('googleRating');
  const countEl = document.getElementById('googleCount');
  const starsEl = document.getElementById('googleStars');

  if (ratingEl && place.rating) {
    ratingEl.textContent = place.rating.toFixed(1);
  }
  if (countEl && place.user_ratings_total) {
    countEl.textContent = `Based on ${place.user_ratings_total} Google Reviews`;
  }
  if (starsEl && place.rating) {
    const fullStars = Math.round(place.rating);
    starsEl.innerHTML = '&#9733;'.repeat(fullStars) + '&#9734;'.repeat(5 - fullStars) +
      ` <span class="google-rating">${place.rating.toFixed(1)}</span>`;
  }

  // Render review cards
  if (place.reviews && place.reviews.length > 0) {
    // Sort by rating (highest first), then take up to 6
    const reviews = place.reviews
      .filter(r => r.rating >= 4) // Only show 4+ star reviews
      .sort((a, b) => b.rating - a.rating || b.time - a.time)
      .slice(0, 6);

    if (reviews.length > 0) {
      // Clear fallback reviews
      reviewsGrid.innerHTML = '';

      reviews.forEach(review => {
        reviewsGrid.appendChild(createReviewCard(review));
      });
    }
  }
}

function createReviewCard(review) {
  const card = document.createElement('div');
  card.className = 'testimonial';

  const stars = '&#9733;'.repeat(review.rating) + '&#9734;'.repeat(5 - review.rating);
  const initials = getInitials(review.author_name);
  const timeAgo = review.relative_time_description || '';
  const text = review.text || 'Great experience!';
  // Truncate very long reviews
  const displayText = text.length > 280 ? text.substring(0, 277) + '...' : text;

  const profileLink = review.author_url || GOOGLE_MAPS_LINK;
  const photoHtml = review.profile_photo_url
    ? `<img src="${review.profile_photo_url}" alt="${review.author_name}" class="testimonial__photo">`
    : `<div class="testimonial__avatar">${initials}</div>`;

  card.innerHTML = `
    <div class="testimonial__source">
      ${GOOGLE_ICON_SVG}
      <span>Google Review</span>
    </div>
    <div class="testimonial__stars">${stars}</div>
    <p class="testimonial__text">"${displayText}"</p>
    <div class="testimonial__author">
      <a href="${profileLink}" target="_blank" rel="noopener">${photoHtml}</a>
      <div>
        <strong class="testimonial__name">${review.author_name}</strong>
        <span class="testimonial__role">${timeAgo}</span>
      </div>
    </div>
  `;

  return card;
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name[0].toUpperCase();
}

// Expose to global scope for Google Maps callback
window.initGoogleReviews = initGoogleReviews;


/* ===================================
   CORE SITE FUNCTIONALITY
   =================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Header Scroll Effect ---
  const header = document.getElementById('header');
  if (header && !header.classList.contains('header--solid')) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Mobile Navigation ---
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('open');
      document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
    });

    navMenu.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Scroll Reveal Animation ---
  const revealElements = document.querySelectorAll(
    '.service-card, .process__step, .testimonial, .gallery__item, ' +
    '.faq__item, .contact__info-card, .repair-item, .about__content, ' +
    '.about__images, .service-detail__content, .service-detail__image'
  );

  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('reveal', 'visible');
          }, i * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  // --- Counter Animation ---
  const counters = document.querySelectorAll('.stat__number[data-count]');

  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const duration = 2000;
          const start = performance.now();

          const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased).toLocaleString();
            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };

          requestAnimationFrame(animate);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));
  }

  // --- FAQ Accordion ---
  const faqItems = document.querySelectorAll('.faq__item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq__question');
    if (question) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  // --- Contact Form ---
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputs = contactForm.querySelectorAll('[required]');
      let valid = true;

      inputs.forEach(input => {
        if (!input.value.trim()) {
          input.style.borderColor = '#e74c3c';
          valid = false;
        } else {
          input.style.borderColor = 'transparent';
        }
      });

      if (valid) {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'block';

        setTimeout(() => {
          contactForm.reset();
          contactForm.style.display = 'block';
          formSuccess.style.display = 'none';
        }, 5000);
      }
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
