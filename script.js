(() => {
  "use strict";
  const data = window.SITE_DATA;
  const media = window.WORK_MEDIA || [];
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const featured = $("#featuredProjects");
  const professional = $("#professionalProjects");
  const research = $("#researchList");
  const projectDialog = $("#projectDialog");
  const projectContent = $("#projectContent");
  const lightbox = $("#lightbox");
  let gallery = [];
  let activeIndex = 0;
  let lastTrigger = null;

  featured.innerHTML = data.projects.map((p) => `<button class="work-card" type="button" data-project="${esc(p.id)}" aria-label="Explore ${esc(p.title)}"><span class="work-card-visual"><img src="${esc(p.cover)}" alt="${esc(p.alt)}" loading="lazy"><span class="card-open" aria-hidden="true">↗</span></span><span class="work-card-meta"><span>${esc(p.category)}</span><span aria-hidden="true">↗</span></span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></button>`).join("");

  professional.innerHTML = data.professional.map((p) => {
    const bucket = media.find((entry) => entry.id === p.id) || media.find((entry) => Array.isArray(entry.items) && entry.items[0]?.src.includes(`/work/${p.id}/`));
    const first = bucket?.items?.[0];
    const all = bucket?.items || [];
    return `<button class="practice-card" type="button" data-professional="${esc(p.id)}"><span class="practice-visual"><img src="${esc(first?.src || "assets/ashira-mark.svg")}" alt="${esc(p.coverAlt)}" loading="lazy"><span class="card-open" aria-hidden="true">↗</span></span><span class="work-card-meta"><span>${esc(p.category)}</span><span aria-hidden="true">↗</span></span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></button>`;
  }).join("");

  research.innerHTML = data.reports.map((r) => `<article class="research-item"><a class="research-cover" href="${esc(r.pdf)}" target="_blank" rel="noopener" aria-label="View ${esc(r.title)}"><img src="${esc(r.cover)}" alt="Cover of ${esc(r.title)}" loading="lazy"></a><div class="research-copy"><span class="research-type">${esc(r.category)} · ${esc(r.type)}</span><h3>${esc(r.title)}</h3><span class="research-subtitle">${esc(r.subtitle)}</span><p>${esc(r.description)}</p><div class="research-actions"><a href="${esc(r.pdf)}" target="_blank" rel="noopener">View report <span aria-hidden="true">↗</span></a><a href="${esc(r.pdf)}" download>Download PDF <span aria-hidden="true">↓</span></a></div></div></article>`).join("");

  function openProject(project, trigger) {
    lastTrigger = trigger;
    const professionalItem = data.professional.find((p) => p.id === project);
    const item = professionalItem ? { ...professionalItem, images: media.find((m) => m.id === project)?.items || media.find((m) => m.items?.[0]?.src.includes(`/work/${project}/`))?.items || [] } : data.projects.find((p) => p.id === project);
    if (!item) return;
    gallery = item.images || [];
    const linkHtml = (item.links || []).map((link) => `<a class="text-action" href="${esc(link.href)}" ${link.external ? 'target="_blank" rel="noopener"' : ""} ${link.download ? "download" : ""}>${esc(link.label)} <span aria-hidden="true">${link.download ? "↓" : "↗"}</span></a>`).join("");
    const projectInfo = project === "fragaligence" ? `<section class="project-info-card" aria-label="Project information"><h3>Project information</h3><dl><div><dt>Discipline</dt><dd>Fashion / Graphics / CAD</dd></div><div><dt>Role</dt><dd>Designer</dd></div><div><dt>Tools</dt><dd>Adobe Illustrator / Photoshop</dd></div></dl></section>` : "";
    const researchNote = project === "fragaligence" ? `<aside class="project-research-note"><div><span class="section-kicker">FRAGALIGENCE / THE RESEARCH</span><h3>The science behind my designs</h3></div><p>Fragaligence explores emotional imperfection through Kintsugi, where brokenness is transformed into something meaningful. The accompanying dissertation, <em>The Nodes of Emotion and Fashion: Psychological Influences of Clothing Choices</em>, studies how clothing and emotional states connect, including enclothed cognition, colour, fit, style and self-perception. Together, the collection and research ask how clothes shape the way we feel, communicate and see ourselves.</p><div class="science-actions"><a class="text-action" href="assets/reports/nodes-of-emotion.pdf" target="_blank" rel="noopener">View report <span aria-hidden="true">↗</span></a><a class="text-action" href="assets/reports/nodes-of-emotion.pdf" download>Download PDF <span aria-hidden="true">↓</span></a></div><a class="project-qr" href="https://heyzine.com/flip-book/e895ae4bf4.html" target="_blank" rel="noopener"><img src="assets/images/fragaligence/lookbook-qr.png" alt="QR code for the Fragaligence interactive lookbook"><span>Interactive lookbook</span></a></aside>` : "";
    const projectFooter = `<footer class="project-footer"><a href="#contact" data-close-project-contact>Contact Ashira <span aria-hidden="true">↗</span></a><nav class="footer-social" aria-label="Social profiles"><a href="https://www.linkedin.com/in/ashirafernando/" target="_blank" rel="noopener" aria-label="LinkedIn profile"><span class="social-monogram" aria-hidden="true">in</span></a><span class="social-profile" aria-label="Behance profile to be linked"><span class="social-monogram social-behance" aria-hidden="true">Bē</span></span><span class="social-profile" aria-label="Instagram profile to be linked"><span class="social-monogram social-instagram" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="instagram-dot" cx="17.5" cy="6.8" r=".8"/></svg></span></span></nav></footer>`;
    projectContent.innerHTML = `<header class="dialog-project-head"><div><span class="section-kicker">${esc(item.category)}</span><h2 id="dialogTitle">${esc(item.title)}</h2></div><p>${esc(item.summary || item.description)}</p></header>${linkHtml ? `<div class="dialog-links">${linkHtml}</div>` : ""}${projectInfo}${researchNote}<div class="gallery-tools"><span>${gallery.length} images / select a frame to view</span><label class="gallery-filter">Filter by group <select aria-label="Filter images by group"><option value="all">All images</option>${[...new Set(gallery.map((image) => image.group))].map((group) => `<option value="${esc(group)}">${esc(group)}</option>`).join("")}</select></label></div><div class="project-gallery"></div>${projectFooter}`;
    const grid = $(".project-gallery", projectContent);
    const filter = $(".gallery-filter select", projectContent);
    function renderGallery(group = "all") {
      const shown = gallery.map((image, index) => ({ ...image, index })).filter((image) => group === "all" || image.group === group);
      grid.innerHTML = shown.map((image) => `<button type="button" class="gallery-tile" data-image-index="${image.index}" aria-label="View ${esc(image.label)}"><span class="gallery-image"><img src="${esc(image.src)}" alt="${esc(image.label)}" loading="lazy"></span><span class="gallery-caption">${esc(image.label)}</span><span class="gallery-group">${esc(image.group)}</span></button>`).join("");
    }
    renderGallery();
    filter.addEventListener("change", () => renderGallery(filter.value));
    projectDialog.showModal();
    document.body.classList.add("dialog-open");
  }
  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
  }
  function showImage(index) {
    if (!gallery.length) return;
    activeIndex = (index + gallery.length) % gallery.length;
    const image = gallery[activeIndex];
    $("#lightboxImage").src = image.src;
    $("#lightboxImage").alt = image.label;
    $("#lightboxImage").classList.remove("is-zoomed");
    $("#lightboxCaption").textContent = image.label;
    $("#lightboxCount").textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
    if (!lightbox.open) lightbox.showModal();
  }
  featured.addEventListener("click", (event) => { const card = event.target.closest("[data-project]"); if (card) openProject(card.dataset.project, card); });
  professional.addEventListener("click", (event) => { const card = event.target.closest("[data-professional]"); if (card) openProject(card.dataset.professional, card); });
  projectContent.addEventListener("click", (event) => { const tile = event.target.closest("[data-image-index]"); if (tile) showImage(Number(tile.dataset.imageIndex)); });
  projectContent.addEventListener("click", (event) => { if (event.target.closest("[data-close-project-contact]")) { event.preventDefault(); closeDialog(projectDialog); history.replaceState(null, "", "#contact"); document.querySelector("#contact").scrollIntoView({ behavior: "smooth" }); } });
  $("[data-close-project]").addEventListener("click", () => closeDialog(projectDialog));
  projectDialog.addEventListener("click", (event) => { if (event.target === projectDialog) closeDialog(projectDialog); });
  projectDialog.addEventListener("close", () => { document.body.classList.remove("dialog-open"); lastTrigger?.focus(); });
  $("[data-close-lightbox]").addEventListener("click", () => closeDialog(lightbox));
  $(".lightbox-prev").addEventListener("click", () => showImage(activeIndex - 1));
  $(".lightbox-next").addEventListener("click", () => showImage(activeIndex + 1));
  $("#lightboxImage").addEventListener("click", (event) => event.currentTarget.classList.toggle("is-zoomed"));
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeDialog(lightbox); });
  lightbox.addEventListener("keydown", (event) => { if (event.key === "ArrowRight") showImage(activeIndex + 1); if (event.key === "ArrowLeft") showImage(activeIndex - 1); });
  const menuButton = $(".menu-toggle");
  const nav = $("#siteNav");
  menuButton.addEventListener("click", () => { const open = menuButton.getAttribute("aria-expanded") !== "true"; menuButton.setAttribute("aria-expanded", String(open)); menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation"); nav.classList.toggle("is-open", open); });
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) { menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "Open navigation"); nav.classList.remove("is-open"); } });
  $("#contactForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `${form.get("enquiry")}: ${form.get("name")}`;
    const body = [`Name: ${form.get("name")}`, `Email: ${form.get("email")}`, `Organisation / University: ${form.get("organisation") || "—"}`, `Enquiry: ${form.get("enquiry")}`, "", form.get("message")].join("\n");
    $("#formNote").textContent = "Your email app should open with this message ready to send.";
    window.location.href = `mailto:omashee68@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
