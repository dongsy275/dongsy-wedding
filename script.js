/**
 * ====================================================================
 * WEDDING INVITATION INTERACTIVE LOGIC
 * ====================================================================
 * Modern vanilla JS, zero dependencies, responsive, robust error handling.
 */

(function () {
  'use strict';

  // 1. CONFIGURATION RETRIEVAL & DEFAULTS
  const config = window.WEDDING_CONFIG || {};
  const groom = config.groom || {};
  const bride = config.bride || {};
  const events = config.events || [];
  const gallery = config.gallery || [];
  const music = config.music || {};
  const effects = config.effects || {};

  let currentGalleryIndex = 0;
  let openGalleryLightbox = null;
  let audioIsPlaying = false;
  let userInteracted = false;
  let triggerPlayAudio = null;
  let onAutoplaySucceeded = null;

  // 2. DOM INITIALIZATION ON LOAD
  document.addEventListener('DOMContentLoaded', () => {
    initHero();
    initCountdown();
    initCoupleSection();
    initEventsSection();
    initGallery();
    initRSVPAndWishes();
    initMusicPlayer();
    initWelcomeCover();
    initScrollAnimations();
    initQuickActions();
    if (effects.fallingPetals !== false) {
      initFallingPetals();
    }
  });

  // ==========================================
  // HERO & HEADER
  // ==========================================
  function initHero() {
    const groomNameEl = document.getElementById('hero-groom-name');
    const brideNameEl = document.getElementById('hero-bride-name');
    const heroQuoteEl = document.getElementById('hero-quote');
    const heroDateEl = document.getElementById('hero-display-date');
    const footerMonogramEl = document.getElementById('footer-monogram');
    const footerCoupleNamesEl = document.getElementById('footer-couple-names');
    const currentYearEl = document.getElementById('current-year');

    if (groomNameEl) groomNameEl.textContent = groom.shortName || groom.fullName || 'Minh Quân';
    if (brideNameEl) brideNameEl.textContent = bride.shortName || bride.fullName || 'Thu Hương';
    if (heroQuoteEl && config.weddingQuote) heroQuoteEl.textContent = `"${config.weddingQuote}"`;
    if (heroDateEl) heroDateEl.textContent = config.shortDate || config.displayDate || '25 . 12 . 2026';

    const groomInitial = (groom.shortName || 'Q')[0].toUpperCase();
    const brideInitial = (bride.shortName || 'H')[0].toUpperCase();
    if (footerMonogramEl) footerMonogramEl.textContent = `${groomInitial} & ${brideInitial}`;
    if (footerCoupleNamesEl) {
      footerCoupleNamesEl.textContent = `${groom.shortName || 'Minh Quân'} & ${bride.shortName || 'Thu Hương'}`;
    }
    if (currentYearEl) {
      const year = config.weddingDate ? new Date(config.weddingDate).getFullYear() : new Date().getFullYear();
      currentYearEl.textContent = isNaN(year) ? '2026' : year;
    }

    // Set page document title
    document.title = `${groom.shortName || 'Minh Quân'} & ${bride.shortName || 'Thu Hương'} - Thiệp Cưới Online`;
  }

  // ==========================================
  // COUNTDOWN TIMER
  // ==========================================
  function initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-minutes');
    const secsEl = document.getElementById('cd-seconds');
    const statusTitleEl = document.getElementById('countdown-status-title');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const targetDateStr = config.weddingDate || '2026-12-25T11:00:00';
    const targetTime = new Date(targetDateStr).getTime();

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (isNaN(targetTime)) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }

      if (distance < 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        if (statusTitleEl) statusTitleEl.textContent = '❤️ Ngày Chung Đôi Hạnh Phúc! ❤️';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(minutes).padStart(2, '0');
      secsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // ==========================================
  // COUPLE INTRODUCTION SECTION
  // ==========================================
  function initCoupleSection() {
    // Shared couple wedding photo
    const couplePhotoEl = document.getElementById('couple-photo');
    if (couplePhotoEl) {
      const defaultPhoto = './images/couple/special.jpg';
      couplePhotoEl.onerror = function () {
        if (!couplePhotoEl.dataset.fallbackApplied && couplePhotoEl.getAttribute('src') !== defaultPhoto) {
          couplePhotoEl.dataset.fallbackApplied = 'true';
          couplePhotoEl.src = defaultPhoto;
        }
      };
      couplePhotoEl.src = config.couplePhoto || defaultPhoto;

      const coupleFrameEl = couplePhotoEl.closest('.couple-photo-frame');
      if (coupleFrameEl) {
        const openSpecialInLightbox = () => {
          if (typeof openGalleryLightbox === 'function') {
            openGalleryLightbox(0);
          }
        };
        coupleFrameEl.addEventListener('click', openSpecialInLightbox);
        coupleFrameEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSpecialInLightbox();
          }
        });
      }
    }

    // Groom elements
    const groomFullname = document.getElementById('groom-fullname');
    const groomFather = document.getElementById('groom-father');
    const groomMother = document.getElementById('groom-mother');
    const groomBio = document.getElementById('groom-bio');
    const groomPhoneBtn = document.getElementById('groom-phone-btn');
    const groomFbBtn = document.getElementById('groom-fb-btn');

    if (groomFullname) groomFullname.textContent = groom.fullName || 'Nguyễn Minh Quân';
    if (groomFather) groomFather.textContent = `Ông: ${groom.fatherName || 'Nguyễn Văn Hùng'}`;
    if (groomMother) groomMother.textContent = `Bà: ${groom.motherName || 'Trần Thị Mai'}`;
    if (groomBio) groomBio.textContent = groom.bio || '';
    if (groomPhoneBtn) {
      if (groom.phone) {
        groomPhoneBtn.href = `tel:${groom.phone.replace(/\s+/g, '')}`;
      } else {
        groomPhoneBtn.style.display = 'none';
      }
    }
    if (groomFbBtn) {
      if (groom.facebook) {
        groomFbBtn.href = groom.facebook;
      } else {
        groomFbBtn.style.display = 'none';
      }
    }

    // Bride elements
    const brideFullname = document.getElementById('bride-fullname');
    const brideFather = document.getElementById('bride-father');
    const brideMother = document.getElementById('bride-mother');
    const brideBio = document.getElementById('bride-bio');
    const bridePhoneBtn = document.getElementById('bride-phone-btn');
    const brideFbBtn = document.getElementById('bride-fb-btn');

    if (brideFullname) brideFullname.textContent = bride.fullName || 'Lê Thu Hương';
    if (brideFather) brideFather.textContent = `Ông: ${bride.fatherName || 'Lê Quang Khải'}`;
    if (brideMother) brideMother.textContent = `Bà: ${bride.motherName || 'Phạm Thị Lan'}`;
    if (brideBio) brideBio.textContent = bride.bio || '';
    if (bridePhoneBtn) {
      if (bride.phone) {
        bridePhoneBtn.href = `tel:${bride.phone.replace(/\s+/g, '')}`;
      } else {
        bridePhoneBtn.style.display = 'none';
      }
    }
    if (brideFbBtn) {
      if (bride.facebook) {
        brideFbBtn.href = bride.facebook;
      } else {
        brideFbBtn.style.display = 'none';
      }
    }
  }

  // ==========================================
  // EVENT DETAILS & LOCATIONS SECTION
  // ==========================================
  function initEventsSection() {
    const container = document.getElementById('events-container');
    if (!container) return;

    container.innerHTML = '';

    events.forEach((ev) => {
      const isFeatured = Boolean(ev.featured || ev.isFeatured);
      const card = document.createElement('div');
      card.className = `event-card reveal ${isFeatured ? 'featured' : ''}`;

      // Google Calendar link builder
      const calTitle = encodeURIComponent(`${ev.title} - ${groom.shortName || 'Minh Quân'} & ${bride.shortName || 'Thu Hương'}`);
      const calLocation = encodeURIComponent(`${ev.venue}, ${ev.address}`);
      const calDetails = encodeURIComponent(ev.note || 'Trân trọng kính mời quý khách!');
      const calStart = ev.calendarDate ? `${ev.calendarDate}` : '20270102T100000';
      const calEnd = ev.calendarDate ? `${ev.calendarDate.slice(0, 8)}T140000` : '20270102T140000';
      const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${calTitle}&dates=${calStart}/${calEnd}&details=${calDetails}&location=${calLocation}`;

      card.innerHTML = `
        <h3 class="event-title">${escapeHTML(ev.title)}</h3>
        <div class="event-meta">
          <div class="event-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <div>
              <span class="event-venue-name">${escapeHTML(ev.time)} - Ngày ${escapeHTML(ev.date)}</span>
            </div>
          </div>

          <div class="event-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <div>
              <span class="event-venue-name">${escapeHTML(ev.venue)}</span>
              <span class="event-address">${escapeHTML(ev.address)}</span>
            </div>
          </div>

          ${ev.note ? `<p class="event-note">${escapeHTML(ev.note)}</p>` : ''}
        </div>

        ${ev.mapEmbedUrl ? `
          <div style="margin-top: 15px; border-radius: 8px; overflow: hidden; height: 160px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); border: 1px solid var(--border-light);">
            <iframe src="${ev.mapEmbedUrl}" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
        ` : ''}

        <div class="event-actions">
          <a href="${ev.mapUrl || '#'}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
            </svg>
            Chỉ Đường
          </a>
          <a href="${googleCalUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
            </svg>
            Lưu Vào Lịch
          </a>
        </div>
      `;

      container.appendChild(card);
    });
  }

  // ==========================================
  // PHOTO GALLERY & LIGHTBOX
  // ==========================================
  function initGallery() {
    const container = document.getElementById('gallery-container');
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close-btn');
    const lightboxPrev = document.getElementById('lightbox-prev-btn');
    const lightboxNext = document.getElementById('lightbox-next-btn');

    if (!container) return;

    container.innerHTML = '';

    gallery.forEach((photo, index) => {
      const item = document.createElement('div');
      item.className = 'gallery-item reveal';
      item.dataset.index = index;

      item.innerHTML = `
        <img src="${escapeHTML(photo.thumb || photo.url)}" alt="${escapeHTML(photo.title || 'Ảnh cưới')}" loading="lazy">
        <div class="gallery-overlay">
          <div class="gallery-zoom-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              <line x1="11" y1="8" x2="11" y2="14"></line>
              <line x1="8" y1="11" x2="14" y2="11"></line>
            </svg>
          </div>
          <h4 class="gallery-title">${escapeHTML(photo.title || '')}</h4>
        </div>
      `;

      item.addEventListener('click', () => {
        openLightbox(index);
      });

      container.appendChild(item);
    });

    function openLightbox(index) {
      if (!gallery[index]) return;
      currentGalleryIndex = index;
      lightboxImg.src = gallery[index].url;
      lightboxCaption.textContent = gallery[index].title || '';
      lightboxModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    openGalleryLightbox = openLightbox;

    function closeLightbox() {
      lightboxModal.classList.remove('active');
      document.body.style.overflow = '';
    }

    function showNextPhoto() {
      currentGalleryIndex = (currentGalleryIndex + 1) % gallery.length;
      openLightbox(currentGalleryIndex);
    }

    function showPrevPhoto() {
      currentGalleryIndex = (currentGalleryIndex - 1 + gallery.length) % gallery.length;
      openLightbox(currentGalleryIndex);
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxNext) lightboxNext.addEventListener('click', showNextPhoto);
    if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevPhoto);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNextPhoto();
      if (e.key === 'ArrowLeft') showPrevPhoto();
    });

    // Close when clicking overlay background
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  // ==========================================
  // RSVP & WISHES WALL (BACKEND API)
  // ==========================================
  function initRSVPAndWishes() {
    const rsvpForm = document.getElementById('rsvp-form');
    const wishesListContainer = document.getElementById('wishes-list-container');
    const wishesCounter = document.getElementById('wishes-counter');
    const submitBtn = document.getElementById('btn-submit-rsvp');
    const webhookUrl = (window.WEDDING_CONFIG?.rsvpSheetWebhookUrl || '').trim();

    let wishes = [];

    function formatWishTime(isoString) {
      if (!isoString) return 'Gần đây';
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return 'Gần đây';
      const hh = String(date.getHours()).padStart(2, '0');
      const mm = String(date.getMinutes()).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      const mo = String(date.getMonth() + 1).padStart(2, '0');
      return `${hh}:${mm} ${dd}/${mo}/${date.getFullYear()}`;
    }

    function renderWishes() {
      if (!wishesListContainer) return;
      wishesListContainer.innerHTML = '';

      if (wishesCounter) {
        wishesCounter.textContent = `${wishes.length} lời chúc`;
      }

      if (wishes.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'wishes-empty';
        emptyEl.textContent = 'Hãy là người đầu tiên gửi lời chúc phúc tới Cô Dâu & Chú Rể nhé!';
        wishesListContainer.appendChild(emptyEl);
        return;
      }

      wishes.forEach((w) => {
        const item = document.createElement('div');
        item.className = 'wish-item';
        const isAttending = w.attending !== 'no';
        const guestOfLabel = w.guestOf === 'bride' ? 'Nhà Gái' : 'Nhà Trai';
        const tagText = isAttending ? 'Tham dự' : 'Gửi lời chúc';

        item.innerHTML = `
          <div class="wish-author-row">
            <span class="wish-author">${escapeHTML(w.name)}</span>
            <div class="wish-tags">
              <span class="wish-guest-of">${escapeHTML(guestOfLabel)}</span>
              <span class="wish-tag">${tagText}</span>
            </div>
          </div>
          <p class="wish-content">${escapeHTML(w.message || w.content || '')}</p>
          <span class="wish-time">${escapeHTML(formatWishTime(w.createdAt))}</span>
        `;
        wishesListContainer.appendChild(item);
      });
    }

    async function loadWishes() {
      try {
        const res = webhookUrl
          ? await fetch(webhookUrl)
          : await fetch('/api/rsvps', { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        wishes = Array.isArray(data) ? data : [];
      } catch (err) {
        console.warn('Could not load RSVPs:', err);
        wishes = [];
      }
      renderWishes();
    }

    loadWishes();

    if (rsvpForm) {
      rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('guest-name');
        const wishesInput = document.getElementById('guest-wishes');
        const guestOfRadio = document.querySelector('input[name="guest-of"]:checked');
        const attendingRadio = document.querySelector('input[name="attending-status"]:checked');

        const name = nameInput ? nameInput.value.trim() : '';
        const message = wishesInput ? wishesInput.value.trim() : '';
        const guestOf = guestOfRadio ? guestOfRadio.value : 'groom';
        const attending = attendingRadio ? attendingRadio.value : 'yes';

        if (!name || !message) {
          showToast('Vui lòng nhập họ tên và lời chúc phúc!');
          return;
        }

        if (submitBtn) submitBtn.disabled = true;

        try {
          const payload = { name, guestOf, attending, message };
          let newWish;

          if (webhookUrl) {
            const res = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify(payload)
            });

            if (!res.ok) {
              throw new Error(`HTTP ${res.status}`);
            }

            let created = null;
            try {
              created = await res.json();
            } catch {
              created = null;
            }

            newWish = (created && typeof created === 'object' && created.name)
              ? { createdAt: new Date().toISOString(), guestOf, ...created }
              : { ...payload, createdAt: new Date().toISOString() };
          } else {
            const res = await fetch('/api/rsvps', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });

            if (!res.ok) {
              throw new Error(`HTTP ${res.status}`);
            }

            newWish = await res.json();
          }

          wishes.unshift(newWish);
          renderWishes();
          rsvpForm.reset();

          triggerConfetti();
          showToast(`Cảm ơn bạn ${name} đã gửi lời chúc tốt đẹp!`);
        } catch (err) {
          console.error('RSVP submit failed:', err);
          showToast('Không thể gửi xác nhận lúc này. Vui lòng thử lại!');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }
  }

  // ==========================================
  // BACKGROUND AUDIO PLAYER
  // ==========================================
  function initMusicPlayer() {
    const audio = document.getElementById('wedding-audio');
    const toggleBtn = document.getElementById('music-toggle-btn');
    const tooltip = document.getElementById('music-title-tooltip');

    if (!audio || !toggleBtn) return;

    if (!music.enable || !music.audioUrl) {
      const musicCtrl = document.getElementById('music-ctrl');
      if (musicCtrl) musicCtrl.style.display = 'none';
      return;
    }

    // Đảm bảo hỗ trợ phát lặp lại
    audio.loop = true;
    audio.src = music.audioUrl;
    if (tooltip && music.title) {
      tooltip.textContent = music.title;
    }

    let hasSwitchedToFallback = false;

    function setPlayingState(playing) {
      audioIsPlaying = playing;
      if (playing) {
        toggleBtn.classList.add('is-playing');
        toggleBtn.classList.remove('has-error');
        toggleBtn.setAttribute('aria-label', 'Tạm dừng nhạc nền');
      } else {
        toggleBtn.classList.remove('is-playing');
        toggleBtn.setAttribute('aria-label', 'Phát nhạc nền');
      }
    }

    function playAudio() {
      // Hủy error state nếu có
      toggleBtn.classList.remove('has-error');
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setPlayingState(true);
            if (typeof onAutoplaySucceeded === 'function') {
              onAutoplaySucceeded();
            }
          })
          .catch((error) => {
            console.log('Audio autoplay prevented by browser policy or waiting user interaction:', error);
            setPlayingState(false);
          });
      }
    }

    // Gán hàm playAudio vào biến phạm vi ngoài để màn hình mở thiệp có thể gọi trong gesture
    triggerPlayAudio = playAudio;

    function pauseAudio() {
      audio.pause();
      setPlayingState(false);
    }

    // Xử lý bắt lỗi khi tải hoặc phát audio
    audio.addEventListener('error', () => {
      console.warn('Audio playback/load error on src:', audio.src);
      // Nếu có URL online dự phòng và chưa thử chuyển, tự động switch fallback
      if (!hasSwitchedToFallback && music.fallbackUrl && audio.src !== music.fallbackUrl) {
        hasSwitchedToFallback = true;
        console.info('Switching to fallback audio URL:', music.fallbackUrl);
        audio.src = music.fallbackUrl;
        audio.load();
        if (userInteracted || music.autoPlay) {
          playAudio();
        }
        return;
      }

      // Nếu vẫn lỗi hoặc không có fallback, thông báo thân thiện và tắt hiệu ứng xoay đĩa
      setPlayingState(false);
      toggleBtn.classList.remove('is-playing');
      toggleBtn.classList.add('has-error');
      if (tooltip) {
        tooltip.textContent = 'Nhạc nền tạm thời không khả dụng';
      }
      toggleBtn.setAttribute('title', 'Không thể tải âm thanh (kiểm tra file hoặc kết nối mạng)');
      toggleBtn.setAttribute('aria-label', 'Lỗi phát nhạc nền');
    });

    // Đồng bộ trạng thái audio khi play/pause kích hoạt từ bất kỳ nguồn nào
    audio.addEventListener('play', () => setPlayingState(true));
    audio.addEventListener('pause', () => setPlayingState(false));

    // Nút đĩa than: Toggle play / pause
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userInteracted = true;
      cleanupUserGestureListeners();

      if (audio.paused) {
        playAudio();
      } else {
        pauseAudio();
      }
    });

    // Tự động phát khi người dùng chạm hoặc click lần đầu bất kỳ đâu trên màn hình
    const gestureEvents = ['touchstart', 'touchend', 'click', 'pointerdown'];
    const handleFirstUserGesture = () => {
      if (!userInteracted && music.autoPlay) {
        userInteracted = true;
        playAudio();
      }
      cleanupUserGestureListeners();
    };

    function cleanupUserGestureListeners() {
      gestureEvents.forEach((evtName) => {
        window.removeEventListener(evtName, handleFirstUserGesture);
      });
    }

    gestureEvents.forEach((evtName) => {
      window.addEventListener(evtName, handleFirstUserGesture, { once: true, passive: true });
    });

    // Cố gắng tự động phát ban đầu (nếu trình duyệt cho phép autoplay)
    if (music.autoPlay) {
      playAudio();
    }
  }

  // ==========================================
  // WELCOME COVER / WEDDING ENVELOPE MODAL
  // ==========================================
  function initWelcomeCover() {
    const envelopeOverlay = document.getElementById('envelope-overlay');
    if (!envelopeOverlay) return;

    const coverConfig = config.welcomeCover || {};
    // Nếu bị vô hiệu hóa trong cấu hình, ẩn ngay lập tức
    if (coverConfig.enabled === false) {
      envelopeOverlay.style.display = 'none';
      return;
    }

    // Khóa cuộn trang khi phong bì thiệp đang hiển thị
    document.body.classList.add('envelope-locked');

    // Cập nhật nội dung hiển thị trên phong bì thiệp
    const badgeEl = document.getElementById('envelope-badge');
    const titleEl = document.getElementById('envelope-title');
    const groomEl = document.getElementById('envelope-groom-name');
    const brideEl = document.getElementById('envelope-bride-name');
    const inviteEl = document.getElementById('envelope-invite-msg');
    const dateEl = document.getElementById('envelope-date');
    const btnTextEl = document.getElementById('envelope-btn-text');
    const musicHintEl = document.getElementById('envelope-music-hint-text');

    if (badgeEl) badgeEl.textContent = coverConfig.badge || 'Save The Date';
    if (titleEl) titleEl.textContent = coverConfig.title || 'Thiệp Mời Thành Hôn';
    if (groomEl) groomEl.textContent = groom.shortName || groom.fullName || 'Minh Quân';
    if (brideEl) brideEl.textContent = bride.shortName || bride.fullName || 'Thu Hương';
    if (inviteEl) inviteEl.textContent = coverConfig.invitationText || config.invitationMessage || 'Trân trọng kính mời quý khách';
    if (dateEl) dateEl.textContent = config.shortDate || config.displayDate || '25 . 12 . 2026';
    if (btnTextEl && coverConfig.buttonText) btnTextEl.textContent = coverConfig.buttonText;
    if (musicHintEl && coverConfig.musicNotice) musicHintEl.textContent = coverConfig.musicNotice;

    let envelopeOpened = false;

    function openEnvelope() {
      if (envelopeOpened) return;
      envelopeOpened = true;

      // 1. Kích hoạt phát nhạc ngay lập tức trong luồng tương tác người dùng (100% bypass autoplay policy)
      if (typeof triggerPlayAudio === 'function') {
        triggerPlayAudio();
      }
      userInteracted = true;

      // 2. Kích hoạt hiệu ứng mở phong bì & mờ dần mượt mà
      envelopeOverlay.classList.add('envelope-opening');

      // 3. Bắn hoa giấy / pháo hoa chúc mừng
      if (typeof triggerConfetti === 'function') {
        triggerConfetti();
      }

      // 4. Gỡ bỏ hoàn toàn sau khi hoàn tất animation để không che chắn nội dung
      setTimeout(() => {
        envelopeOverlay.style.display = 'none';
        document.body.classList.remove('envelope-locked');
      }, 700);
    }

    // Xử lý sự kiện click mở thiệp
    const openBtn = document.getElementById('btn-open-envelope');
    const sealBtn = document.getElementById('envelope-seal-btn');
    const cardEl = document.getElementById('envelope-card-clickable');

    if (openBtn) {
      openBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEnvelope();
      });
      openBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEnvelope();
        }
      });
    }

    if (sealBtn) {
      sealBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEnvelope();
      });
      sealBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEnvelope();
        }
      });
    }

    // Chạm vào bất kỳ đâu trên thiệp hoặc overlay đều mở được thiệp
    if (cardEl) {
      cardEl.addEventListener('click', () => {
        openEnvelope();
      });
    }

    envelopeOverlay.addEventListener('click', (e) => {
      if (e.target === envelopeOverlay || e.target.classList.contains('envelope-backdrop')) {
        openEnvelope();
      }
    });

    // Nếu trình duyệt cho phép autoplay ngay từ đầu và có cấu hình autoOpenDelay > 0
    onAutoplaySucceeded = () => {
      if (coverConfig.autoOpenDelay && coverConfig.autoOpenDelay > 0) {
        setTimeout(() => {
          if (!envelopeOpened) {
            openEnvelope();
          }
        }, coverConfig.autoOpenDelay);
      }
    };
  }

  // ==========================================
  // FALLING PETALS CANVAS ANIMATION
  // ==========================================
  function initFallingPetals() {
    const canvas = document.getElementById('petals-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const petalCount = effects.petalsCount || 22;
    const petals = [];

    class Petal {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : -20;
        this.size = Math.random() * 12 + 10;
        this.speedX = Math.random() * 1.5 - 0.5;
        this.speedY = Math.random() * 1.2 + 0.8;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 1.5;
        this.opacity = Math.random() * 0.4 + 0.4;
        this.sway = Math.random() * 0.04;
        this.swayCount = Math.random() * 100;
        // Warm rose / sakura colors
        const colors = [
          'rgba(235, 160, 168, ',
          'rgba(224, 130, 140, ',
          'rgba(240, 185, 192, ',
          'rgba(212, 114, 126, '
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.swayCount += this.sway;
        this.x += this.speedX + Math.sin(this.swayCount) * 0.8;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        if (this.y > height + 20 || this.x < -30 || this.x > width + 30) {
          this.reset(false);
        }
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = `${this.color}${this.opacity})`;
        ctx.beginPath();
        // Draw organic petal curve
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(this.size / 2, -this.size / 2, this.size, 0);
        ctx.quadraticCurveTo(this.size / 2, this.size / 2, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = 0; i < petalCount; i++) {
      petals.push(new Petal());
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      petals.forEach((p) => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animate);
    }

    animate();
  }

  // ==========================================
  // CONFETTI EFFECT (PURE JS)
  // ==========================================
  function triggerConfetti() {
    const confettiCount = 60;
    const colors = ['#9b4444', '#c5a059', '#e8d5a7', '#f5ebe0', '#2b2b2b'];
    
    let container = document.getElementById('confetti-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'confetti-container';
      container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:9999;';
      document.body.appendChild(container);
    }

    for (let i = 0; i < confettiCount; i++) {
      const piece = document.createElement('div');
      piece.style.position = 'fixed';
      piece.style.top = '50%';
      piece.style.left = '50%';
      piece.style.width = `${Math.random() * 8 + 6}px`;
      piece.style.height = `${Math.random() * 12 + 8}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.borderRadius = '2px';
      piece.style.zIndex = '9999';
      piece.style.pointerEvents = 'none';

      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 300 + 150;
      const endX = Math.cos(angle) * velocity;
      const endY = Math.sin(angle) * velocity + 150;

      piece.animate(
        [
          { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
          { transform: `translate(${endX}px, ${endY}px) rotate(${Math.random() * 720}deg) scale(0.6)`, opacity: 0 }
        ],
        {
          duration: Math.random() * 800 + 1000,
          easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
          fill: 'forwards'
        }
      );

      container.appendChild(piece);
      setTimeout(() => {
        if (piece.parentNode) piece.parentNode.removeChild(piece);
      }, 2000);
    }
  }

  // ==========================================
  // SCROLL ANIMATIONS (INTERSECTION OBSERVER)
  // ==========================================
  function initScrollAnimations() {
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('active');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );

      reveals.forEach((el) => observer.observe(el));
    } else {
      // Fallback
      reveals.forEach((el) => el.classList.add('active'));
    }
  }

  // ==========================================
  // QUICK ACTIONS & SCROLL TO TOP
  // ==========================================
  function initQuickActions() {
    const scrollTopBtn = document.getElementById('btn-scroll-top');
    if (!scrollTopBtn) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollTopBtn.style.display = 'flex';
      } else {
        scrollTopBtn.style.display = 'none';
      }
    });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================
  // HELPER UTILITIES
  // ==========================================
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${escapeHTML(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'all 0.4s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 400);
    }, 3500);
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Expose toast and modal triggers for debugging / testing
  window.weddingApp = {
    showToast,
    triggerConfetti,
    config
  };

})();
