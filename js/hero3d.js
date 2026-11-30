/* =========================================================
   HERO 3D (Three.js)
   Animasi huruf "Portofolio" dan objek melayang di bagian atas.
   Bila Three.js atau WebGL gagal dimuat, fungsi ini berhenti
   dengan tenang dan halaman tetap terbaca.
   ========================================================= */
(function () {
  "use strict";

  if (typeof window.THREE === "undefined") {
    console.info("[hero3d] Three.js tidak termuat. Bagian hero tetap tampil tanpa animasi 3D.");
    return;
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeOutBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const glossy = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.1 });

  /* Kubus dengan sudut membulat, dipakai untuk objek melayang */
  function roundedBox(size, r, seg) {
    const g = new THREE.BoxGeometry(size, size, size, seg, seg, seg);
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const h = size / 2 - r;
    const v = new THREE.Vector3();
    const inner = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      inner.set(clamp(v.x, -h, h), clamp(v.y, -h, h), clamp(v.z, -h, h));
      v.sub(inner).normalize();
      nor.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(r).add(inner);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }

  function initHero3D(options) {
    const opts = options || {};
    const reduce = !!opts.reduceMotion;
    const canvas = document.getElementById("heroCanvas");
    const hero = document.getElementById("home");
    if (!canvas || !hero || canvas.dataset.ready === "true") return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch (err) {
      console.info("[hero3d] WebGL tidak tersedia. Bagian hero tetap tampil tanpa animasi 3D.");
      return;
    }

    canvas.dataset.ready = "true";
    hero.classList.add("is-3d");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.5 : 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 13);
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));

    const key = new THREE.DirectionalLight(0xffffff, 0.95);
    key.position.set(4, 6, 7);
    scene.add(key);

    const rim = new THREE.PointLight(0xff7a2f, 0.6, 40);
    rim.position.set(-7, -3, 5);
    scene.add(rim);

    const objs = new THREE.Group();
    const lets = new THREE.Group();
    scene.add(objs, lets);

    /* Objek di sekitar kata. Posisi ternormalisasi -1..1 terhadap layar. */
    const pen = new THREE.Group();
    const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 20), glossy(0x1b1a19));
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.55, 20), glossy(0xff7a2f));
    penTip.position.y = -1.77;
    penTip.rotation.z = Math.PI;
    pen.add(penBody, penTip);
    pen.rotation.z = 0.75;

    const defs = [
      {
        m: new THREE.Mesh(roundedBox(1.5, 0.28, 8), glossy(0x2f5bff)),
        nx: -0.78,
        ny: 0.6,
        z: -0.5,
        s: 1.0,
        spin: [0.3, 0.42],
      },
      {
        m: new THREE.Mesh(roundedBox(1.2, 0.24, 8), glossy(0x2a2928)),
        nx: 0.64,
        ny: 0.7,
        z: -1.5,
        s: 0.85,
        spin: [-0.25, 0.35],
        hide: true,
      },
      {
        m: new THREE.Mesh(roundedBox(1.4, 0.26, 8), glossy(0xff7a2f)),
        nx: 0.74,
        ny: -0.5,
        z: 0.4,
        s: 0.95,
        spin: [0.28, -0.38],
      },
      {
        m: new THREE.Mesh(new THREE.SphereGeometry(0.72, 40, 28), glossy(0xff7a2f)),
        nx: -0.62,
        ny: -0.5,
        z: 0.8,
        s: 1.0,
        spin: [0, 0.2],
      },
      {
        m: new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 22), glossy(0x2f5bff)),
        nx: -0.12,
        ny: 0.78,
        z: -1,
        s: 0.9,
        spin: [0, 0.2],
      },
      {
        m: new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 20, 48), glossy(0x1b1a19)),
        nx: 0.42,
        ny: -0.52,
        z: 0,
        s: 0.9,
        spin: [0.45, 0.3],
      },
      {
        m: new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), glossy(0x2fbf6c)),
        nx: -0.9,
        ny: 0.02,
        z: -0.5,
        s: 0.85,
        spin: [0.3, 0.5],
        hide: true,
      },
      { m: pen, nx: 0.75, ny: 0.3, z: 0.2, s: 0.95, spin: [0, 0], hide: true, noSpin: true },
    ];

    defs.forEach((d, i) => {
      d.delay = 0.55 + i * 0.09;
      d.ph = i * 1.7;
      d.sp = 0.55 + (i % 3) * 0.15;
      d.m.scale.setScalar(0.0001);
      objs.add(d.m);
    });

    /* Huruf kata "Portofolio" digambar ke kanvas lalu dijadikan tekstur */
    const WORD = "Portofolio";
    const COLORS = [
      "#1b1a19",
      "#1b1a19",
      "#1b1a19",
      "#2f5bff",
      "#1b1a19",
      "#1b1a19",
      "#1b1a19",
      "#ff7a2f",
      "#1b1a19",
      "#1b1a19",
    ];
    const FONT = "800 210px Poppins, 'Segoe UI', Arial, sans-serif";
    const measure = document.createElement("canvas").getContext("2d");
    measure.font = FONT;

    const letters = WORD.split("").map((ch, i) => {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d");
      g.font = FONT;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.shadowColor = "rgba(0,0,0,.22)";
      g.shadowBlur = 16;
      g.shadowOffsetY = 9;
      g.fillStyle = COLORS[i] || "#1b1a19";
      g.fillText(ch, 128, 136);
      const mat = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      lets.add(mesh);
      return {
        mesh,
        ch,
        adv: measure.measureText(ch).width / 128,
        tilt: (((i * 37) % 7) - 3) * 0.035,
        ox: 0,
        oy: 0,
        delay: 0.2 + i * 0.075,
        ph: i * 0.9,
      };
    });
    const TRACK = 0.05;

    let visW = 1;
    let visH = 1;
    let narrow = false;
    let dirty = true;

    function layout() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      visH = 2 * Math.tan(((camera.fov / 2) * Math.PI) / 180) * camera.position.z;
      visW = visH * camera.aspect;
      narrow = camera.aspect < 0.9;

      const sc = clamp(visW / 12, 0.55, 1);
      defs.forEach((d) => {
        d.m.visible = !(narrow && d.hide);
        d.bx = (d.nx * visW) / 2;
        d.by = (d.ny * (narrow && d.ny < -0.4 ? 0.78 : 1) * visH) / 2;
        d.bs = d.s * sc;
      });

      /* Satu baris di layar lebar, dua baris ("Port" dan "folio") di layar sempit */
      const rows = narrow ? [letters.slice(0, 4), letters.slice(4)] : [letters];
      const rowW = (row) => row.reduce((a, l) => a + l.adv, 0) + TRACK * (row.length - 1);
      const maxW = Math.max.apply(null, rows.map(rowW));
      const s = Math.min(narrow ? 1.25 : 1.45, (visW * (narrow ? 0.9 : 0.8)) / maxW);
      const lineH = 1.55 * s;

      rows.forEach((row, r) => {
        let x = -rowW(row) / 2;
        const y = narrow ? (r === 0 ? lineH * 0.55 : -lineH * 0.55) : 0.15;
        row.forEach((l) => {
          l.bx = (x + l.adv / 2) * s;
          l.by = y;
          l.bs = s;
          l.mesh.scale.setScalar(s);
          x += l.adv + TRACK;
        });
      });
      dirty = true;
    }

    let mx = 0;
    let my = 0;
    let running = true;

    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      },
      { passive: true },
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          running = entries[0].isIntersecting;
          if (running) dirty = true;
        },
        { threshold: 0 },
      ).observe(hero);
    }

    window.addEventListener("resize", layout, { passive: true });
    layout();

    const clock = new THREE.Clock();
    let t = 0;

    function update(dt) {
      t += dt;
      const k = 1 - Math.exp(-6 * dt);
      objs.rotation.y += (mx * 0.14 - objs.rotation.y) * k;
      objs.rotation.x += (my * 0.09 - objs.rotation.x) * k;
      objs.position.x += (-mx * 0.7 - objs.position.x) * k;
      objs.position.y += (my * 0.4 - objs.position.y) * k;
      lets.position.x += (mx * 0.35 - lets.position.x) * k;
      lets.position.y += (-my * 0.22 - lets.position.y) * k;

      const wx = mx * visW - lets.position.x;
      const wy = -my * visH - lets.position.y;

      defs.forEach((d) => {
        if (!d.m.visible) return;
        const p = reduce ? 1 : clamp((t - d.delay) / 0.9, 0, 1);
        const e = p === 0 ? 0 : easeOutBack(p);
        const fl = reduce ? 0 : Math.sin(t * d.sp + d.ph) * 0.28 * p;
        d.m.position.set(d.bx, d.by + fl, d.z);
        d.m.scale.setScalar(Math.max(0.0001, d.bs * e));
        if (!reduce && !d.noSpin) {
          d.m.rotation.x += d.spin[0] * dt;
          d.m.rotation.y += d.spin[1] * dt;
        }
      });

      letters.forEach((l) => {
        const p = reduce ? 1 : clamp((t - l.delay) / 0.95, 0, 1);
        const e = easeOutCubic(p);
        l.mesh.material.opacity = clamp(p * 3, 0, 1);

        let tx = 0;
        let ty = 0;
        if (!reduce && p >= 1) {
          const dx = l.bx - wx;
          const dy = l.by - wy;
          const dist = Math.hypot(dx, dy);
          const R = 1.9;
          if (dist < R && dist > 0.001) {
            const f = (1 - dist / R) * 0.45;
            tx = (dx / dist) * f;
            ty = (dy / dist) * f;
          }
        }
        l.ox += (tx - l.ox) * k;
        l.oy += (ty - l.oy) * k;
        const fl = reduce ? 0 : Math.sin(t * 0.9 + l.ph) * 0.07 * p;
        l.mesh.position.set(l.bx + l.ox, l.by + (1 - e) * 5.5 + fl + l.oy, 0);
        l.mesh.rotation.z = l.tilt + (1 - e) * (l.ph % 2 > 1 ? 0.8 : -0.8);
      });
    }

    function frame() {
      requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!running || document.hidden) return;
      if (reduce) {
        if (dirty) {
          update(0);
          renderer.render(scene, camera);
          dirty = false;
        }
        return;
      }
      update(dt);
      renderer.render(scene, camera);
    }

    frame();
  }

  window.initHero3D = initHero3D;
})();
