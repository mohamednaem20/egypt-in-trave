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

/* === RICH TRIP DESCRIPTIONS & AUTO TRANSLATION === */
(function () {
  const TRIP_DESCRIPTIONS = {"orange-bay": {"ar": "أحلى يوم بحر في الغردقة على جزيرة أورانج باي؛ بنطلع بالمركب من الصبح، بنعمل وقفتين سنوركلينج في أماكن كلها سمك وشعب مرجانية ألوان، وبنقعد على الجزيرة نفسها تستمتع بالرملة البيضا والميه الفيروزي والتصوير. معاك الانتقالات من الفندق والغداء والمشروبات على المركب ومعدات السنوركلينج، ومتاح باقات مختلفة حسب اللي يناسبك. ابعتلنا على الواتساب نعرفك مواعيد التحرك من فندقك ونختارلك الباقة المناسبة.", "en": "The best sea day in Hurghada on Orange Bay Island: we set sail in the morning, make two snorkeling stops at colorful coral reefs teeming with fish, and unwind on the island's white sand and turquoise water for great photos. Hotel transfers, lunch, onboard drinks, and snorkeling gear are included, with several package options available. Message us on WhatsApp for your hotel pickup time and the package that suits you best.", "de": "Der schönste Tag auf dem Roten Meer auf Orange Bay: Morgens legen wir mit dem Boot ab, machen zwei Schnorchelstopps an bunten Korallenriffen voller Fische und entspannen auf der Insel mit weißem Sand und türkisfarbenem Wasser – ideal für tolle Fotos. Hoteltransfer, Mittagessen, Getränke an Bord und Schnorchelausrüstung sind inklusive; verschiedene Pakete stehen zur Wahl. Schreib uns auf WhatsApp für deine Abholzeit und das passende Paket.", "ru": "Лучший морской день в Хургаде на острове Орандж Бэй: утром отправляемся на яхте, делаем две остановки для снорклинга у ярких коралловых рифов с рыбами, а затем отдыхаем на острове с белым песком и бирюзовой водой — идеально для фото. Трансфер из отеля, обед, напитки на борту и снаряжение включены; доступны разные пакеты. Напишите нам в WhatsApp, чтобы уточнить время выезда и подобрать вариант.", "fr": "La plus belle journée en mer à Hurghada sur l'île d'Orange Bay : départ en bateau le matin, deux arrêts snorkeling au-dessus de récifs coralliens colorés et détente sur le sable blanc et l'eau turquoise pour de superbes photos. Transferts depuis l'hôtel, déjeuner, boissons à bord et équipement de snorkeling inclus, avec plusieurs formules au choix. Écrivez-nous sur WhatsApp pour votre horaire de prise en charge et la formule adaptée.", "it": "La più bella giornata di mare a Hurghada sull'isola di Orange Bay: partiamo al mattino in barca, facciamo due soste per lo snorkeling tra coralli colorati e pesci, poi relax sulla spiaggia bianca e acqua turchese perfetta per le foto. Trasferimenti dall'hotel, pranzo, bevande a bordo e attrezzatura inclusi, con diversi pacchetti disponibili. Scrivici su WhatsApp per l'orario di ritiro e il pacchetto ideale.", "es": "El mejor día de mar en Hurghada en la isla de Orange Bay: salimos en barco por la mañana, hacemos dos paradas de snorkel en arrecifes llenos de peces y disfrutamos de la arena blanca y el agua turquesa para fotos increíbles. Incluye traslados desde el hotel, almuerzo, bebidas a bordo y equipo de snorkel, con varios paquetes disponibles. Escríbenos por WhatsApp para conocer tu horario de recogida y el paquete ideal.", "pl": "Najlepszy dzień na morzu w Hurghadzie na wyspie Orange Bay: wypływamy rano łodzią, robimy dwa przystanki na snorkeling przy kolorowych rafach koralowych pełnych ryb i odpoczywamy na białym piasku i turkusowej wodzie idealnej do zdjęć. Transfer z hotelu, obiad, napoje na pokładzie i sprzęt do snorkelingu są w cenie; dostępne są różne pakiety. Napisz do nas na WhatsApp, aby sprawdzić godzinę odbioru i wybrać pakiet.", "cs": "Nejlepší den na moři v Hurghadě na ostrově Orange Bay: ráno vyplouváme lodí, čekají nás dvě zastávky na šnorchlování u pestrých korálových útesů plných ryb a odpočinek na ostrově s bílým pískem a tyrkysovou vodou. Transfer z hotelu, oběd, nápoje na palubě i vybavení na šnorchlování jsou v ceně a na výběr je několik balíčků. Napište nám na WhatsApp pro čas vyzvednutí a vhodný balíček.", "uk": "Найкращий морський день у Хургаді на острові Орандж Бей: вранці вирушаємо на яхті, робимо дві зупинки для снорклінгу біля яскравих коралових рифів із рибами та відпочиваємо на білому піску й бірюзовій воді. Трансфер з готелю, обід, напої на борту та спорядження включено; доступні різні пакети. Напишіть нам у WhatsApp, щоб дізнатися час виїзду та підібрати пакет.", "nl": "De mooiste dag op zee in Hurghada op Orange Bay: we vertrekken in de ochtend per boot, maken twee snorkelstops bij kleurrijke koraalriffen vol vissen en genieten op het witte zand en turquoise water. Hoteltransfers, lunch, drankjes aan boord en snorkelspullen zijn inbegrepen, met verschillende pakketten. Stuur ons een bericht via WhatsApp voor de ophaaltijd en het beste pakket."}, "paradise-island": {"ar": "لو بتدور على روقان البحر وجمال المالديف في الغردقة، جزيرة بارادايس هي الاختيار الصح. اليوم بيشمل رحلة باليخت، وقفات سنوركلينج، وقت حر على شاطئ الجزيرة، وغداء بوفيه مفتوح ومشروبات طول اليوم، غير الانتقالات من وإلى باب الفندق. فيه أكتر من برنامج للرحلة دي (عادي أو شامل ألعاب مائية)، كلمنا على الواتساب عشان نحددلك الميعاد والتفاصيل.", "en": "If you are looking for pure sea relaxation and Maldives-like vibes in Hurghada, Paradise Island is the perfect choice. The day includes a yacht cruise, snorkeling stops, free time on the island beach, an open buffet lunch, all-day drinks, and round-trip hotel transfers. Multiple options are available (standard or with water sports). Message us on WhatsApp to confirm your date and details.", "de": "Wenn du pure Entspannung auf dem Meer und Malediven-Feeling in Hurghada suchst, ist Paradise Island genau das Richtige. Der Tag umfasst eine Yachtfahrt, Schnorchelstopps, freie Zeit am Inselstrand, ein offenes Mittagsbuffet, Getränke den ganzen Tag sowie Transfers ab und bis zum Hotel. Mehrere Programme stehen zur Wahl (Standard oder inkl. Wassersport). Schreib uns auf WhatsApp für Termin und Details.", "ru": "Если вы ищете спокойный морской отдых и атмосферу Мальдив в Хургаде, остров Парадайз — идеальный выбор. В программу входят прогулка на яхте, остановки для снорклинга, свободное время на пляже острова, обед — шведский стол, напитки весь день и трансфер от/до отеля. Доступно несколько вариантов (стандарт или с водными развлечениями). Напишите нам в WhatsApp для уточнения даты и деталей.", "fr": "Si vous recherchez calme et ambiance des Maldives à Hurghada, Paradise Island est le choix idéal. La journée comprend une croisière en yacht, des arrêts snorkeling, du temps libre sur la plage, un déjeuner buffet à volonté, des boissons toute la journée et les transferts aller-retour depuis votre hôtel. Plusieurs formules existent (classique ou avec sports nautiques). Contactez-nous sur WhatsApp pour fixer la date et les détails.", "it": "Se cerchi relax assoluto sul mare e un'atmosfera da Maldive a Hurghada, Paradise Island è la scelta giusta. La giornata include crociera in yacht, soste per lo snorkeling, tempo libero in spiaggia, pranzo a buffet aperto, bevande tutto il giorno e trasferimenti A/R dall'hotel. Disponibili più programmi (standard o con sport acquatici). Scrivici su WhatsApp per fissare data e dettagli.", "es": "Si buscas tranquilidad en el mar y un ambiente tipo Maldivas en Hurghada, Paradise Island es la elección perfecta. El día incluye paseo en yate, paradas de snorkel, tiempo libre en la playa, almuerzo buffet abierto, bebidas todo el día y traslados de ida y vuelta al hotel. Hay varias opciones (estándar o con deportes acuáticos). Escríbenos por WhatsApp para confirmar fecha y detalles.", "pl": "Jeśli szukasz spokoju na morzu i maldiwskiego klimatu w Hurghadzie, wyspa Paradise to idealny wybór. Dzień obejmuje rejs jachtem, przystanki na snorkeling, czas wolny na plaży, obiad w formie otwartego bufetu, napoje przez cały dzień oraz transfer z i do hotelu. Dostępnych jest kilka wariantów (standard lub ze sportami wodnymi). Napisz do nas na WhatsApp, aby ustalić termin i szczegóły.", "cs": "Pokud hledáte klid u moře a atmosféru Malediv v Hurghadě, ostrov Paradise je tou pravou volbou. Den zahrnuje plavbu jachtou, zastávky na šnorchlování, volný čas na pláži ostrova, oběd formou bufetu, nápoje po celý den a transfer z i do hotelu. K dispozici je více programů (standardní nebo s vodními sporty). Napište nám na WhatsApp pro domluvení termínu a detailů.", "uk": "Якщо ви шукаєте спокійний морський відпочинок та атмосферу Мальдів у Хургаді, острів Парадайз — ідеальний вибір. День включає прогулянку на яхті, зупинки для снорклінгу, вільний час на пляжі, обід шведський стіл, напої протягом дня та трансфер з/до готелю. Доступні різні програми (стандарт або з водними розвагами). Напишіть нам у WhatsApp, щоб узгодити дату та деталі.", "nl": "Zoek je ontspanning op zee en een Malediven-sfeer in Hurghada, dan is Paradise Island de juiste keuze. De dag omvat een jachttocht, snorkelstops, vrije tijd op het strand, een open lunchbuffet, drankjes de hele dag en hoteltransfers heen en terug. Er zijn meerdere opties (standaard of met watersport). Stuur ons een WhatsApp voor datum en details."}, "super-safari": {"ar": "مغامرة كاملة في صحراء الغردقة تبدأ من بعد الظهر؛ هتسوق بيتش باجي وسبايدر كار وسط الجبال، وتركب جمل في القرية البدوية وتشرب شاي بدوي وتعرف حياتهم، وبعدها عشاء بدوي وحفلة شرقي وتنورة تحت النجوم. الرحلة شاملة الانتقالات والعشاء والمشروبات، ومتاح برامج نص يوم أو يوم كامل. ابعتلنا اسم فندقك على الواتساب نأكدلك ميعاد التحرك والباقة.", "en": "A full Hurghada desert adventure starting in the afternoon: ride a quad bike (beach buggy) and spider car through the mountains, enjoy a camel ride in a Bedouin village with traditional tea, then experience a Bedouin dinner with an Oriental and Tanoura show under the stars. Transfers, dinner, and drinks are included, with half-day or full-day programs available. Send us your hotel name on WhatsApp to confirm pickup time and package.", "de": "Ein echtes Wüstenabenteuer ab Hurghada ab dem Nachmittag: Fahre Quad und Spider Car durch die Berge, reite auf einem Kamel im Beduinendorf, trinke Beduinentee und genieße anschließend ein Beduinen-Abendessen mit Oriental- und Tanoura-Show unter dem Sternenhimmel. Transfer, Abendessen und Getränke sind inklusive; wahlweise Halb- oder Ganztagsprogramm. Schick uns deinen Hotelnamen auf WhatsApp für Abholzeit und Paket.", "ru": "Насыщенное приключение в пустыне Хургады, которое начинается после обеда: катание на квадроцикле и спайдер-каре среди гор, прогулка на верблюде и чай в бедуинской деревне, затем ужин и восточное шоу с танурой под звездами. Трансфер, ужин и напитки включены; доступны программы на полдня и на целый день. Пришлите название отеля в WhatsApp, чтобы подтвердить время выезда и пакет.", "fr": "Une aventure complète dans le désert d'Hurghada dès l'après-midi : conduisez un quad et un spider car dans les montagnes, faites une balade à chameau au village bédouin avec thé traditionnel, puis profitez d'un dîner bédouin et d'un spectacle oriental et tanoura sous les étoiles. Transferts, dîner et boissons inclus, en demi-journée ou journée complète. Envoyez-nous le nom de votre hôtel sur WhatsApp pour confirmer l'horaire et la formule.", "it": "Un'avventura completa nel deserto di Hurghada dal pomeriggio: guida quad e spider car tra le montagne, fai un giro in cammello al villaggio beduino con tè tradizionale, poi cena beduina e spettacolo orientale e tanoura sotto le stelle. Trasferimenti, cena e bevande inclusi; disponibili programmi di mezza giornata o giornata intera. Inviaci il nome del tuo hotel su WhatsApp per confermare orario e pacchetto.", "es": "Una aventura completa en el desierto de Hurghada desde la tarde: conduce quad y spider car entre las montañas, pasea en camello por la aldea beduina con té tradicional y disfruta de cena beduina con espectáculo oriental y tanoura bajo las estrellas. Incluye traslados, cena y bebidas, con opciones de medio día o día completo. Envíanos el nombre de tu hotel por WhatsApp para confirmar la hora y el paquete.", "pl": "Pełna przygoda na pustyni w Hurghadzie rozpoczynająca się po południu: jazda quadem i spider carem wśród gór, przejażdżka na wielbłądzie i herbata w wiosce beduińskiej, a potem kolacja i pokaz orientalny oraz tanoura pod gwiazdami. Transfer, kolacja i napoje są w cenie; dostępne są opcje półdniowe i całodniowe. Wyślij nazwę hotelu na WhatsApp, aby potwierdzić godzinę odbioru i pakiet.", "cs": "Úplné pouštní dobrodružství v Hurghadě začínající odpoledne: jízda na čtyřkolce a spider caru mezi horami, projížďka na velbloudu a čaj v beduínské vesnici, poté beduínská večeře s orientální show a tancem tanoura pod hvězdami. Transfery, večeře i nápoje jsou v ceně; k dispozici je půldenní i celodenní program. Pošlete nám název hotelu na WhatsApp pro potvrzení času a balíčku.", "uk": "Повноцінна пригода в пустелі Хургади з другої половини дня: катання на квадроциклі та спайдер-карі серед гір, прогулянка на верблюді й чай у бедуїнському селі, а потім вечеря та східне шоу з танурою під зорями. Трансфер, вечеря та напої включені; доступні програми на пів дня та на цілий день. Надішліть назву готелю у WhatsApp для підтвердження часу та пакета.", "nl": "Een compleet woestijnavontuur in Hurghada vanaf de middag: rijd per quad en spider car door de bergen, maak een kameelrit in het bedoeïenendorp met traditionele thee en sluit af met een bedoeïenendiner en een oriëntaalse en tanoura-show onder de sterren. Transfers, diner en drankjes zijn inbegrepen; halve of hele dag mogelijk. Stuur de naam van je hotel via WhatsApp voor ophaaltijd en pakket."}, "scuba-diving": {"ar": "سواء أول مرة تنزل تحت الميه أو بتعرف تغطس، الرحلة دي معمولة عشانك؛ بتطلع على يخت مجهز مع مدربين محترفين ينزلوا معاك خطوة بخطوة تشوف الشعب المرجانية عن قرب، مع غداء سخن ومشروبات طول الرحلة وانتقالات من الفندق. متاح غطسة واحدة أو غطستين أو سنوركلينج بس للمرافقين. تواصل معانا على الواتساب عشان نظبطلك البرنامج المناسب ليك.", "en": "Whether it is your first time underwater or you are already an experienced diver, this trip is designed for you. Cruise on a fully equipped yacht with professional instructors guiding you step by step among vibrant coral reefs, with a hot lunch, all-day drinks, and hotel transfers included. Choose one dive, two dives, or snorkeling only for companions. Message us on WhatsApp to set up the right program for you.", "de": "Egal ob dein erster Tauchgang oder bereits erfahren – dieser Ausflug ist genau für dich gemacht. Es geht auf eine voll ausgestattete Yacht mit professionellen Tauchlehrern, die dich Schritt für Schritt zu den Korallenriffen begleiten, inkl. warmem Mittagessen, Getränken und Hoteltransfer. Wahlweise 1 Tauchgang, 2 Tauchgänge oder nur Schnorcheln für Begleitpersonen. Schreib uns auf WhatsApp für dein passendes Programm.", "ru": "Неважно, ныряете вы впервые или уже имеете опыт — эта поездка создана для вас. Вас ждет оборудованная яхта и профессиональные инструкторы, которые проведут вас шаг за шагом к коралловым рифам, а также горячий обед, напитки и трансфер из отеля. Можно выбрать одно или два погружения либо снорклинг для сопровождающих. Напишите нам в WhatsApp, чтобы подобрать подходящую программу.", "fr": "Que ce soit votre première plongée ou que vous soyez déjà expérimenté, cette excursion est faite pour vous. Embarquez sur un yacht tout équipé avec des moniteurs professionnels qui vous accompagnent pas à pas près des récifs coralliens, avec déjeuner chaud, boissons et transferts inclus. Au choix : une plongée, deux plongées ou snorkeling seul pour les accompagnants. Contactez-nous sur WhatsApp pour organiser votre programme.", "it": "Che sia la tua prima volta sott'acqua o tu sia già esperto, questa gita fa per te. Si parte su uno yacht attrezzato con istruttori professionisti che ti seguono passo dopo passo tra la barriera corallina, con pranzo caldo, bevande tutto il giorno e trasferimenti dall'hotel inclusi. Disponibili 1 immersione, 2 immersioni o solo snorkeling per accompagnatori. Scrivici su WhatsApp per organizzare il programma perfetto.", "es": "Ya sea tu primera vez bajo el agua o tengas experiencia, esta excursión es para ti. Navega en un yate equipado con instructores profesionales que te guían paso a paso junto a los arrecifes de coral, con almuerzo caliente, bebidas todo el día y traslados incluidos. Puedes elegir una inmersión, dos inmersiones o solo snorkel para acompañantes. Escríbenos por WhatsApp para preparar tu programa ideal.", "pl": "Niezależnie od tego, czy to Twój pierwszy raz pod wodą, czy już nurkujesz, ten rejs jest dla Ciebie. Wypływasz wyposażonym jachtem z profesjonalnymi instruktorami, którzy krok po kroku pokażą Ci rafę koralową; w cenie ciepły obiad, napoje i transfer z hotelu. Do wyboru 1 nurkowanie, 2 nurkowania lub sam snorkeling dla osób towarzyszących. Napisz do nas na WhatsApp, aby dopasować program.", "cs": "Ať už se potápíte poprvé, nebo máte zkušenosti, tento výlet je přesně pro vás. Vyplujete na vybavené jachtě s profesionálními instruktory, kteří vás krok za krokem provedou kolem korálových útesů, včetně teplého oběda, nápojů a hotelového transferu. Na výběr 1 ponor, 2 ponory nebo jen šnorchlování pro doprovod. Napište nám na WhatsApp a domluvíme ideální program.", "uk": "Неважливо, занурюєтесь ви вперше чи вже маєте досвід — ця поїздка створена для вас. На вас чекає обладнана яхта з професійними інструкторами, гарячий обід, напої протягом усього дня та трансфер з готелю. Доступно 1 або 2 занурення або лише снорклінг для супроводжуючих. Напишіть нам у WhatsApp, щоб підібрати вашу програму.", "nl": "Of het nu je eerste duik is of je al ervaring hebt, deze trip is voor jou gemaakt. Je vaart op een volledig uitgerust jacht met professionele instructeurs die je stap voor stap langs de koraalriffen begeleiden, inclusief warme lunch, drankjes en hoteltransfers. Kies uit 1 duik, 2 duiken of alleen snorkelen voor reisgenoten. Stuur ons een WhatsApp om jouw ideale programma samen te stellen."}, "submarine": {"ar": "اتفرج على جمال البحر الأحمر والشعب المرجانية والأسماك الملونة من غير ما تبل هدومك؛ مناسبة جداً للعائلات والأطفال وكبار السن. بتقعد في كابينة مكيفة تحت سطح الميه ببانوراما زجاج واسعة، وكمان بيكون فيه وقت سنوركلينج للي حابب ينزل الميه. فيه مواعيد صباحية وبعد الظهر، ابعتلنا على الواتساب نختارلك الميعاد الأنسب ليك.", "en": "Discover the beauty of the Red Sea, coral reefs, and colorful fish without getting wet—ideal for families, children, and seniors. Relax inside an air-conditioned underwater cabin with wide panoramic glass windows, plus snorkeling time for those who want to jump in. Morning and afternoon slots are available; message us on WhatsApp to choose the best time for you.", "de": "Entdecke die Schönheit des Roten Meeres, Korallenriffe und bunte Fische, ohne nass zu werden – perfekt für Familien, Kinder und Senioren. Genieße eine klimatisierte Unterwasserkabine mit großen Panoramafenstern sowie Zeit zum Schnorcheln für alle, die ins Wasser möchten. Vormittags- und Nachmittagstermine verfügbar – schreib uns auf WhatsApp für die beste Uhrzeit.", "ru": "Полюбуйтесь красотой Красного моря, коралловыми рифами и яркими рыбами, даже не намочив одежду — отлично подходит для семей, детей и пожилых гостей. Вы сидите в кондиционированной подводной кабине с широкими панорамными окнами, а для желающих предусмотрено время для снорклинга. Есть утренние и дневные рейсы — напишите в WhatsApp, чтобы выбрать удобное время.", "fr": "Admirez la beauté de la mer Rouge, les récifs coralliens et les poissons colorés sans vous mouiller : idéal pour les familles, enfants et seniors. Installez-vous dans une cabine climatisée sous l'eau avec de larges baies vitrées panoramiques, plus un moment snorkeling pour ceux qui souhaitent se baigner. Créneaux matin et après-midi disponibles ; écrivez-nous sur WhatsApp pour choisir le vôtre.", "it": "Ammira la bellezza del Mar Rosso, la barriera corallina e i pesci colorati senza bagnarti: ideale per famiglie, bambini e senior. Siediti in una cabina climatizzata sotto il livello del mare con ampie vetrate panoramiche, più tempo per lo snorkeling per chi vuole entrare in acqua. Disponibili turni mattutini e pomeridiani: scrivici su WhatsApp per scegliere l'orario migliore.", "es": "Contempla la belleza del Mar Rojo, los corales y los peces de colores sin mojarte: ideal para familias, niños y personas mayores. Relájate en una cabina climatizada bajo el agua con amplios ventanales panorámicos, además de tiempo de snorkel para quienes quieran nadar. Hay salidas por la mañana y por la tarde; escríbenos por WhatsApp para elegir tu horario.", "pl": "Podziwiaj piękno Morza Czerwonego, rafy koralowe i kolorowe ryby bez moczenia się – idealna propozycja dla rodzin, dzieci i seniorów. Siedzisz w klimatyzowanej podwodnej kabinie z szerokimi oknami panoramicznymi, a dla chętnych jest też czas na snorkeling. Dostępne są rejsy poranne i popołudniowe – napisz do nas na WhatsApp, aby wybrać najlepszą godzinę.", "cs": "Obdivujte krásu Rudého moře, korálových útesů a barevných ryb, aniž byste se namočili – ideální pro rodiny, děti i seniory. Sedíte v klimatizované podvodné kabině s širokými panoramatickými okny a pro zájemce nechybí ani čas na šnorchlování. Nabízíme dopolední i odpolední časy – napište nám na WhatsApp pro výběr ideálního termínu.", "uk": "Милуйтеся красою Червоного моря, коралами та яскравими рибами, не намочивши одяг — ідеально для сімей, дітей і людей старшого віку. Ви відпочиваєте в кондиційованій підводній кабіні з панорамними вікнами, а для охочих є час на снорклінг. Доступні ранкові та денні рейси — напишіть у WhatsApp, щоб обрати зручний час.", "nl": "Bewonder de Rode Zee, koraalriffen en kleurrijke vissen zonder nat te worden — ideaal voor gezinnen, kinderen en senioren. Neem plaats in een gekoelde onderwatercabine met grote panoramaramen, plus snorkeltijd voor wie het water in wil. Ochtend- en middagtijden zijn beschikbaar; stuur ons een WhatsApp voor de beste tijd."}, "luxor": {"ar": "يوم في تاريخ الفراعنة من الغردقة للأقصر في باصات مكيفة ومريحة؛ بتزور معبد الكرنك، وادي الملوك، معبد حتشبسوت، وتمثالي ممنون، مع مرشد سياحي بيشرحلك كل حاجة ببساطة، والغداء في مطعم هناك. متاح الرحلة في جروب أو عربية خاصة ليك ولعيلتك. كلمنا على الواتساب نعرفك تفاصيل الباقتين وميعاد التحرك من فندقك.", "en": "Step into the history of the Pharaohs on a full-day trip from Hurghada to Luxor in comfortable air-conditioned coaches. Visit Karnak Temple, the Valley of the Kings, Hatshepsut Temple, and the Colossi of Memnon with an expert tour guide and lunch at a local restaurant. Available as a group tour or private car for you and your family. Message us on WhatsApp for both package details and your hotel pickup time.", "de": "Ein Tag in der Geschichte der Pharaonen von Hurghada nach Luxor im komfortablen, klimatisierten Bus. Besuche den Karnak-Tempel, das Tal der Könige, den Hatschepsut-Tempel und die Memnonkolosse mit erfahrenem Reiseleiter und Mittagessen im Restaurant. Wahlweise in der Gruppe oder im privaten Auto für dich und deine Familie. Schreib uns auf WhatsApp für Details zu beiden Paketen und deine Abholzeit.", "ru": "День в истории фараонов из Хургады в Луксор на комфортном автобусе с кондиционером: Карнакский храм, Долина царей, храм Хатшепсут и колоссы Мемнона в сопровождении гида, а также обед в ресторане. Доступно в группе или на индивидуальном авто для вас и вашей семьи. Напишите нам в WhatsApp, чтобы узнать детали обоих вариантов и время выезда.", "fr": "Une journée dans l'histoire des pharaons d'Hurghada à Louxor en bus climatisé tout confort : visitez le temple de Karnak, la Vallée des Rois, le temple d'Hatchepsout et les colosses de Memnon avec un guide touristique et déjeuner au restaurant. Disponible en groupe ou en voiture privée pour votre famille. Contactez-nous sur WhatsApp pour les détails des deux formules et l'horaire de départ.", "it": "Una giornata nella storia dei Faraoni da Hurghada a Luxor in pullman climatizzato e comodo: visita il Tempio di Karnak, la Valle dei Re, il Tempio di Hatshepsut e i Colossi di Memnone con guida esperta e pranzo al ristorante. Disponibile in gruppo o con auto privata per te e la tua famiglia. Scrivici su WhatsApp per i dettagli dei due pacchetti e l'orario di ritiro.", "es": "Un día en la historia de los faraones de Hurghada a Luxor en cómodo autobús con aire acondicionado: visita el Templo de Karnak, el Valle de los Reyes, el Templo de Hatshepsut y los Colosos de Memnón con guía turístico y almuerzo en restaurante. Disponible en grupo o en coche privado para ti y tu familia. Escríbenos por WhatsApp para conocer ambos paquetes y tu hora de recogida.", "pl": "Dzień w historii faraonów z Hurghady do Luksoru wygodnym, klimatyzowanym autokarem: świątynia w Karnaku, Dolina Królów, świątynia Hatszepsut oraz Kolosy Memnona z przewodnikiem i obiadem w restauracji. Dostępne w grupie lub prywatnym samochodem dla Ciebie i Twojej rodziny. Napisz na WhatsApp, aby poznać szczegóły obu pakietów i godzinę odbioru.", "cs": "Den v historii faraonů z Hurghady do Luxoru v pohodlném klimatizovaném autobuse: navštívíte chrám v Karnaku, Údolí králů, chrám královny Hatšepsut a Memnonovy kolosy s průvodcem a obědem v restauraci. K dispozici ve skupině nebo soukromým vozem pro vás a vaši rodinu. Napište nám na WhatsApp pro detaily obou balíčků a čas vyzvednutí.", "uk": "День в історії фараонів із Хургади до Луксора на комфортному автобусі з кондиціонером: Карнакський храм, Долина царів, храм Хатшепсут та колоси Мемнона з гідом і обідом у ресторані. Доступно у групі або на приватному авто для вас і вашої родини. Напишіть нам у WhatsApp, щоб дізнатися деталі обох пакетів і час виїзду.", "nl": "Een dag door de geschiedenis van de farao's van Hurghada naar Luxor in een comfortabele bus met airco: bezoek de Karnaktempel, de Vallei der Koningen, de tempel van Hatsjepsoet en de Kolossen van Memnon met gids en lunch in een restaurant. Beschikbaar in een groep of met privéauto voor jou en je gezin. Stuur ons een WhatsApp voor beide pakketten en je ophaaltijd."}, "cairo": {"ar": "زور أهرامات الجيزة وأبو الهول والمتحف المصري في رحلة منظمة من الغردقة؛ شاملة الانتقالات، المرشد السياحي، ووجبة الغداء. تقدر تختار تسافر بالباص السياحي أو بالطيران حسب وقتك وميزانيتك. ابعتلنا على الواتساب نقولك فرق الباقات ونرتبلك كل تفاصيل اليوم.", "en": "Visit the Pyramids of Giza, the Great Sphinx, and the Egyptian Museum on a well-organized day trip from Hurghada, including transfers, a tour guide, and lunch. Choose to travel by tourist coach or by flight to match your schedule and budget. Message us on WhatsApp to compare packages and arrange every detail of your day.", "de": "Besuche die Pyramiden von Gizeh, die Große Sphinx und das Ägyptische Museum auf einer organisierten Tour ab Hurghada – inklusive Transfers, Reiseleiter und Mittagessen. Wähle die Anreise per Reisebus oder Flug, passend zu deinem Zeitplan und Budget. Schreib uns auf WhatsApp, um die Pakete zu vergleichen und deinen Tag perfekt zu planen.", "ru": "Посетите пирамиды Гизы, Большого Сфинкса и Египетский музей в организованной поездке из Хургады — с трансферами, гидом и обедом. Можно выбрать поездку на туристическом автобусе или перелет в зависимости от времени и бюджета. Напишите нам в WhatsApp, чтобы сравнить пакеты и спланировать весь день.", "fr": "Visitez les pyramides de Gizeh, le Grand Sphinx et le Musée égyptien lors d'une excursion organisée depuis Hurghada, incluant transferts, guide et déjeuner. Choisissez le trajet en autocar touristique ou en avion selon votre temps et votre budget. Écrivez-nous sur WhatsApp pour comparer les formules et organiser chaque détail de votre journée.", "it": "Visita le Piramidi di Giza, la Grande Sfinge e il Museo Egizio con un'escursione organizzata da Hurghada, completa di trasferimenti, guida turistica e pranzo. Puoi scegliere di viaggiare in bus turistico o in aereo in base al tempo e al budget. Scrivici su WhatsApp per scoprire le differenze tra i pacchetti e organizzare ogni dettaglio.", "es": "Visita las Pirámides de Guiza, la Gran Esfinge y el Museo Egipcio en una excursión organizada desde Hurghada, con traslados, guía turístico y almuerzo incluidos. Elige viajar en autobús turístico o en avión según tu tiempo y presupuesto. Escríbenos por WhatsApp para conocer las diferencias entre paquetes y organizar todo tu día.", "pl": "Odwiedź piramidy w Gizie, Wielkiego Sfinksa i Muzeum Egipskie podczas zorganizowanej wycieczki z Hurghady z transferami, przewodnikiem i obiadem. Wybierz podróż autokarem turystycznym lub samolotem, dopasowaną do czasu i budżetu. Napisz na WhatsApp, aby porównać pakiety i zaplanować każdy szczegół dnia.", "cs": "Navštivte pyramidy v Gíze, Velkou sfingu a Egyptské muzeum během organizovaného výletu z Hurghady včetně transferů, průvodce a oběda. Můžete cestovat turistickým autobusem nebo letecky podle času a rozpočtu. Napište nám na WhatsApp pro porovnání balíčků a naplánování celého dne.", "uk": "Відвідайте піраміди Гізи, Великого Сфінкса та Єгипетський музей в організованій поїздці з Хургади з трансферами, гідом і обідом. Оберіть поїздку автобусом або авіапереліт відповідно до вашого часу та бюджету. Напишіть нам у WhatsApp, щоб порівняти пакети та спланувати весь день.", "nl": "Bezoek de Piramides van Gizeh, de Grote Sfinx en het Egyptisch Museum tijdens een georganiseerde dagtrip vanuit Hurghada, inclusief transfers, gids en lunch. Kies voor reizen per toeristenbus of per vliegtuig, afgestemd op jouw tijd en budget. Stuur ons een WhatsApp om de pakketten te vergelijken en je dag te regelen."}};
  const TOGGLE_LABELS = {
    ar: { more: "اقرأ المزيد", less: "إخفاء" },
    en: { more: "Read more", less: "Show less" },
    de: { more: "Mehr lesen", less: "Weniger" },
    ru: { more: "Читать далее", less: "Скрыть" },
    fr: { more: "Lire plus", less: "Réduire" },
    it: { more: "Leggi di più", less: "Mostra meno" },
    es: { more: "Leer más", less: "Ver menos" },
    pl: { more: "Czytaj więcej", less: "Zwiń" },
    cs: { more: "Číst více", less: "Skrýt" },
    uk: { more: "Читати далі", less: "Згорнути" },
    nl: { more: "Lees meer", less: "Minder" }
  };

  function getActiveLang() {
    const sel = document.getElementById("language-selector");
    const raw =
      (sel && sel.value) ||
      localStorage.getItem("lang") ||
      localStorage.getItem("selectedLang") ||
      document.documentElement.lang ||
      "en";
    const code = String(raw).toLowerCase().trim().split(/[-_]/)[0];
    return code || "en";
  }

  function matchTripKey(text) {
    const s = String(text || "").toLowerCase();
    if (/semi[-\s]?sub|submarine|glass[-\s]?boat|غواص/.test(s)) return "submarine";
    if (/orange[-\s]?bay|orange\b|أورانج|اورانج/.test(s)) return "orange-bay";
    if (/paradise|بارادايس/.test(s)) return "paradise-island";
    if (/super[-\s]?safari|safari|quad|buggy|spider|desert|سفاري|صحراء|بيتش باجي/.test(s)) return "super-safari";
    if (/scuba|diving|dive\b|غطس|غوص/.test(s)) return "scuba-diving";
    if (/luxor|karnak|hatshepsut|memnon|الأقصر|الاقصر/.test(s)) return "luxor";
    if (/cairo|pyramid|giza|sphinx|grand egyptian museum|القاهرة|القاهره|أهرامات|اهرامات/.test(s)) return "cairo";
    return null;
  }

  function detectCardKey(card) {
    const parts = [];
    if (card.dataset) {
      parts.push(card.dataset.tripId || "", card.dataset.slug || "", card.dataset.title || "");
    }
    const h = card.querySelector("h2, h3, h4");
    if (h) parts.push(h.textContent || "");
    card.querySelectorAll("img").forEach((img) => parts.push(img.getAttribute("src") || "", img.getAttribute("alt") || ""));
    card.querySelectorAll("button[data-trip-id], a[data-trip-id]").forEach((el) => parts.push(el.getAttribute("data-trip-id") || ""));
    const direct = matchTripKey(parts.join(" "));
    if (direct) return direct;

    // fallback: check full card text
    return matchTripKey(card.textContent || "");
  }

  function getLocalizedDesc(key, lang) {
    const entry = TRIP_DESCRIPTIONS[key];
    if (!entry) return null;
    return entry[lang] || entry.en || entry.ar;
  }

  let isSyncing = false;

  function syncTripCardDescriptions() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const lang = getActiveLang();
      const dir = lang === "ar" ? "rtl" : "ltr";
      const labels = TOGGLE_LABELS[lang] || TOGGLE_LABELS.en;
      const grid = document.getElementById("trips-grid");
      if (!grid) return;

      const cards = grid.querySelectorAll(".trip-card-3d, article, :scope > div");
      const seen = new Set();

      cards.forEach((card) => {
        if (seen.has(card)) return;
        const h = card.querySelector("h3, h2");
        if (!h || card.querySelectorAll("h3").length > 1) return;
        seen.add(card);

        const key = detectCardKey(card);
        if (!key) return;

        const descText = getLocalizedDesc(key, lang);
        if (!descText) return;

        let box = card.querySelector(".trip-custom-desc");
        if (box && box.dataset.tripKey === key && box.dataset.lang === lang) {
          return;
        }

        // إخفاء الوصف النصي القديم فقط (بدون لمس السعر أو المدة أو الأزرار)
        card.querySelectorAll("p").forEach((p) => {
          if (p.closest(".trip-custom-desc") || p.closest("a") || p.closest("button")) return;
          const t = (p.textContent || "").trim();
          const cls = String(p.className || "");
          if (/[$€£]|\b(?:EGP|LE|USD|EUR)\b/i.test(t)) return;
          if (/\b(?:hours?|hrs?|pickup|duration|daily)\b|ساعة|ساعات|مواعيد|يومياً/i.test(t) && t.length < 60) return;
          if (/line-clamp/i.test(cls) || t.length >= 48) {
            p.classList.add("legacy-trip-desc-hidden");
          }
        });

        if (!box) {
          box = document.createElement("div");
          box.className = "trip-custom-desc";

          const pEl = document.createElement("p");
          pEl.className = "trip-custom-desc-text";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "trip-desc-toggle";
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const expanded = box.classList.toggle("is-expanded");
            const curLabels = TOGGLE_LABELS[getActiveLang()] || TOGGLE_LABELS.en;
            btn.textContent = expanded ? curLabels.less : curLabels.more;
          });

          box.appendChild(pEl);
          box.appendChild(btn);

          const headingParent = h.closest("div.flex") || h;
          if (headingParent.parentNode) {
            headingParent.parentNode.insertBefore(box, headingParent.nextSibling);
          } else {
            card.appendChild(box);
          }
        }

        box.dataset.tripKey = key;
        box.dataset.lang = lang;
        box.setAttribute("dir", dir);
        const pEl = box.querySelector(".trip-custom-desc-text");
        const btn = box.querySelector(".trip-desc-toggle");
        if (pEl) pEl.textContent = descText;
        if (btn) btn.textContent = box.classList.contains("is-expanded") ? labels.less : labels.more;
      });
    } finally {
      isSyncing = false;
    }
  }

  function syncModalDescription() {
    const titleEl = document.getElementById("modal-trip-title");
    if (!titleEl) return;
    const key = matchTripKey(titleEl.textContent || "");
    const existing = document.getElementById("modal-custom-desc");
    if (!key) {
      if (existing) existing.remove();
      return;
    }
    const lang = getActiveLang();
    const descText = getLocalizedDesc(key, lang);
    if (!descText) return;

    let box = existing;
    if (!box) {
      box = document.createElement("div");
      box.id = "modal-custom-desc";
      box.className = "modal-custom-desc";
      titleEl.parentNode.insertBefore(box, titleEl.nextSibling);
    }
    box.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    box.textContent = descText;
  }

  function syncAll() {
    syncTripCardDescriptions();
    syncModalDescription();
  }

  function boot() {
    syncAll();

    const grid = document.getElementById("trips-grid");
    if (grid) {
      let timer = null;
      const gridObs = new MutationObserver(() => {
        if (isSyncing) return;
        clearTimeout(timer);
        timer = setTimeout(syncTripCardDescriptions, 40);
      });
      gridObs.observe(grid, { childList: true, subtree: true });
    }

    const modalTitle = document.getElementById("modal-trip-title");
    if (modalTitle) {
      const modalObs = new MutationObserver(() => setTimeout(syncModalDescription, 20));
      modalObs.observe(modalTitle, { childList: true, characterData: true, subtree: true });
    }

    const langSel = document.getElementById("language-selector");
    if (langSel) {
      langSel.addEventListener("change", () => setTimeout(syncAll, 60));
    }

    const htmlObs = new MutationObserver(() => setTimeout(syncAll, 60));
    htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/* === SFE HEADER & HOVER CONTRAST FIX === */
(function () {
  const PHONE_RE = /201132676651|1132676651/;
  const LABEL_RE = /24\s*\/\s*7|حجز|استعلام|booking|inquir|support|buchung|anfrage|брон|réserv|prenot|reserva|rezerw|rezerv|бронюв|boeking/i;
  const WHATSAPP_ONLY_RE = /^\s*(?:واتساب|واتس|whatsapp)\s*$/i;
  let isPatching = false;

  function parseRgb(str) {
    const m = String(str || "").match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]), a: m[4] === undefined ? 1 : parseFloat(m[4]) };
  }

  function luminance(c) {
    return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  }

  function getEffectiveBg(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgb(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0.25) return c;
      cur = cur.parentElement;
    }
    return { r: 6, g: 9, b: 17, a: 1 };
  }

  function isGreenBg(c) {
    return c && c.g > 110 && c.g > c.r + 30 && c.g > c.b + 15;
  }

  function isHeaderRoot(el) {
    return !el || el.tagName === "HEADER" || el.tagName === "NAV" || el.tagName === "BODY" || el.tagName === "HTML";
  }

  function containsProtectedHeaderItem(el) {
    if (!el) return true;
    if (el.querySelector && el.querySelector("#language-selector, select")) return true;
    const txt = (el.textContent || "");
    if (/in[\s\-–—]*travel|sun\s*fun\s*egypt/i.test(txt)) return true;
    if (WHATSAPP_ONLY_RE.test(txt)) return true;
    return false;
  }

  function wrapMatchingTextNodes(container) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    const toWrap = [];
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue || "";
      if (!txt.trim()) continue;
      const p = node.parentElement;
      if (!p || p.classList.contains("sfe-inquiry-label") || p.classList.contains("sfe-inquiry-phone") || p.closest(".sfe-inquiry-icon")) {
        continue;
      }
      if (PHONE_RE.test(txt) && !LABEL_RE.test(txt)) {
        toWrap.push({ node, cls: "sfe-inquiry-phone" });
      } else if (LABEL_RE.test(txt) && !PHONE_RE.test(txt)) {
        toWrap.push({ node, cls: "sfe-inquiry-label" });
      }
    }
    toWrap.forEach(({ node, cls }) => {
      if (!node.parentNode) return;
      const span = document.createElement("span");
      span.className = cls;
      node.parentNode.replaceChild(span, node);
      span.appendChild(node);
    });
  }

  function patchHeaderInquiryPill() {
    const headers = document.querySelectorAll("header, nav");
    headers.forEach((hdr) => {
      const candidates = Array.from(hdr.querySelectorAll("*")).filter((el) => {
        if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "OPTION") return false;
        const txt = (el.textContent || "").trim();
        if (!txt || txt.length > 95) return false;
        if (WHATSAPP_ONLY_RE.test(txt)) return false;
        return PHONE_RE.test(txt) || (LABEL_RE.test(txt) && /24\s*\/\s*7|حجز|استعلام/i.test(txt));
      });

      if (!candidates.length) return;

      // اختيار أصغر عنصر يحوي الرقم أولاً
      const phoneEl = candidates
        .filter((el) => PHONE_RE.test(el.textContent || ""))
        .sort((a, b) => a.textContent.length - b.textContent.length)[0] || candidates[0];

      // الصعود لأعلى حاوية للكبسولة نفسها دون لمس اللوجو أو زر الواتساب أو قائمة اللغة
      let pill = phoneEl;
      for (let i = 0; i < 4; i++) {
        const parent = pill.parentElement;
        if (!parent || isHeaderRoot(parent)) break;
        const pTxt = (parent.textContent || "").trim();
        if (pTxt.length > 95 || containsProtectedHeaderItem(parent)) break;
        const cls = String(parent.className || "");
        const hasSiblingWhatsApp = Array.from(parent.children).some((ch) =>
          WHATSAPP_ONLY_RE.test(ch.textContent || "")
        );
        if (hasSiblingWhatsApp) break;
        const pBg = parseRgb(getComputedStyle(parent).backgroundColor);
        const looksLikePill =
          (pBg && pBg.a > 0.25) ||
          /rounded|border|bg-|flex|inline-flex|px-|gap-/.test(cls) ||
          parent.tagName === "A" ||
          parent.tagName === "BUTTON";
        if (looksLikePill) {
          pill = parent;
        } else {
          break;
        }
      }

      if (pill && !isHeaderRoot(pill)) {
        pill.classList.add("sfe-inquiry-pill");
        pill.querySelectorAll("div, span, a").forEach((ch) => {
          const hasIconOnly =
            (ch.querySelector("svg, i") && !(ch.textContent || "").trim()) ||
            (ch.children.length === 1 && /SVG|I/.test(ch.children[0].tagName) && !(ch.textContent || "").trim());
          if (hasIconOnly) {
            ch.classList.add("sfe-inquiry-icon");
            return;
          }
          const t = (ch.textContent || "").trim();
          if (t && PHONE_RE.test(t) && !LABEL_RE.test(t)) {
            ch.classList.add("sfe-inquiry-phone");
            ch.classList.remove("sfe-inquiry-label");
          } else if (t && LABEL_RE.test(t) && !PHONE_RE.test(t)) {
            ch.classList.add("sfe-inquiry-label");
            ch.classList.remove("sfe-inquiry-phone");
          } else if (t && ch.querySelector("svg, i") == null) {
            ch.classList.add("sfe-inquiry-inner-clear");
          }
        });

        wrapMatchingTextNodes(pill);

        // دعم حالة وجود أيقونة السماعة مباشرة كـ svg/i بدون div حاوي
        pill.querySelectorAll("svg, i").forEach((ico) => {
          if (!ico.closest(".sfe-inquiry-icon")) {
            ico.classList.add("sfe-inquiry-icon");
          }
        });
      }
    });
  }

  function applyElementContrast(el, isCardTitle) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest(".trip-custom-desc") || el.closest(".sfe-inquiry-pill")) return;
    const bg = getEffectiveBg(el);
    if (isGreenBg(bg)) return;
    const lum = luminance(bg);
    if (lum > 0.42) {
      el.classList.add("sfe-on-bright");
      el.classList.remove("sfe-on-dark-title");
    } else if (isCardTitle) {
      el.classList.add("sfe-on-dark-title");
      el.classList.remove("sfe-on-bright");
    } else {
      el.classList.remove("sfe-on-bright");
    }
  }

  function patchCardsAndControls() {
    const grid = document.getElementById("trips-grid");
    if (grid) {
      grid.querySelectorAll("h2, h3, h4").forEach((h) => {
        applyElementContrast(h, true);
        if (!h.dataset.sfeBound) {
          h.dataset.sfeBound = "1";
          const card = h.closest(".trip-card-3d, article") || h.closest("#trips-grid > div") || h;
          const recheck = () => {
            applyElementContrast(h, true);
            setTimeout(() => applyElementContrast(h, true), 35);
          };
          card.addEventListener("mouseenter", recheck);
          card.addEventListener("mouseleave", recheck);
        }
      });
    }

    document.querySelectorAll("button, a").forEach((btn) => {
      if (btn.closest(".trip-custom-desc") || btn.closest(".sfe-inquiry-pill")) return;
      if (WHATSAPP_ONLY_RE.test(btn.textContent || "")) return;
      const bg = getEffectiveBg(btn);
      if (isGreenBg(bg)) return;
      if (luminance(bg) > 0.42) {
        btn.classList.add("sfe-on-bright");
      } else {
        btn.classList.remove("sfe-on-bright");
      }
      if (!btn.dataset.sfeBtnBound) {
        btn.dataset.sfeBtnBound = "1";
        const recheck = () => setTimeout(() => applyElementContrast(btn, false), 20);
        btn.addEventListener("mouseenter", recheck);
        btn.addEventListener("mouseleave", recheck);
        btn.addEventListener("click", recheck);
      }
    });
  }

  function runAll() {
    if (isPatching) return;
    isPatching = true;
    try {
      patchHeaderInquiryPill();
      patchCardsAndControls();
    } finally {
      isPatching = false;
    }
  }

  function boot() {
    runAll();
    setTimeout(runAll, 250);
    setTimeout(runAll, 900);

    const grid = document.getElementById("trips-grid");
    if (grid) {
      let t = null;
      const obs = new MutationObserver(() => {
        if (isPatching) return;
        clearTimeout(t);
        t = setTimeout(runAll, 60);
      });
      obs.observe(grid, { childList: true, subtree: true });
    }

    const langSel = document.getElementById("language-selector");
    if (langSel) {
      langSel.addEventListener("change", () => setTimeout(runAll, 120));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
