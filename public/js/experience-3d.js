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

  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => window.innerWidth < 768;
  let lastDisplayedTotal = 0;

  function formatUSD(val) {
    return Number.isInteger(val) ? `$${val}` : `$${val.toFixed(1)}`;
  }

  /* 1. الطبقات العالمية (شريط السكرول، حبيبات السينما، الإضاءة المحيطية — بدون أي مؤشر مخصص) */
  function setupGlobalOverlays() {
    const strayCursor = document.getElementById("egypt-cursor-dot");
    if (strayCursor) strayCursor.remove();

    if (!document.getElementById("egypt-scroll-progress")) {
      const bar = document.createElement("div");
      bar.id = "egypt-scroll-progress";
      document.body.appendChild(bar);
    }

    if (!document.getElementById("egypt-film-grain")) {
      const grain = document.createElement("div");
      grain.id = "egypt-film-grain";
      document.body.appendChild(grain);
    }

    if (!document.getElementById("egypt-ambient-blobs") && !prefersReduced) {
      const blobs = document.createElement("div");
      blobs.id = "egypt-ambient-blobs";
      blobs.innerHTML = `<div class="blob-gold"></div><div class="blob-cyan"></div>`;
      document.body.insertBefore(blobs, document.body.firstChild);
    }

    const header = document.querySelector("header");
    const bar = document.getElementById("egypt-scroll-progress");
    const onScroll = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 80);
      if (bar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
        bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. الهيرو: المشهد المصري + WebGL Three.js المحمل بذكاء */
  function setupHeroAndWebGL() {
    const h1El = document.querySelector("h1");
    const hero = (h1El && h1El.closest("section")) || document.querySelector("header + section") || document.querySelector("section");
    if (!hero) return;

    hero.classList.add("egypt-hero-3d-host");

    const tripsSec = document.getElementById("trips-section");
    if (tripsSec && !document.getElementById("egypt-brand-divider")) {
      const divider = document.createElement("div");
      divider.id = "egypt-brand-divider";
      tripsSec.parentNode.insertBefore(divider, tripsSec);
    }

    if (!document.getElementById("egypt-scenic-layer")) {
      const layer = document.createElement("div");
      layer.id = "egypt-scenic-layer";
      layer.innerHTML = `
        <div id="egypt-sun-orb"></div>
        <svg class="egypt-horizon-svg" viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pyrGold1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#facc15" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#050e1b" stop-opacity="0.9"/>
            </linearGradient>
            <linearGradient id="pyrGold2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#d4af37" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#050e1b" stop-opacity="0.94"/>
            </linearGradient>
            <linearGradient id="seaRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#00b4d8" stop-opacity="0.28"/>
              <stop offset="55%" stop-color="#062b3f" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#d4af37" stop-opacity="0.22"/>
            </linearGradient>
          </defs>
          <g id="egypt-pyramids-group">
            <polygon points="820,248 985,68 1150,248" fill="url(#pyrGold1)"/>
            <polygon points="985,68 1042,248 1150,248" fill="rgba(5, 14, 27, 0.48)"/>
            <polygon points="1060,250 1182,112 1304,250" fill="url(#pyrGold2)"/>
            <polygon points="705,252 792,154 880,252" fill="url(#pyrGold2)"/>
          </g>
          <path fill="url(#seaRim)" d="M0,236 C260,204 520,264 780,234 C1040,204 1260,256 1440,230 L1440,320 L0,320 Z"/>
          <path fill="rgba(5, 14, 27, 0.78)" d="M0,260 C340,284 680,234 1020,260 C1220,276 1340,252 1440,258 L1440,320 L0,320 Z"/>
        </svg>
      `;
      hero.insertBefore(layer, hero.firstChild);
    }

    if (!document.getElementById("egypt-webgl-wrap")) {
      const wrap = document.createElement("div");
      wrap.id = "egypt-webgl-wrap";
      const canvas = document.createElement("canvas");
      canvas.id = "egypt-hero-webgl";
      wrap.appendChild(canvas);
      hero.insertBefore(wrap, hero.firstChild);
    }

    if (prefersReduced) return;

    const scheduleWebGL = window.requestIdleCallback || ((cb) => setTimeout(cb, 220));
    scheduleWebGL(async () => {
      try {
        const THREE = await import("https://unpkg.com/three@0.160.0/build/three.module.js");
        const canvas = document.getElementById("egypt-hero-webgl");
        const wrap = document.getElementById("egypt-webgl-wrap");
        if (!canvas || !wrap) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: "high-performance"
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(wrap.clientWidth, wrap.clientHeight);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, wrap.clientWidth / Math.max(wrap.clientHeight, 1), 0.1, 100);
        camera.position.set(0, 0, 7);

        const count = isMobile() ? 1400 : 3500;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const cGold = new THREE.Color(0xfacc15);
        const cCyan = new THREE.Color(0x00b4d8);
        const cSand = new THREE.Color(0xe8d5b5);

        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 16;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

          const r = Math.random();
          const col = r < 0.55 ? cGold : (r < 0.82 ? cSand : cCyan);
          colors[i * 3] = col.r;
          colors[i * 3 + 1] = col.g;
          colors[i * 3 + 2] = col.b;
        }

        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        dustGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

        const dustMat = new THREE.PointsMaterial({
          size: isMobile() ? 0.032 : 0.026,
          vertexColors: true,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPoints);

        const spriteCanvas = document.createElement("canvas");
        spriteCanvas.width = 128;
        spriteCanvas.height = 128;
        const sCtx = spriteCanvas.getContext("2d");
        const grad = sCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, "rgba(250, 204, 21, 0.85)");
        grad.addColorStop(0.4, "rgba(212, 175, 55, 0.28)");
        grad.addColorStop(1, "rgba(212, 175, 55, 0)");
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 128, 128);

        const sunTex = new THREE.CanvasTexture(spriteCanvas);
        const sunSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: sunTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        sunSprite.position.set(isMobile() ? 1.2 : 2.8, 1.45, -1.5);
        sunSprite.scale.set(4.5, 4.5, 1);
        scene.add(sunSprite);

        const horizonGroup = new THREE.Group();
        const pyrMat1 = new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.14 });
        const pyrMat2 = new THREE.MeshBasicMaterial({ color: 0x0b2545, transparent: true, opacity: 0.52 });

        const pBig = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.45, 4), pyrMat1);
        pBig.position.set(2.1, -1.55, -1.2);
        pBig.rotation.y = Math.PI * 0.22;
        horizonGroup.add(pBig);

        const pMid = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.05, 4), pyrMat2);
        pMid.position.set(3.25, -1.72, -1.5);
        pMid.rotation.y = Math.PI * 0.28;
        horizonGroup.add(pMid);

        const dune = new THREE.Mesh(
          new THREE.PlaneGeometry(18, 2.2),
          new THREE.MeshBasicMaterial({ color: 0x062b3f, transparent: true, opacity: 0.35 })
        );
        dune.position.set(0, -2.35, -1.0);
        horizonGroup.add(dune);
        scene.add(horizonGroup);

        let pointerX = 0;
        let pointerY = 0;
        window.addEventListener("mousemove", (e) => {
          pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });

        window.addEventListener("resize", () => {
          if (!wrap.clientWidth || !wrap.clientHeight) return;
          camera.aspect = wrap.clientWidth / wrap.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(wrap.clientWidth, wrap.clientHeight);
        });

        let heroInView = true;
        const io = new IntersectionObserver((entries) => {
          heroInView = entries[0] ? entries[0].isIntersecting : true;
        }, { threshold: 0.02 });
        io.observe(hero);

        canvas.classList.add("is-ready");
        const clock = new THREE.Clock();

        function renderLoop() {
          requestAnimationFrame(renderLoop);
          if (document.hidden || !heroInView) return;

          const t = clock.getElapsedTime();
          const posAttr = dustGeo.attributes.position;
          for (let i = 0; i < count; i++) {
            let y = posAttr.getY(i) + 0.0022;
            if (y > 5) y = -5;
            posAttr.setY(i, y);
          }
          posAttr.needsUpdate = true;

          dustPoints.position.x += (pointerX * 0.22 - dustPoints.position.x) * 0.05;
          dustPoints.position.y += (-pointerY * 0.14 - dustPoints.position.y) * 0.05;

          const pulse = 4.4 + Math.sin(t * 1.3) * 0.32;
          sunSprite.scale.set(pulse, pulse, 1);

          const scrollRatio = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
          horizonGroup.scale.setScalar(1 + scrollRatio * 0.12);
          horizonGroup.position.y = scrollRatio * 0.35;

          renderer.render(scene, camera);
        }
        renderLoop();
      } catch (err) {
        console.warn("WebGL fallback active:", err);
      }
    });
  }

  /* 3. ربط Lenis مع GSAP ScrollTrigger + أنيميشن دخول الهيرو وتثبيته */
  function setupGSAPAndLenis() {
    if (typeof gsap === "undefined") return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (typeof Lenis !== "undefined" && !prefersReduced) {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      if (typeof ScrollTrigger !== "undefined") {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    const h1El = document.querySelector("h1");
    const hero = (h1El && h1El.closest("section")) || document.querySelector("header + section");
    if (!hero) return;

    const badge = hero.querySelector("[data-i18n='heroBadge']")?.parentElement || hero.querySelector("[data-i18n='heroBadge']");
    const subtitle = hero.querySelector("[data-i18n='heroSubtitle']");
    const conciergeCard = hero.querySelector("[class*='backdrop-blur']") || hero.querySelector(".hero-concierge-glass");
    if (conciergeCard) conciergeCard.classList.add("hero-concierge-glass");

    function animateHeadlineOnce() {
      if (!h1El || prefersReduced) return;
      const rawText = h1El.textContent.trim();
      if (!rawText) return;
      const words = rawText.split(/\s+/);
      h1El.innerHTML = words
        .map((w) => `<span class="inline-block overflow-hidden align-bottom me-[0.26em]"><span class="hero-word inline-block">${w}</span></span>`)
        .join("");
      gsap.fromTo(
        h1El.querySelectorAll(".hero-word"),
        { y: "105%", opacity: 0 },
        { y: "0%", opacity: 1, duration: 0.85, stagger: 0.065, ease: "expo.out", clearProps: "transform" }
      );
    }

    if (!prefersReduced) {
      if (badge) gsap.fromTo(badge, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" });
      animateHeadlineOnce();
      if (subtitle) gsap.fromTo(subtitle, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.75, delay: 0.25, ease: "power3.out" });
      if (conciergeCard) {
        gsap.fromTo(
          conciergeCard,
          { opacity: 0, y: 28, rotateY: -6, scale: 0.96 },
          { opacity: 1, y: 0, rotateY: 0, scale: 1, duration: 0.9, delay: 0.35, ease: "expo.out", clearProps: "transform" }
        );
      }
    }

    if (!prefersReduced && !isMobile()) {
      hero.querySelectorAll("a, button").forEach((btn) => {
        btn.classList.add("magnetic-btn");
        btn.addEventListener("mousemove", (e) => {
          const r = btn.getBoundingClientRect();
          const dx = Math.max(-8, Math.min(8, ((e.clientX - r.left) / r.width - 0.5) * 16));
          const dy = Math.max(-8, Math.min(8, ((e.clientY - r.top) / r.height - 0.5) * 16));
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "translate3d(0, 0, 0)";
        });
      });

      if (conciergeCard) {
        conciergeCard.addEventListener("mousemove", (e) => {
          const r = conciergeCard.getBoundingClientRect();
          const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
          conciergeCard.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        });
        conciergeCard.addEventListener("mouseleave", () => {
          conciergeCard.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
        });
      }
    }

    if (typeof ScrollTrigger !== "undefined" && !prefersReduced && !isMobile()) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=115%",
          pin: false,
          scrub: 0.65,
          anticipatePin: 1
        }
      });

      const scenic = document.getElementById("egypt-scenic-layer");
      if (scenic) tl.to(scenic, { scale: 1.12, opacity: 0.35, ease: "none" }, 0);
      if (h1El) tl.to(h1El, { y: -48, opacity: 0.15, ease: "none" }, 0);
      if (subtitle) tl.to(subtitle, { y: -32, opacity: 0.1, ease: "none" }, 0);
      if (conciergeCard) tl.to(conciergeCard, { y: -24, scale: 0.94, opacity: 0.2, ease: "none" }, 0);

      const divider = document.getElementById("egypt-brand-divider");
      if (divider) {
        gsap.fromTo(
          divider,
          { scaleX: 0, opacity: 0.2 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: { trigger: divider, start: "top 92%", once: true }
          }
        );
      }
    }
  }

  /* 4. #trips-grid الموحد: ميل الكروت 3D + لمعة ذهبية-فيروزية + ظهور متتابع Stagger */
  function enhanceCardsWith3DTiltAndStagger() {
    const grid = document.getElementById("trips-grid");
    if (!grid) return;

    const cards = Array.from(grid.children).filter((el) => el.nodeType === 1);
    if (!cards.length) return;

    cards.forEach((card) => {
      card.classList.add("trip-card-3d");
      card.classList.remove("theme-sea", "theme-culture");

      if (!card.getAttribute("data-cat")) {
        const imgEl = card.querySelector('img[id^="card-img-"]');
        const tripId = imgEl ? imgEl.id.replace("card-img-", "") : "";
        let cat = "sea";
        if (typeof tripsData !== "undefined" && Array.isArray(tripsData)) {
          const found = tripsData.find((t) => t.id === tripId);
          if (found && found.category) cat = found.category;
        }
        card.setAttribute("data-cat", cat);
      }

      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      if (!prefersReduced && !isMobile()) {
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const rx = ((y / rect.height) - 0.5) * -7;
          const ry = ((x / rect.width) - 0.5) * 7;
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
        });

        card.addEventListener("mouseleave", () => {
          card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
        });
      }
    });

    if (typeof gsap !== "undefined") {
      if (prefersReduced) {
        gsap.fromTo(cards, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      } else {
        gsap.killTweensOf(cards);
        gsap.fromTo(
          cards,
          { opacity: 0.01, y: 28, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.06, ease: "power3.out", clearProps: "all" }
        );
      }
    }
  }

  /* 5. حاسبة السعر الفورية مع عدّاد GSAP متحرك */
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
        <span id="live-price-total-val" class="text-2xl font-black text-amber-300 tabular-nums">${formatUSD(total)}</span>
      </div>
    `;

    const totalEl = document.getElementById("live-price-total-val");
    if (totalEl && typeof gsap !== "undefined" && !prefersReduced) {
      const counter = { val: lastDisplayedTotal };
      gsap.to(counter, {
        val: total,
        duration: 0.45,
        ease: "power2.out",
        onUpdate: () => {
          totalEl.textContent = formatUSD(Math.round(counter.val * 2) / 2);
        },
        onComplete: () => {
          totalEl.textContent = formatUSD(total);
          lastDisplayedTotal = total;
        }
      });
    } else {
      lastDisplayedTotal = total;
    }
  }

  /* 6. أنيميشن نافذة الحجز #booking-modal (نفس الستايل الموحد لكل الرحلات) */
  function enhanceModalAndFilters() {
    const childrenInput = document.getElementById("children-count");
    const adultsInput = document.getElementById("adults-count");
    const optionSelect = document.getElementById("modal-trip-option");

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
      if (optionSelect) optionSelect.addEventListener("change", updateLivePriceCalculator);
    }

    if (typeof window.openBookingModal === "function" && !window.openBookingModal.__animated) {
      const origOpen = window.openBookingModal;
      window.openBookingModal = function (tripId) {
        lastDisplayedTotal = 0;
        origOpen(tripId);
        updateLivePriceCalculator();

        const modal = document.getElementById("booking-modal");
        const dialog = modal ? modal.firstElementChild : null;
        if (modal) modal.classList.remove("theme-sea", "theme-culture");

        if (typeof gsap !== "undefined" && modal && dialog) {
          gsap.killTweensOf([modal, dialog]);
          if (prefersReduced) {
            gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.2 });
            return;
          }
          gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
          gsap.fromTo(
            dialog,
            { opacity: 0, y: 38, scale: 0.93, rotateX: 6 },
            { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.55, ease: "expo.out", clearProps: "transform" }
          );
          const innerItems = dialog.querySelectorAll("#modal-highlights > span, form > div, form > button");
          if (innerItems.length) {
            gsap.fromTo(
              innerItems,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.36, stagger: 0.04, delay: 0.12, ease: "power2.out" }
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
          gsap.to(dialog, { opacity: 0, y: 20, scale: 0.96, duration: 0.22, ease: "power2.in" });
          gsap.to(modal, {
            opacity: 0,
            duration: 0.22,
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

    // إخفاء أي زر فلتر فاضي (مثل الغوص) مع الإبقاء عليه في الـ DOM
    setInterval(() => {
      if (typeof tripsData === "undefined" || !Array.isArray(tripsData) || tripsData.length === 0) return;
      const activeCats = new Set(tripsData.map((t) => t.category));
      document.querySelectorAll(".cat-btn[data-cat]").forEach((btn) => {
        const cat = btn.getAttribute("data-cat");
        if (cat && cat !== "all" && !activeCats.has(cat)) {
          btn.style.display = "none";
        }
      });
    }, 600);
  }

  function boot() {
    const tripsSec = document.getElementById("trips-section");
    if (tripsSec) tripsSec.removeAttribute("data-theme");
    document.body.removeAttribute("data-page-world");

    setupGlobalOverlays();
    setupHeroAndWebGL();
    setupGSAPAndLenis();
    enhanceModalAndFilters();

    const grid = document.getElementById("trips-grid");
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
/* === DYNAMIC TRIPS COUNT SYNC === */
(function () {
  const DYNAMIC_I18N_KEYS = ["catAll", "catalogTitle", "exploreBtn"];

  function syncDynamicTripsCount() {
    const count = (typeof tripsData !== "undefined" && Array.isArray(tripsData) && tripsData.length > 0)
      ? tripsData.length
      : 7;

    document.querySelectorAll(".live-trips-count").forEach((el) => {
      el.textContent = String(count);
    });

    DYNAMIC_I18N_KEYS.forEach((key) => {
      document.querySelectorAll(`[data-i18n="${key}"]`).forEach((el) => {
        if (el.textContent) {
          el.textContent = el.textContent.replace(/(?<!\d)\d+(?!\d)/, String(count));
        }
      });
    });
  }

  window.syncDynamicTripsCount = syncDynamicTripsCount;

  function initCountSync() {
    syncDynamicTripsCount();
    const grid = document.getElementById("trips-grid");
    if (grid) {
      const obs = new MutationObserver(() => syncDynamicTripsCount());
      obs.observe(grid, { childList: true });
    }
    const langSel = document.getElementById("language-selector");
    if (langSel) {
      langSel.addEventListener("change", () => setTimeout(syncDynamicTripsCount, 30));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCountSync);
  } else {
    initCountSync();
  }
})();

/* === DYNAMIC TRIPS COUNT & DARK GLASS RUNTIME SYNC === */
(function () {
  const DYNAMIC_I18N_KEYS = [];

  function syncDynamicTripsCountAndGlass() {
    const count = (typeof tripsData !== "undefined" && Array.isArray(tripsData) && tripsData.length > 0)
      ? tripsData.length
      : 7;

    document.querySelectorAll(".live-trips-count").forEach((el) => {
      el.textContent = String(count);
    });

    DYNAMIC_I18N_KEYS.forEach((key) => {
      document.querySelectorAll(`[data-i18n="${key}"]`).forEach((el) => {
        if (el.textContent) {
          el.textContent = el.textContent.replace(/(?<!\d)\d+(?!\d)/, String(count));
        }
      });
    });

    // تأمين أزرار التليفون والشارات الفاتحة داخل الكروت والهيدر بالزجاج الداكن
    document.querySelectorAll('header a[href^="tel:"], .egypt-hero-3d-host a[href^="tel:"], .trip-card-3d a[href^="tel:"], .trip-card-3d .live-phone-href').forEach((el) => {
      el.classList.add("dark-glass-pill");
    });
  }

  window.syncDynamicTripsCount = syncDynamicTripsCountAndGlass;

  function bootRuntimeSync() {
    syncDynamicTripsCountAndGlass();
    const grid = document.getElementById("trips-grid");
    if (grid) {
      const obs = new MutationObserver(() => syncDynamicTripsCountAndGlass());
      obs.observe(grid, { childList: true });
    }
    const langSel = document.getElementById("language-selector");
    if (langSel) {
      langSel.addEventListener("change", () => setTimeout(syncDynamicTripsCountAndGlass, 30));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootRuntimeSync);
  } else {
    bootRuntimeSync();
  }
})();
