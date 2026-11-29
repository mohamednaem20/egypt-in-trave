(function () {
  function initHero3D() {
    if (typeof THREE === "undefined") return;

    // تحديد قسم الهيرو الرئيسي في الصفحة تلقائياً
    const heroCandidate =
      document.querySelector("header + section") ||
      document.querySelector("section") ||
      document.querySelector("header");

    if (!heroCandidate || document.getElementById("egypt-3d-stage")) return;

    heroCandidate.classList.add("egypt-hero-3d-host");

    const stage = document.createElement("div");
    stage.id = "egypt-3d-stage";
    const canvas = document.createElement("canvas");
    canvas.id = "egypt-3d-canvas";
    stage.appendChild(canvas);
    heroCandidate.insertBefore(stage, heroCandidate.firstChild);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / Math.max(stage.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 0.1, 6.4);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);

    // المجموعة الرئيسية للمجسم ثلاثي الأبعاد
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const isMobile = window.innerWidth < 768;
    worldGroup.position.set(isMobile ? 0 : 1.45, isMobile ? 0.15 : -0.05, isMobile ? -0.9 : 0);

    // 1) كرة نقطية مضيئة (3D Dotted Globe)
    const radius = 2.05;
    const dotCount = 2600;
    const dotPositions = new Float32Array(dotCount * 3);
    const dotColors = new Float32Array(dotCount * 3);
    const goldColor = new THREE.Color(0xfbbf24);
    const cyanColor = new THREE.Color(0x22d3ee);

    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);

      dotPositions[i * 3] = x;
      dotPositions[i * 3 + 1] = y;
      dotPositions[i * 3 + 2] = z;

      const mix = (Math.sin(theta * 2) + 1) * 0.5;
      const c = goldColor.clone().lerp(cyanColor, mix * 0.55);
      dotColors[i * 3] = c.r;
      dotColors[i * 3 + 1] = c.g;
      dotColors[i * 3 + 2] = c.b;
    }

    const globeGeo = new THREE.BufferGeometry();
    globeGeo.setAttribute("position", new THREE.BufferAttribute(dotPositions, 3));
    globeGeo.setAttribute("color", new THREE.BufferAttribute(dotColors, 3));

    const globeMat = new THREE.PointsMaterial({
      size: 0.028,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const globePoints = new THREE.Points(globeGeo, globeMat);
    worldGroup.add(globePoints);

    // 2) هيكل هندسي داخلي خفيف (Geodesic Wireframe)
    const wireGeo = new THREE.IcosahedronGeometry(1.98, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.11
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    worldGroup.add(wireMesh);

    // 3) حلقات مدارية ذهبية وتركوازية حول الكرة
    const ring1Geo = new THREE.TorusGeometry(2.45, 0.009, 16, 140);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.38
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    worldGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.72, 0.006, 16, 140);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.26
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.22, 0);
    worldGroup.add(ring2);

    // 4) نقاط مضيئة ومسارات طيران/رحلات مقوسة بين القاهرة والأقصر والغردقة
    function latLonToVec3(lat, lon, r) {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    }

    const hubs = [
      { name: "Cairo", pos: latLonToVec3(34, 22, radius + 0.03), color: 0xfbbf24 },
      { name: "Hurghada", pos: latLonToVec3(18, 46, radius + 0.03), color: 0x22d3ee },
      { name: "Luxor", pos: latLonToVec3(4, 28, radius + 0.03), color: 0xf59e0b }
    ];

    const beaconGroup = new THREE.Group();
    worldGroup.add(beaconGroup);

    hubs.forEach((h) => {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 16, 16),
        new THREE.MeshBasicMaterial({ color: h.color })
      );
      dot.position.copy(h.pos);
      beaconGroup.add(dot);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 16, 16),
        new THREE.MeshBasicMaterial({ color: h.color, transparent: true, opacity: 0.32 })
      );
      halo.position.copy(h.pos);
      beaconGroup.add(halo);
    });

    const routePairs = [
      [hubs[0].pos, hubs[1].pos, 0xfbbf24],
      [hubs[1].pos, hubs[2].pos, 0x22d3ee],
      [hubs[2].pos, hubs[0].pos, 0xf59e0b]
    ];

    const travelers = [];
    routePairs.forEach(([start, end, col], idx) => {
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius + 0.65);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(64);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.65 });
      beaconGroup.add(new THREE.Line(lineGeo, lineMat));

      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      beaconGroup.add(pulse);
      travelers.push({ curve: curve, mesh: pulse, offset: idx * 0.33 });
    });

    // 5) جزيئات غبار ذهبي طايرة في الفراغ (Ambient Luxury Particles)
    const dustCount = 380;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.024,
      color: 0xfde68a,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // تفاعل ناعم مع حركة الماوس والـ Scroll
    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    // ضبط الأبعاد عند تغيير حجم الشاشة
    const onResize = () => {
      if (!stage.clientWidth || !stage.clientHeight) return;
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stage.clientWidth, stage.clientHeight);
      const mobile = window.innerWidth < 768;
      worldGroup.position.set(mobile ? 0 : 1.45, mobile ? 0.15 : -0.05, mobile ? -0.9 : 0);
    };
    window.addEventListener("resize", onResize);

    requestAnimationFrame(() => canvas.classList.add("is-ready"));

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // دوران تلقائي سلس + استجابة ناعمة للماوس
      const targetRotY = t * 0.18 + mouseX * 0.45;
      const targetRotX = 0.22 + mouseY * 0.28 + window.scrollY * 0.0006;

      worldGroup.rotation.y += (targetRotY - worldGroup.rotation.y) * 0.05;
      worldGroup.rotation.x += (targetRotX - worldGroup.rotation.x) * 0.05;

      ring1.rotation.z = t * 0.12;
      ring2.rotation.z = -t * 0.09;
      dustField.rotation.y = t * 0.03;
      dustField.position.y = Math.sin(t * 0.4) * 0.12;

      travelers.forEach((tr) => {
        const progress = (t * 0.35 + tr.offset) % 1;
        tr.mesh.position.copy(tr.curve.getPoint(progress));
      });

      renderer.render(scene, camera);
    }
    animate();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHero3D);
  } else {
    initHero3D();
  }
})();