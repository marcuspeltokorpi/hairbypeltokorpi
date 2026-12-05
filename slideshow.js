// =====================================================================
//  Bildspel – fristående modul.
//  Användning: <div class="slideshow" data-slideshow></div> + window.SALON_GALLERY
//  - Webbläsarens egen scroll med snap (svep på mobil, pilar/prickar på dator)
//  - Autouppspelning pausas vid hover, fokus, när bildspelet inte syns, när fliken
//    är dold, och stoppas helt när besökaren själv bläddrar.
//  - Ingen autouppspelning om besökaren valt minskad rörelse.
// =====================================================================
(function () {
  const root = document.querySelector("[data-slideshow]");
  const config = window.SALON_GALLERY || {};
  // Instagram-bilder (hämtas automatiskt via Behold) används i första hand, annars listan i gallery.js
  const instagram = config.useInstagram === false ? [] : window.SALON_GALLERY_INSTAGRAM || [];
  const images = instagram.length ? instagram : config.images || [];
  if (!root || !images.length) {
    root?.closest("section")?.setAttribute("hidden", "");
    return;
  }

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.innerHTML = `
    <div class="ss-track" tabindex="0" aria-roledescription="bildspel" aria-label="Bildgalleri"></div>
    <div class="ss-controls">
      <div class="ss-dots" role="group" aria-label="Välj bild"></div>
      <div class="ss-buttons">
        <button type="button" class="ss-btn ss-toggle" aria-label="Pausa bildspelet"></button>
        <button type="button" class="ss-btn" data-dir="-1" aria-label="Föregående bild">&larr;</button>
        <button type="button" class="ss-btn" data-dir="1" aria-label="Nästa bild">&rarr;</button>
      </div>
    </div>`;

  const track = root.querySelector(".ss-track");
  const dotsWrap = root.querySelector(".ss-dots");
  const toggle = root.querySelector(".ss-toggle");
  const arrows = root.querySelectorAll(".ss-btn[data-dir]");

  // Bilder
  images.forEach((img, i) => {
    const slide = document.createElement("figure");
    slide.className = "ss-slide";
    slide.setAttribute("aria-roledescription", "bild");
    slide.setAttribute("aria-label", `${i + 1} av ${images.length}`);
    const el = document.createElement("img");
    el.src = img.src;
    el.alt = img.alt || "";
    el.loading = i < 3 ? "eager" : "lazy";
    el.decoding = "async";
    el.draggable = false;
    // Saknas filen visas en platshållare så att layouten håller
    el.addEventListener("error", () => {
      slide.classList.add("is-missing");
      (el.closest(".ss-link") || el).remove();
      const ph = document.createElement("div");
      ph.className = "ss-placeholder";
      ph.textContent = img.src.split("/").pop();
      slide.prepend(ph);
    });
    if (img.href) {
      // Bilden länkar till inlägget på Instagram
      const link = document.createElement("a");
      link.href = img.href;
      link.target = "_blank";
      link.rel = "noopener";
      link.className = "ss-link";
      link.setAttribute("aria-label", `${img.alt || "Bild"} – öppna på Instagram`);
      link.appendChild(el);
      slide.appendChild(link);
    } else {
      slide.appendChild(el);
    }
    if (img.caption) {
      const cap = document.createElement("figcaption");
      cap.textContent = img.caption;
      slide.appendChild(cap);
    }
    track.appendChild(slide);
  });
  const slides = [...track.children];

  // Prickar
  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "ss-dot";
    d.setAttribute("aria-label", `Visa bild ${i + 1}`);
    d.addEventListener("click", () => { stopAutoplay(); goTo(i); });
    dotsWrap.appendChild(d);
    return d;
  });

  // Hur många bilder får plats samtidigt (styrs av CSS)
  const perView = () => Math.max(1, Math.round(track.clientWidth / slides[0].offsetWidth));
  const lastStart = () => Math.max(0, slides.length - perView());
  const current = () => {
    const left = track.scrollLeft;
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - track.offsetLeft - left) < Math.abs(slides[best].offsetLeft - track.offsetLeft - left)) best = i;
    });
    return best;
  };
  const goTo = (i) => {
    const index = Math.min(Math.max(i, 0), lastStart());
    track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Synka prickar/pilar med scrollposition
  const update = () => {
    const i = current();
    const visible = perView();
    dots.forEach((d, n) => {
      const active = n >= i && n < i + visible;
      d.classList.toggle("is-active", active);
      d.setAttribute("aria-current", n === i ? "true" : "false");
    });
    arrows[0].disabled = track.scrollLeft <= 2;
    arrows[1].disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  };
  let raf = 0;
  track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener("resize", update);

  arrows.forEach((b) => b.addEventListener("click", () => {
    stopAutoplay();
    goTo(current() + Number(b.dataset.dir));
  }));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); stopAutoplay(); goTo(current() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); stopAutoplay(); goTo(current() - 1); }
  });

  // ---- Autouppspelning ----
  let enabled = config.autoplay !== false && !reduceMotion && slides.length > perView();
  let timer = null;
  let hovering = false, focused = false, inView = false;

  const canRun = () => enabled && !hovering && !focused && inView && !document.hidden;
  const tick = () => {
    const i = current();
    goTo(i >= lastStart() ? 0 : i + 1);
  };
  const sync = () => {
    clearInterval(timer);
    timer = canRun() ? setInterval(tick, config.interval || 5000) : null;
    toggle.hidden = !(config.autoplay !== false && !reduceMotion && slides.length > perView());
    toggle.classList.toggle("is-paused", !enabled);
    toggle.setAttribute("aria-label", enabled ? "Pausa bildspelet" : "Spela bildspelet");
  };
  function stopAutoplay() { enabled = false; sync(); }

  toggle.addEventListener("click", () => { enabled = !enabled; sync(); });
  // Besökaren tar över: svep/drag stoppar autouppspelningen
  track.addEventListener("pointerdown", stopAutoplay, { passive: true });
  track.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stopAutoplay(); }, { passive: true });
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; sync(); } });
  root.addEventListener("pointerleave", () => { hovering = false; sync(); });
  root.addEventListener("focusin", () => { focused = true; sync(); });
  root.addEventListener("focusout", () => { focused = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: 0.4 }).observe(root);

  update();
  sync();
})();
