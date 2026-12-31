(() => {
  "use strict";
  const WHATSAPP_NUMBER = "905394311772";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Stagger reveal
  const staggerEls = Array.from(document.querySelectorAll(".stagger-item"));
  if (prefersReduced || !("IntersectionObserver" in window)) {
    staggerEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add("is-visible"), idx * 60);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    staggerEls.forEach((el) => io.observe(el));
  }

  // Mobile menu
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  if (menuToggle && siteNav) {
    const closeMenu = () => {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Menüyü aç");
    };
    menuToggle.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });
    siteNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && siteNav.classList.contains("is-open")) { closeMenu(); menuToggle.focus(); }
    });
  }

  // Digital menu tabs
  const MENU = {
    meze: [
      ["Zeytinyağlı yaprak sarma", "Kendi ağaçlarımızdan zeytinyağı ve limonla günlük sarım"],
      ["16–17 çeşit ev yapımı meze", "Mevsimine göre günlük hazırlanan soğuk başlangıçlar"],
      ["Ev yapımı turşu çeşitleri", "Geleneksel aile tarifleriyle kurulan mevsim turşuları"],
      ["Gemlik zeytini & zeytinyağı", "Bahçemizden sofraya taze sunum"],
      ["Lakerda & deniz mezeleri", "Mevsim palamudu ve taze deniz ürünlerinden özel hazırlık"],
    ],
    hot: [
      ["Taze çıtır kalamar tava", "Özel sosuyla günlük kızartılmış Marmara kalamarı"],
      ["Tereyağlı karides güveç", "Sarımsaklı ve sıcak servis edilen taze karides"],
      ["Arnavut ciğeri", "Anne eli tarifiyle lokum kıvamında klasik ara sıcak"],
      ["Günlük sıcak deniz ürünleri", "Mevsim avına göre mutfak önerisi"],
    ],
    main: [
      ["Marmara’nın günlük taze balıkları", "Kışın soba közünde veya ızgarada mevsim balığı"],
      ["Palamut & hamsi çeşitleri", "Sezonuna göre ızgara ve tava sunumları"],
      ["Köfte & ızgara et çeşitleri", "Deniz ürünü tercih etmeyen misafirler için günlük ızgara"],
      ["Özel gün ve grup sofraları", "Evlilik yıl dönümü ve aile buluşmalarına özel masa düzeni"],
    ],
    breakfast: [
      ["Deniz kenarı kahvaltı sofrası", "Kendi zeytinimiz, zeytinyağımız ve taze kahvaltılıklarla"],
      ["Sıcak ve soğuk içecekler", "Çay, kahve ve mevsime uygun serinletici içecekler"],
      ["Alkollü içecek servisi", "Deniz kenarı ve soba başı sofralarına eşlik eden seçki"],
    ],
  };
  const mTabs = Array.from(document.querySelectorAll(".menu-tab"));
  const mPanel = document.getElementById("menu-panel");
  const mList = document.getElementById("menu-list");
  function setMenu(k) {
    const items = MENU[k]; if (!items || !mList) return;
    mTabs.forEach((t) => {
      const a = t.dataset.menuKey === k;
      t.classList.toggle("is-active", a);
      t.setAttribute("aria-selected", String(a));
      if (a && mPanel) mPanel.setAttribute("aria-labelledby", t.id);
    });
    mList.innerHTML = "";
    items.forEach(([name, desc]) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${name}</strong><span>${desc}</span>`;
      mList.appendChild(li);
    });
  }
  mTabs.forEach((t, i) => {
    t.addEventListener("click", () => setMenu(t.dataset.menuKey));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nx = mTabs[(i + (e.key === "ArrowRight" ? 1 : -1) + mTabs.length) % mTabs.length];
        nx.focus(); setMenu(nx.dataset.menuKey);
      }
    });
  });

  // Lightbox
  const gItems = Array.from(document.querySelectorAll("[data-lightbox-index]")).map((el) => ({
    el, src: el.querySelector("img").getAttribute("src"), alt: el.querySelector("img").getAttribute("alt"), caption: el.querySelector("span").textContent,
  }));
  const lb = document.getElementById("lightbox");
  let lbIdx = 0; let lastTrig = null;
  function showLb(i) {
    lbIdx = (i + gItems.length) % gItems.length;
    document.getElementById("lightbox-img").src = gItems[lbIdx].src;
    document.getElementById("lightbox-img").alt = gItems[lbIdx].alt;
    document.getElementById("lightbox-caption").textContent = gItems[lbIdx].caption;
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    lb.hidden = true; document.body.style.overflow = ""; lastTrig?.focus();
  }
  gItems.forEach((it, i) => it.el.addEventListener("click", () => {
    lastTrig = it.el; showLb(i); lb.hidden = false; document.body.style.overflow = "hidden";
    document.getElementById("lightbox-close").focus();
  }));
  document.getElementById("lightbox-close")?.addEventListener("click", closeLb);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => showLb(lbIdx - 1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => showLb(lbIdx + 1));
  lb?.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(lbIdx - 1);
    if (e.key === "ArrowRight") showLb(lbIdx + 1);
  });

  // Accessible Testimonials Carousel with Pause/Play
  const REVS = [
    ["“Akşam yemeği, manzara ve mezeler çok keyifliydi. Aile sıcaklığıyla ağırlayan Sibel Hanım ve ekibine içten teşekkür ederiz.”", "Gizem P.", "Google Haritalar"],
    ["“Çam ve zeytin ağaçlarının gölgesinde denize sıfır harika bir konum. Sakin, huzurlu ve aileyle gelinebilecek köklü bir yer.”", "Özberk Ç.", "Google Haritalar"],
    ["“Lezzetler gerçekten çok güzel; taze balık, kalamar ve ev yapımı mezeler için Karacaali’de ilk tercihimiz.”", "Oğuzhan Ç.", "Google Haritalar"],
    ["“Nuri Bey ve Onur Bey’in samimi ilgisi sayesinde kendimizi evimizde gibi hissettik. Tavsiye ederim.”", "İlker A.", "Google Haritalar"],
  ];
  let rIdx = 0; let paused = prefersReduced; let timer = null;
  const pBtn = document.getElementById("testimonial-pause");
  function renderR(i) {
    rIdx = (i + REVS.length) % REVS.length;
    const [t, a, s] = REVS[rIdx];
    document.getElementById("testimonial-text").textContent = t;
    document.getElementById("testimonial-author").textContent = a;
    document.getElementById("testimonial-source").textContent = s;
    document.getElementById("testimonial-counter").textContent = `${rIdx + 1} / ${REVS.length}`;
  }
  function stopT() { if (timer) { clearInterval(timer); timer = null; } }
  function startT() { stopT(); if (!paused) timer = setInterval(() => renderR(rIdx + 1), 6500); }
  if (pBtn) {
    pBtn.setAttribute("aria-pressed", String(paused)); pBtn.textContent = paused ? "Devam Et" : "Durdur";
    pBtn.addEventListener("click", () => {
      paused = !paused; pBtn.setAttribute("aria-pressed", String(paused)); pBtn.textContent = paused ? "Devam Et" : "Durdur";
      if (paused) stopT(); else startT();
    });
  }
  document.getElementById("testimonial-prev")?.addEventListener("click", () => { renderR(rIdx - 1); stopT(); });
  document.getElementById("testimonial-next")?.addEventListener("click", () => { renderR(rIdx + 1); stopT(); });
  const tBox = document.querySelector(".testimonial-block");
  tBox?.addEventListener("mouseenter", stopT);
  tBox?.addEventListener("focusin", stopT);
  tBox?.addEventListener("mouseleave", startT);
  startT();

  // Dual-mode booking + Error Summary + onBlur validation
  let mode = "restaurant";
  const mBtns = Array.from(document.querySelectorAll(".mode-btn"));
  const fRest = document.getElementById("fields-restaurant");
  const fMotel = document.getElementById("fields-motel");
  const bName = document.getElementById("b-name");
  const bPhone = document.getElementById("b-phone");
  const bNote = document.getElementById("b-note");
  const rDate = document.getElementById("r-date");
  const rTime = document.getElementById("r-time");
  const rGuests = document.getElementById("r-guests");
  const rArea = document.getElementById("r-area");
  const mIn = document.getElementById("m-in");
  const mOut = document.getElementById("m-out");
  const mAdults = document.getElementById("m-adults");
  const mChildren = document.getElementById("m-children");
  const sumBox = document.getElementById("error-summary");
  const sumList = document.getElementById("error-summary-list");
  const wWarn = document.getElementById("winter-warning");
  const statusEl = document.getElementById("form-status");

  const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmtTR = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-"); return `${d}.${m}.${y}`; };
  const today = new Date();
  rDate.min = toIso(today);
  const rd = new Date(today); rd.setDate(rd.getDate() + 2); if (rd.getDay() === 4) rd.setDate(rd.getDate() + 1); rDate.value = toIso(rd);
  mIn.min = toIso(today); mOut.min = toIso(today);
  const ms = new Date(today); ms.setDate(ms.getDate() + 7);
  const me = new Date(ms); me.setDate(me.getDate() + 2);
  mIn.value = toIso(ms); mOut.value = toIso(me);

  const isWinterThu = (iso) => {
    if (!iso) return false;
    const d = new Date(`${iso}T12:00:00`);
    const mo = d.getMonth() + 1;
    return [11, 12, 1, 2, 3].includes(mo) && d.getDay() === 4;
  };
  const nights = () => Math.round((new Date(`${mOut.value}T00:00:00`) - new Date(`${mIn.value}T00:00:00`)) / 86400000);

  function setMode(m) {
    mode = m;
    mBtns.forEach((b) => { const a = b.dataset.mode === m; b.classList.toggle("is-active", a); b.setAttribute("aria-selected", String(a)); });
    fRest.hidden = m !== "restaurant"; fMotel.hidden = m !== "motel";
    sumBox.hidden = true; updateSum();
  }
  mBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  document.getElementById("jump-motel-booking")?.addEventListener("click", () => {
    setMode("motel");
    document.getElementById("rezervasyon")?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  });

  function updateSum() {
    if (mode === "restaurant") {
      document.getElementById("sum-type").textContent = "Restoran / Masa";
      document.getElementById("sum-when").textContent = rDate.value ? `${fmtTR(rDate.value)} · ${rTime.value}` : "-";
      document.getElementById("sum-detail").textContent = `${rGuests.value} kişi · ${rArea.value}`;
      wWarn.hidden = !isWinterThu(rDate.value);
    } else {
      const n = nights();
      document.getElementById("sum-type").textContent = "Motel / Oda";
      document.getElementById("sum-when").textContent = n > 0 ? `${fmtTR(mIn.value)} – ${fmtTR(mOut.value)} (${n} gece)` : "Çıkış tarihi girişten sonra olmalı";
      document.getElementById("sum-detail").textContent = mChildren.value === "0" ? `${mAdults.value} yetişkin` : `${mAdults.value} yetişkin, ${mChildren.value} çocuk`;
      wWarn.hidden = true;
    }
  }
  [rDate, rTime, rGuests, rArea, mIn, mOut, mAdults, mChildren].forEach((el) => el.addEventListener("change", updateSum));
  updateSum();

  function setErr(inp, id, msg) {
    document.getElementById(id).textContent = msg;
    inp.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function checkField(inp) {
    if (inp === bName) { const m = bName.value.trim() ? "" : "Lütfen ad ve soyadınızı yazın."; setErr(bName, "err-b-name", m); return m; }
    if (inp === bPhone) { const m = bPhone.value.replace(/\D/g, "").length >= 10 ? "" : "Lütfen geçerli bir telefon numarası girin (en az 10 rakam)."; setErr(bPhone, "err-b-phone", m); return m; }
    if (inp === rDate && mode === "restaurant") { const m = rDate.value ? "" : "Lütfen masa tarihini seçin."; setErr(rDate, "err-r-date", m); return m; }
    if (inp === mIn && mode === "motel") { const m = mIn.value ? "" : "Lütfen giriş tarihini seçin."; setErr(mIn, "err-m-in", m); return m; }
    if (inp === mOut && mode === "motel") { const m = !mOut.value ? "Lütfen çıkış tarihini seçin." : nights() <= 0 ? "Çıkış tarihi girişten sonra olmalıdır." : ""; setErr(mOut, "err-m-out", m); return m; }
    return "";
  }
  [bName, bPhone, rDate, mIn, mOut].forEach((inp) => {
    inp.addEventListener("blur", () => checkField(inp));
    inp.addEventListener("input", () => { if (inp.getAttribute("aria-invalid") === "true") checkField(inp); });
  });

  function validateAll() {
    const activeFields = mode === "restaurant" ? [bName, bPhone, rDate] : [bName, bPhone, mIn, mOut];
    const errs = activeFields.map((el) => ({ el, msg: checkField(el) })).filter((x) => x.msg);
    sumList.innerHTML = "";
    if (errs.length > 0) {
      errs.forEach(({ el, msg }) => {
        const li = document.createElement("li");
        const a = document.createElement("a"); a.href = `#${el.id}`; a.textContent = msg;
        a.addEventListener("click", (ev) => { ev.preventDefault(); el.focus(); });
        li.appendChild(a); sumList.appendChild(li);
      });
      sumBox.hidden = false; sumBox.focus(); return false;
    }
    sumBox.hidden = true; return true;
  }

  function buildMsg() {
    const lines = [
      `Merhaba, Huzur Motel & Restoran ${mode === "restaurant" ? "masa rezervasyonu" : "oda talebi"}:`,
      `• Ad Soyad: ${bName.value.trim()}`,
      `• Telefon: ${bPhone.value.trim()}`,
    ];
    if (mode === "restaurant") {
      lines.push(`• Tarih: ${fmtTR(rDate.value)} · ${rTime.value}`, `• Kişi: ${rGuests.value} · ${rArea.value}`);
    } else {
      lines.push(`• Giriş–Çıkış: ${fmtTR(mIn.value)} – ${fmtTR(mOut.value)} (${nights()} gece)`, `• Misafir: ${mAdults.value} yetişkin${mChildren.value !== "0" ? `, ${mChildren.value} çocuk` : ""}`);
    }
    if (bNote.value.trim()) lines.push(`• Not: ${bNote.value.trim()}`);
    lines.push("Yazılı onay ve güncel fiyat bilgisini paylaşabilir misiniz?");
    return lines.join("\n");
  }

  document.getElementById("booking-form").addEventListener("submit", (ev) => {
    ev.preventDefault(); if (!validateAll()) return;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMsg())}`, "_blank", "noopener,noreferrer");
    statusEl.textContent = "WhatsApp mesajınız hazırlandı ve yeni sekmede açıldı.";
  });
  document.getElementById("btn-copy").addEventListener("click", async () => {
    if (!validateAll()) return;
    try { await navigator.clipboard.writeText(buildMsg()); statusEl.textContent = "Mesaj kopyalandı."; }
    catch { statusEl.textContent = "Kopyalama izni verilemedi; WhatsApp butonunu kullanabilirsiniz."; }
  });
})();
