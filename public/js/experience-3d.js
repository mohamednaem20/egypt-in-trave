(function () {
  const TRIP_PRICES = {
    "orange-bay": { adult: 30, child: 15 },
    "paradise-island": { adult: 40, child: 20 },
    "super-safari": { adult: 30, child: 15 },
    "quad-safari": { adult: 25, child: 12.5 },
    "cairo-new-museum": { adult: 125, child: 62.5 },
    "cairo-old-museum": { adult: 100, child: 50 },
    "luxor": { adult: 90, child: 45 }
  };

  function formatUSD(val) {
    return Number.isInteger(val) ? `$${val}` : `$${val.toFixed(1)}`;
  }

  function injectEgyptianHeroScene() {
    const h1El = document.querySelector("h1"); const hero = (h1El && h1El.closest("section")) || document.querySelector("header + section") || document.querySelector("section");
    if (!hero || document.getElementById("egypt-scenic-layer")) return;

    hero.classList.add("egypt-hero-3d-host");

    const layer = document.createElement("div");
    layer.id = "egypt-scenic-layer";
    layer.innerHTML = `
      <div id="egypt-sun-orb"></div>
      <svg class="egypt-horizon-svg" viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pyramidGrad1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#091526" stop-opacity="0.85"/>
          </linearGradient>
          <linearGradient id="pyramidGrad2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#06101e" stop-opacity="0.92"/>
          </linearGradient>
          <linearGradient id="redSeaGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0891b2" stop-opacity="0.32"/>
            <stop offset="50%" stop-color="#06b6d4" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.24"/>
          </linearGradient>
        </defs>
        <!-- أهرامات الجيزة في الخلفية -->
        <g id="egypt-pyramids-group">
          <polygon points="820,245 980,72 1140,245" fill="url(#pyramidGrad1)"/>
          <polygon points="980,72 1035,245 1140,245" fill="rgba(5, 12, 24, 0.45)"/>
          <polygon points="1055,248 1175,115 1295,248" fill="url(#pyramidGrad2)"/>
          <polygon points="1175,115 1218,248 1295,248" fill="rgba(5, 12, 24, 0.5)"/>
          <polygon points="710,250 795,155 880,250" fill="url(#pyramidGrad2)"/>
        </g>
        <!-- أمواج البحر الأحمر -->
        <path class="egypt-sea-wave" fill="url(#redSeaGrad)" d="M0,235 C240,205 480,265 720,235 C960,205 1200,260 1440,230 L1440,320 L0,320 Z"/>
        <path fill="rgba(6, 13, 26, 0.72)" d="M0,258 C320,282 640,232 960,258 C1180,275 1320,250 1440,256 L1440,320 L0,320 Z"/>
      </svg>
    `;
    hero.insertBefore(layer, hero.firstChild);

    // حركة Parallax ناعمة للأهرامات والشمس مع الماوس والسكرول
    const pyramids = document.getElementById("egypt-pyramids-group");
    const sun = document.getElementById("egypt-sun-orb");
    window.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5);
      const ny = (e.clientY / window.innerHeight - 0.5);
      if (pyramids) pyramids.style.transform = `translate3d(${nx * -18}px, ${ny * -8}px, 0)`;
      if (sun) sun.style.transform = `translate3d(${nx * 24}px, ${ny * 16}px, 0)`;
    }, { passive: true });
  }

  function setupSmoothScrollAndProgress() {
    const bar = document.createElement("div");
    bar.id = "egypt-scroll-progress";
    document.body.appendChild(bar);

    window.addEventListener("scroll", () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }, { passive: true });

    if (typeof Lenis !== "undefined") {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function enhanceCardsWith3DTiltAndStagger() {
    const cards = document.querySelectorAll("#tours-grid > div, [data-open-trip]");
    const cardContainers = new Set();
    cards.forEach((el) => {
      const card = el.closest("#tours-grid > div") || el.parentElement;
      if (card && !card.dataset.tiltBound) {
        card.dataset.tiltBound = "1";
        card.classList.add("trip-card-3d");
        cardContainers.add(card);

        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const rx = ((y / rect.height) - 0.5) * -7;
          const ry = ((x / rect.width) - 0.5) * 7;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);
          card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
        });

        card.addEventListener("mouseleave", () => {
          card.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)";
        });
      }
    });

    if (typeof gsap !== "undefined" && cardContainers.size > 0) {
      gsap.fromTo(
        Array.from(cardContainers),
        { opacity: 0, y: 34, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }
  }

  function updateLivePriceCalculator() {
    const box = document.getElementById("live-price-box");
    const adultsInput = document.getElementById("adults-count");
    const childrenInput = document.getElementById("children-count");
    if (!box || !adultsInput || !childrenInput || typeof selectedTripForModal === "undefined" || !selectedTripForModal) return;

    const pricing = TRIP_PRICES[selectedTripForModal.id];
    if (!pricing) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");

    const adults = Math.max(1, parseInt(adultsInput.value, 10) || 1);
    const children = Math.max(0, parseInt(childrenInput.value, 10) || 0);
    const total = adults * pricing.adult + children * pricing.child;

    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span><i class="fa-solid fa-user text-cyan-400 me-1"></i> Adults: <b>${adults}</b> × ${formatUSD(pricing.adult)}</span>
        <span><i class="fa-solid fa-child text-amber-400 me-1"></i> Children (50%): <b>${children}</b> × ${formatUSD(pricing.child)}</span>
      </div>
      <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-between">
        <span class="text-xs font-bold uppercase tracking-wider text-amber-300">Total Price</span>
        <span class="text-xl font-black text-white">${formatUSD(total)}</span>
      </div>
    `;
  }

  function enhanceModalAnimationAndCalculator() {
    const childrenInput = document.getElementById("children-count");
    const adultsInput = document.getElementById("adults-count");
    if (childrenInput && !document.getElementById("live-price-box")) {
      const wrapper = childrenInput.closest("form") || childrenInput.parentElement.parentElement;
      const submitBtn = wrapper.querySelector('button[type="submit"]');
      const priceBox = document.createElement("div");
      priceBox.id = "live-price-box";
      priceBox.className = "rounded-2xl p-3.5 text-white my-3 transition-all";
      if (submitBtn) {
        submitBtn.parentElement.insertBefore(priceBox, submitBtn);
      } else {
        wrapper.appendChild(priceBox);
      }
      adultsInput.addEventListener("input", updateLivePriceCalculator);
      childrenInput.addEventListener("input", updateLivePriceCalculator);
    }

    // تغليف openBookingModal و closeBookingModal بأنيميشن سينمائي خاص
    if (typeof window.openBookingModal === "function" && !window.openBookingModal.__animated) {
      const origOpen = window.openBookingModal;
      window.openBookingModal = function (tripId) {
        origOpen(tripId);
        updateLivePriceCalculator();

        const modal = document.getElementById("booking-modal");
        const dialog = modal ? modal.firstElementChild : null;
        if (typeof gsap !== "undefined" && modal && dialog) {
          gsap.killTweensOf([modal, dialog]);
          gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" });
          gsap.fromTo(
            dialog,
            { opacity: 0, y: 42, scale: 0.92, rotateX: 5 },
            { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.52, ease: "expo.out", clearProps: "transform" }
          );
          const innerItems = dialog.querySelectorAll("#modal-highlights > span, form > div, form > button");
          if (innerItems.length) {
            gsap.fromTo(
              innerItems,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.38, stagger: 0.04, delay: 0.12, ease: "power2.out" }
            );
          }
        }
      };
      window.openBookingModal.__animated = true;
    }

    if (typeof window.closeBookingModal === "function" && !window.closeBookingModal.__animated) {
      const origClose = window.closeBookingModal;
      window.closeBookingModal = function () {
        const modal = document.getElementById("booking-modal");
        const dialog = modal ? modal.firstElementChild : null;
        if (typeof gsap !== "undefined" && modal && dialog && !modal.classList.contains("hidden")) {
          gsap.to(dialog, { opacity: 0, y: 24, scale: 0.95, duration: 0.24, ease: "power2.in" });
          gsap.to(modal, {
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
            onComplete: () => {
              modal.style.opacity = "";
              dialog.style.opacity = "";
              origClose();
            }
          });
        } else {
          origClose();
        }
      };
      window.closeBookingModal.__animated = true;
    }
  }

    function syncVisibleFiltersAndCounts() {
    if (typeof tripsData === "undefined" || !Array.isArray(tripsData) || tripsData.length === 0) return;
    const activeCats = new Set(tripsData.map(t => t.category));
    document.querySelectorAll("[data-filter], .filter-btn").forEach(btn => {
      const cat = btn.getAttribute("data-filter") || btn.dataset.category;
      if (cat && cat !== "all" && !activeCats.has(cat)) {
        btn.style.display = "none";
      }
    });
  }

  function boot() {
    setInterval(syncVisibleFiltersAndCounts, 600);
    injectEgyptianHeroScene();
    setupSmoothScrollAndProgress();
    enhanceModalAnimationAndCalculator();

    // مراقبة ظهور الكروت أو تغيير الفلتر لتشغيل أنيميشن الترتيب تلقائياً
    const grid = document.getElementById("tours-grid");
    if (grid) {
      enhanceCardsWith3DTiltAndStagger();
      const obs = new MutationObserver(() => enhanceCardsWith3DTiltAndStagger());
      obs.observe(grid, { childList: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();