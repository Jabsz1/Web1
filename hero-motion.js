(() => {
  "use strict";

  const hero = document.querySelector(".hero");
  if (!hero) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const lens = hero.querySelector(".hero-lens");
  const trails = [...hero.querySelectorAll(".hero-trail")];
  const media = hero.querySelector(".hero-media");
  const journey = hero.querySelector(".hero-journey path");
  const headings = [...document.querySelectorAll(".letter-heading")];

  document.querySelectorAll(".tool-card img").forEach((image) => {
    const card = image.closest(".tool-card");
    if (!card) return;
    const markStatus = () => card.classList.toggle("is-logo-missing", !image.naturalWidth);
    if (image.complete) markStatus();
    else {
      image.addEventListener("load", markStatus, { once: true });
      image.addEventListener("error", markStatus, { once: true });
    }
  });

  headings.forEach((heading) => {
    const label = heading.textContent.trim();
    heading.setAttribute("aria-label", label);
    heading.textContent = "";
    [...label].forEach((character, index) => {
      const letter = document.createElement("span");
      letter.textContent = character === " " ? "\u00a0" : character;
      letter.setAttribute("aria-hidden", "true");
      letter.style.setProperty("--letter-index", index);
      heading.append(letter);
    });
    heading.classList.add("is-prepared");
  });

  if ("IntersectionObserver" in window) {
    const headingObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    headings.forEach((heading) => headingObserver.observe(heading));
  } else {
    headings.forEach((heading) => heading.classList.add("is-visible"));
  }

  if (journey && !reduceMotion.matches) {
    let pathLength = 0;
    try { pathLength = journey.getTotalLength(); } catch { pathLength = 0; }
    if (pathLength) {
      journey.style.strokeDasharray = String(pathLength);
      journey.style.strokeDashoffset = String(pathLength);
      let scrollFrame = 0;
      const drawJourney = () => {
        scrollFrame = 0;
        const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight * 0.85)));
        journey.style.strokeDashoffset = String(pathLength * (1 - progress));
      };
      const queueJourney = () => {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(drawJourney);
      };
      window.addEventListener("scroll", queueJourney, { passive: true });
      window.addEventListener("resize", queueJourney, { passive: true });
      drawJourney();
    }
  } else if (journey) {
    journey.style.strokeDashoffset = "0";
  }

  if (!lens || !media || !finePointer.matches || reduceMotion.matches) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let pointerVelocity = 0;
  let targetRotation = 0;
  let lastPointer = null;
  let lastPointerTime = 0;
  let frame = 0;
  let active = false;
  let fastShape = false;
  const history = [];
  const ease = 0.17;

  const onPointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const rect = media.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    const now = performance.now();
    const width = lens.offsetWidth;
    const height = lens.offsetHeight;
    targetX = Math.max(width / 2, Math.min(rect.width - width / 2, event.clientX - rect.left));
    targetY = Math.max(height / 2, Math.min(rect.height - height / 2, event.clientY - rect.top));
    if (lastPointer) {
      const elapsed = Math.max(10, now - lastPointerTime);
      const distance = Math.hypot(targetX - lastPointer.x, targetY - lastPointer.y);
      pointerVelocity = pointerVelocity * 0.62 + (distance / elapsed) * 0.38;
      targetRotation = Math.max(-9, Math.min(9, (targetX - lastPointer.x) * 0.07));
    }
    lastPointer = { x: targetX, y: targetY };
    lastPointerTime = now;
    history.unshift({ x: targetX, y: targetY });
    history.length = Math.min(history.length, 12);
    const pointX = (event.clientX - heroRect.left) / Math.max(1, heroRect.width) - 0.5;
    const pointY = (event.clientY - heroRect.top) / Math.max(1, heroRect.height) - 0.5;
    hero.style.setProperty("--parallax-x", `${pointX * -5}px`);
    hero.style.setProperty("--parallax-y", `${pointY * -4}px`);
    hero.style.setProperty("--wave-x", `${pointX * 9}px`);
    hero.style.setProperty("--wave-y", `${pointY * 7}px`);
    if (!active) {
      active = true;
      currentX = targetX;
      currentY = targetY;
      hero.classList.add("is-revealing");
    }
    const shouldMorph = pointerVelocity > 0.72;
    if (shouldMorph !== fastShape) {
      fastShape = shouldMorph;
      lens.classList.toggle("is-fluid-fast", fastShape);
    }
    if (!frame) frame = requestAnimationFrame(animateLens);
  };

  function animateLens() {
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;
    targetRotation *= 0.94;
    lens.style.transform = `translate3d(${currentX - lens.offsetWidth / 2}px,${currentY - lens.offsetHeight / 2}px,0) rotate(${targetRotation}deg)`;
    trails.forEach((trail, index) => {
      const sample = history[Math.min(history.length - 1, (index + 1) * 2)];
      if (!sample) return;
      const scale = 1 - index * 0.13;
      const opacity = Math.max(0, Math.min(0.32, pointerVelocity * (0.2 - index * 0.045)));
      trail.style.transform = `translate3d(${sample.x - trail.offsetWidth / 2}px,${sample.y - trail.offsetHeight / 2}px,0) scale(${scale})`;
      trail.style.opacity = String(opacity);
    });
    pointerVelocity *= 0.94;
    if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5 || pointerVelocity > 0.015) {
      frame = requestAnimationFrame(animateLens);
    } else {
      frame = 0;
      trails.forEach((trail) => { trail.style.opacity = "0"; });
    }
  }

  const onPointerLeave = () => {
    active = false;
    fastShape = false;
    lens.classList.remove("is-fluid-fast");
    hero.classList.remove("is-revealing");
    hero.style.setProperty("--parallax-x", "0px");
    hero.style.setProperty("--parallax-y", "0px");
    hero.style.setProperty("--wave-x", "0px");
    hero.style.setProperty("--wave-y", "0px");
    trails.forEach((trail) => { trail.style.opacity = "0"; });
    history.length = 0;
    lastPointer = null;
    pointerVelocity = 0;
    targetRotation = 0;
  };

  hero.addEventListener("pointermove", onPointerMove, { passive: true });
  hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
  finePointer.addEventListener?.("change", (event) => { if (!event.matches) onPointerLeave(); });
  reduceMotion.addEventListener?.("change", (event) => { if (event.matches) onPointerLeave(); });
})();
