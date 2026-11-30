/* =========================================================
   1. KONFIGURASI
   Ubah nilai di sini sebelum situs dipublikasikan.
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = {
    /* true = animasi dimatikan bila sistem pengguna meminta "kurangi gerakan".
       Sesuai ketentuan tugas, nilai awal false agar animasi hero tetap jalan. */
    respectReducedMotion: false,
  };

  const $$ = (sel) => Array.prototype.slice.call(document.querySelectorAll(sel));

  /* =======================================================
     2. MODE GERAKAN
     ?motion=reduce memaksa statis, ?motion=full memaksa animasi.
     Selain itu, konfigurasi di atas yang menentukan.
     ======================================================= */
  const motionQuery = new URLSearchParams(window.location.search).get("motion");
  const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function reduceMotion() {
    if (motionQuery === "reduce") return true;
    if (motionQuery === "full") return false;
    return CONFIG.respectReducedMotion && systemReduce.matches;
  }

  function syncMotionClass() {
    document.documentElement.classList.toggle("respect-rm", reduceMotion());
  }

  syncMotionClass();
  try {
    systemReduce.addEventListener("change", syncMotionClass);
  } catch (err) {
    /* Browser lama tidak mendukung addEventListener pada MediaQueryList */
  }

  /* =======================================================
     3. NAVBAR
     - bayangan saat halaman digulir
     - menu mobile tertutup setelah tautan diklik
     - penanda tautan aktif mengikuti bagian yang terlihat
     ======================================================= */
  const nav = document.getElementById("mainNav");
  const navMenu = document.getElementById("navMenu");
  const navLinks = $$("#mainNav .nav-link");

  const navTargets = navLinks
    .map((link) => {
      const href = link.getAttribute("href") || "";
      const hashIndex = href.indexOf("#");
      const id = hashIndex === -1 ? "" : href.slice(hashIndex + 1);
      return { link, id, section: id ? document.getElementById(id) : null };
    })
    .filter((target) => target.section);

  function setActiveLink(id) {
    navTargets.forEach(({ link, id: targetId }) => {
      const isActive = targetId === id;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveLink() {
    if (!navTargets.length) return;

    const offset = window.scrollY + window.innerHeight * 0.35;
    let currentId = navTargets[0].id;

    navTargets.forEach(({ id, section }) => {
      if (section.offsetTop <= offset) currentId = id;
    });

    setActiveLink(currentId);
  }

  let navTicking = false;
  function onNavScroll() {
    if (navTicking) return;
    navTicking = true;
    window.requestAnimationFrame(() => {
      if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 24);
      updateActiveLink();
      navTicking = false;
    });
  }

  window.addEventListener("scroll", onNavScroll, { passive: true });
  window.addEventListener("resize", updateActiveLink);
  onNavScroll();

  $$("#navMenu a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!navMenu || !navMenu.classList.contains("show")) return;
      if (window.bootstrap && window.bootstrap.Collapse) {
        const collapse = window.bootstrap.Collapse.getOrCreateInstance(navMenu, { toggle: false });
        collapse.hide();
      } else {
        navMenu.classList.remove("show");
      }
    });
  });

  /* =======================================================
     4. TOMBOL KEMBALI KE ATAS
     ======================================================= */
  const backToTop = document.getElementById("backToTop");

  if (backToTop) {
    const syncBackToTop = () => {
      backToTop.hidden = window.scrollY < 560;
    };

    window.addEventListener("scroll", syncBackToTop, { passive: true });
    syncBackToTop();

    backToTop.addEventListener("click", () => {
      const behavior = reduceMotion() ? "auto" : "smooth";
      window.scrollTo({ top: 0, behavior: behavior });
      const brand = document.querySelector(".navbar-brand");
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* =======================================================
     5. TAHUN HAK CIPTA
     ======================================================= */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =======================================================
     6. PROGRESS BAR KEAHLIAN
     Nilai diambil dari atribut data-value (0 sampai 100).
     ======================================================= */
  $$(".progress-bar[data-value]").forEach((bar) => {
    const raw = parseFloat(bar.getAttribute("data-value"));
    const value = Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : 0;
    const item = bar.closest(".skill-item");
    const progress = bar.parentElement;

    bar.style.width = value + "%";

    if (progress) progress.setAttribute("aria-valuenow", String(value));

    const valueLabel = item ? item.querySelector(".skill-value") : null;
    if (valueLabel) valueLabel.textContent = value + "%";
  });

  /* =======================================================
     7. FILTER PROYEK
     Tombol filter memakai data-filter, kartu memakai
     data-category yang boleh berisi beberapa kategori.
     ======================================================= */
  const filterButtons = $$(".filter-btn");
  const projectItems = $$(".project-item");
  const filterStatus = document.getElementById("filterStatus");
  const projectEmpty = document.getElementById("projectEmpty");

  function applyFilter(filter) {
    let visible = 0;

    projectItems.forEach((item) => {
      const categories = (item.getAttribute("data-category") || "").split(/\s+/);
      const show = filter === "all" || categories.indexOf(filter) !== -1;
      item.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });

    filterButtons.forEach((button) => {
      const active = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (filterStatus) {
      filterStatus.textContent = "Menampilkan " + visible + " proyek.";
    }
    if (projectEmpty) projectEmpty.hidden = visible > 0;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyFilter(button.getAttribute("data-filter") || "all");
    });
  });

  /* =======================================================
     8. MODAL DETAIL PROYEK
     Seluruh isi modal dibaca dari atribut data-* tombol.
     ======================================================= */
  const projectModal = document.getElementById("projectModal");

  if (projectModal) {
    projectModal.addEventListener("show.bs.modal", (event) => {
      const trigger = event.relatedTarget;
      if (!trigger) return;

      const data = trigger.dataset;
      const title = document.getElementById("projectModalTitle");
      const category = document.getElementById("projectModalCategory");
      const desc = document.getElementById("projectModalDesc");
      const image = document.getElementById("projectModalImage");
      const badge = document.getElementById("projectModalBadge");
      const tools = document.getElementById("projectModalTools");
      const note = document.getElementById("projectModalNote");
      const demo = document.getElementById("projectModalDemo");
      const repo = document.getElementById("projectModalRepo");
      const detail = document.getElementById("projectModalDetail");

      if (title) title.textContent = data.title || "Detail proyek";
      if (category) category.textContent = data.category || "";
      if (desc) desc.textContent = data.desc || "";

      if (image) {
        image.src = data.image || "";
        image.alt = data.imageAlt || "";
      }

      if (badge) badge.classList.toggle("d-none", data.example !== "true");

      if (tools) {
        tools.textContent = "";
        (data.tools || "").split(",").forEach((tool) => {
          const name = tool.trim();
          if (!name) return;
          const li = document.createElement("li");
          li.className = "tag";
          li.textContent = name;
          tools.appendChild(li);
        });
      }

      if (note) {
        note.textContent = data.note || "";
        note.hidden = !data.note;
      }

      [demo, repo, detail].forEach((link) => {
        if (!link) return;
        const href = link === demo ? data.demo : link === repo ? data.repo : data.detail;
        const hasLink = href && href !== "#";
        const external = link === demo || link === repo;

        link.hidden = !hasLink;
        if (hasLink) {
          link.href = href;
          if (external) {
            link.target = "_blank";
            link.rel = "noopener";
          }
        } else {
          link.removeAttribute("href");
          link.removeAttribute("target");
          link.removeAttribute("rel");
        }
      });
    });
  }

  /* =======================================================
     9. FORMULIR KONTAK
     Validasi memakai kelas Bootstrap. Bila valid, browser
     membuka aplikasi email. Tidak ada data yang dikirim ke
     layanan pihak ketiga.
     ======================================================= */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!contactForm.checkValidity()) {
        contactForm.classList.add("was-validated");
        if (formStatus) {
          formStatus.textContent = "Periksa kembali isian yang ditandai.";
          formStatus.classList.add("is-error");
        }
        const firstInvalid = contactForm.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const mailto = contactForm.getAttribute("data-mailto") || "";
      const placeholderEmail = /^ganti@email\.com$/i.test(mailto);
      if (!mailto || mailto.indexOf("@") === -1 || placeholderEmail) {
        if (formStatus) {
          formStatus.textContent = "Alamat email pemilik belum diisi. Hubungi pemilik situs untuk memperbaikinya.";
          formStatus.classList.add("is-error");
        }
        return;
      }

      const data = new FormData(contactForm);
      const subject = encodeURIComponent("[Portofolio] " + (data.get("subjek") || "Pesan baru"));
      const body = encodeURIComponent(
        "Nama: " +
          (data.get("nama") || "") +
          "\n" +
          "Email: " +
          (data.get("email") || "") +
          "\n\n" +
          (data.get("pesan") || ""),
      );

      window.location.href = "mailto:" + mailto + "?subject=" + subject + "&body=" + body;

      if (formStatus) {
        formStatus.textContent = "Aplikasi email sedang dibuka. Bila tidak terbuka, kirim langsung ke " + mailto + ".";
        formStatus.classList.remove("is-error");
      }
    });

    contactForm.addEventListener("input", (event) => {
      if (!contactForm.classList.contains("was-validated")) return;
      const field = event.target;
      if (field && field.classList && field.classList.contains("form-control")) {
        const valid = field.checkValidity();
        field.classList.toggle("is-invalid", !valid);
        field.classList.toggle("is-valid", valid);
      }
    });
  }

  /* =======================================================
     10. JALANKAN ANIMASI HERO 3D
     Tunggu Poppins siap agar bentuk huruf tepat, dengan
     batas waktu 2,5 detik bila font lambat atau offline.
     ======================================================= */
  function startHero() {
    if (typeof window.initHero3D !== "function") return;

    const wait =
      document.fonts && document.fonts.load
        ? Promise.race([
            document.fonts.load("800 210px Poppins"),
            new Promise((resolve) => window.setTimeout(resolve, 2500)),
          ])
        : Promise.resolve();

    wait
      .catch(() => {})
      .then(() => {
        window.initHero3D({ reduceMotion: reduceMotion() });
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startHero);
  } else {
    startHero();
  }
})();
