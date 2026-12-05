(function () {
  const s = window.SALON;

  // Alla "Boka"-knappar går till Bokadirekt i ny flik
  document.querySelectorAll("[data-book]").forEach((el) => {
    el.href = s.bokadirektUrl;
    el.target = "_blank";
    el.rel = "noopener";
  });

  document.querySelectorAll("[data-insta]").forEach((el) => (el.href = s.instagramUrl));
  document.querySelectorAll("[data-insta-handle]").forEach((el) => (el.textContent = s.instagramHandle));

  // Tjänster – flikar per kategori, varje rad länkar direkt till tjänsten på Bokadirekt
  const categories = window.SALON_SERVICES || [];
  const tabs = document.getElementById("service-tabs");
  const list = document.getElementById("services");

  const showCategory = (index) => {
    tabs.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", i === index));
    list.innerHTML = "";
    categories[index].services.forEach((svc) => {
      const row = document.createElement("article");
      row.className = "service-row";
      row.innerHTML = `
        <div class="service-info">
          <h3></h3>
          <p class="desc"></p>
        </div>
        <div class="service-meta">
          <span class="price"></span>
          <span class="duration"></span>
        </div>
        <a class="btn btn-small" target="_blank" rel="noopener">Boka</a>`;
      row.querySelector("h3").textContent = svc.name;
      const desc = row.querySelector(".desc");
      if (svc.description) desc.textContent = svc.description;
      else desc.remove();
      row.querySelector(".price").textContent = svc.price;
      row.querySelector(".duration").textContent = svc.duration;
      row.querySelector("a").href = svc.url;
      list.appendChild(row);
    });
  };

  categories.forEach((cat, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.textContent = cat.category;
    b.addEventListener("click", () => showCategory(i));
    tabs.appendChild(b);
  });
  if (categories.length) showCategory(0);

  // Porträtt: visa monogrammet om bilden saknas
  const portrait = document.querySelector(".hero-portrait");
  const portraitImg = portrait?.querySelector("img");
  if (portraitImg) {
    const noPhoto = () => portrait.classList.add("no-photo");
    portraitImg.addEventListener("error", noPhoto);
    if (portraitImg.complete && !portraitImg.naturalWidth) noPhoto();
  }

  // Google-recensioner
  const r = window.SALON_REVIEWS;
  if (r) {
    document.querySelector("[data-rating]").textContent = r.rating;
    document.querySelector("[data-count]").textContent = r.count;
    document.querySelector("[data-google]").href = r.googleUrl;
    document.querySelector("[data-featured-quote]").textContent = `”${r.featured.quote}”`;
    document.querySelector("[data-featured-name]").textContent = `— ${r.featured.name}, via Google`;

    // Blanda Google- och Bokadirekt-omdömen i ny ordning vid varje sidladdning
    const shuffle = (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const bd = window.SALON_BOKADIREKT_REVIEWS;
    const google = r.reviews.map((rev) => ({ ...rev, source: "Google" }));
    const bokadirekt = bd ? bd.reviews.map((rev) => ({ ...rev, source: "Bokadirekt" })) : [];
    // 4 från Google (oftast längre) + 8 från Bokadirekt, sedan blandat
    const picked = shuffle([...shuffle(google).slice(0, 4), ...shuffle(bokadirekt).slice(0, 8)]);

    // Totalt antal omdömen i hero (Google + Bokadirekt, avrundat nedåt till tiotal)
    const heroCount = document.querySelector("[data-hero-count]");
    if (heroCount) heroCount.textContent = `${Math.floor((r.count + (bd ? bd.count : 0)) / 10) * 10}+`;

    if (bd) {
      const bdLink = document.querySelector("[data-bokadirekt]");
      bdLink.href = bd.url;
      document.querySelector("[data-bd-count]").textContent = bd.count;
      bdLink.parentElement.hidden = false;
    }

    const track = document.getElementById("reviews");
    picked.forEach((rev) => {
      const card = document.createElement("figure");
      card.className = "review";
      card.innerHTML = `
        <div class="review-top">
          <div class="stars" aria-label="5 av 5 stjärnor">★★★★★</div>
          <span class="review-service"></span>
        </div>
        <blockquote><p></p></blockquote>
        <button type="button" class="review-more">Se mer</button>
        <figcaption>
          <span class="review-name"></span>
          <span class="review-source"></span>
        </figcaption>`;
      card.querySelector("p").textContent = rev.text;
      card.querySelector(".review-name").textContent = rev.name;
      card.querySelector(".review-source").textContent = rev.date ? `${rev.source} · ${rev.date}` : rev.source;
      const service = card.querySelector(".review-service");
      if (rev.service) service.textContent = rev.service;
      else service.remove();
      track.appendChild(card);

      // "Se mer" syns bara när texten är avklippt (platsen finns ändå kvar, så alla kort blir lika höga)
      const quote = card.querySelector("blockquote");
      const more = card.querySelector(".review-more");
      if (quote.scrollHeight > quote.clientHeight + 2) {
        more.classList.add("is-visible");
        more.setAttribute("aria-expanded", "false");
        more.addEventListener("click", () => {
          // Kortet behåller sin storlek – texten blir scrollbar inne i kortet
          const open = card.classList.toggle("is-open");
          more.textContent = open ? "Visa mindre" : "Se mer";
          more.setAttribute("aria-expanded", String(open));
          quote.scrollTop = 0;
          if (open) quote.tabIndex = 0; else quote.removeAttribute("tabindex");
        });
      } else {
        more.tabIndex = -1;
        more.setAttribute("aria-hidden", "true");
      }
    });

    // Pilknappar: bläddra en kortbredd i taget, inaktivera vid ändarna
    const buttons = document.querySelectorAll(".carousel-btn");
    const updateButtons = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      buttons[0].disabled = track.scrollLeft <= 2;
      buttons[1].disabled = track.scrollLeft >= max;
    };
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        const step = track.querySelector(".review").offsetWidth + 24;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduce ? "auto" : "smooth" });
      })
    );
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }

  // Kontakt
  const contactList = document.getElementById("contact-list");
  const addItem = (label, value, href) => {
    if (!value) return;
    const li = document.createElement("li");
    li.innerHTML = `<strong></strong> `;
    li.querySelector("strong").textContent = label;
    const v = document.createElement(href ? "a" : "span");
    v.textContent = value;
    if (href) {
      v.href = href;
      if (href.startsWith("http")) { v.target = "_blank"; v.rel = "noopener"; }
    }
    li.appendChild(v);
    contactList.appendChild(li);
  };
  addItem("Adress", s.address, s.address ? "https://maps.google.com/?q=" + encodeURIComponent(s.address) : null);
  addItem("Salong", s.addressNote, null);
  addItem("Telefon", s.phone, s.phone ? "tel:" + s.phone.replace(/[^\d+]/g, "") : null);
  addItem("E-post", s.email, s.email ? "mailto:" + s.email : null);
  addItem("Instagram", s.instagramHandle, s.instagramUrl);

  // Öppettider
  const hours = document.getElementById("hours");
  s.openingHours.forEach(([day, time]) => {
    const tr = hours.insertRow();
    tr.insertCell().textContent = day;
    tr.insertCell().textContent = time;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
