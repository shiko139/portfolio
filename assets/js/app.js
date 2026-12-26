(() => {
  "use strict";

  const root = document.documentElement;
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const dataEl = document.getElementById("portfolioData");
  const data = dataEl ? JSON.parse(dataEl.textContent || "{}") : {};
  const isRTL = root.dir === "rtl";

  // Persist language choice so index.html respects it next visit
  try {
    localStorage.setItem("preferred-lang", isRTL ? "ar" : "en");
  } catch { /* ignore storage errors */ }

  // ── 1. Theme Toggle (follows Modern Web Guidance dark-mode-toggle) ───────
  const themeBtn = document.getElementById("themeToggle");
  const getCurrentRenderedScheme = () => {
    const content = metaScheme?.getAttribute("content") || "dark light";
    if (content === "light" || content === "dark") return content;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  };

  const applyTheme = (val) => {
    if (!metaScheme) return;
    metaScheme.setAttribute("content", val || "dark light");
    if (themeBtn) {
      const rendered = getCurrentRenderedScheme();
      const label = rendered === "dark"
        ? (isRTL ? "التبديل إلى الوضع الفاتح" : "Switch to light mode")
        : (isRTL ? "التبديل إلى الوضع الداكن" : "Switch to dark mode");
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
  };

  if (themeBtn && metaScheme) {
    applyTheme(metaScheme.getAttribute("content"));
    themeBtn.addEventListener("click", () => {
      const current = getCurrentRenderedScheme();
      const target = current === "dark" ? "light" : "dark";
      const systemDefault = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      try {
        if (target === systemDefault) {
          localStorage.removeItem("color-scheme");
          applyTheme("dark light");
        } else {
          localStorage.setItem("color-scheme", target);
          applyTheme(target);
        }
      } catch {
        applyTheme(target);
      }
      // Redraw canvas colors on theme change
      drawNeuralFrame?.();
    });
    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme") {
        applyTheme(event.newValue || "dark light");
      }
    });
  }

  // ── 2. Motion Pause / Play Control (WCAG 2.2.2) ──────────────────────────
  const motionBtn = document.getElementById("motionToggle");
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let userPaused = false;
  try {
    userPaused = localStorage.getItem("motion-paused") === "1";
  } catch { /* ignore */ }

  const isMotionPaused = () => userPaused || reducedQuery.matches;
  const syncMotionUI = () => {
    if (userPaused) {
      root.setAttribute("data-motion", "paused");
    } else {
      root.removeAttribute("data-motion");
    }
    if (motionBtn) {
      const label = userPaused
        ? (isRTL ? "تشغيل الحركة" : "Play ambient motion")
        : (isRTL ? "إيقاف الحركة" : "Pause ambient motion");
      motionBtn.setAttribute("aria-label", label);
      motionBtn.setAttribute("title", label);
    }
  };
  syncMotionUI();

  // ── 3. Ambient Neural Network Canvas (Hero) ──────────────────────────────
  const canvas = document.getElementById("heroCanvas");
  let rafId = 0;
  let canvasInView = true;
  let drawNeuralFrame = null;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let nodes = [];

    const buildNodes = () => {
      const count = Math.max(18, Math.min(44, Math.floor((width * height) / 17000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: 1.5 + (i % 3) * 0.9,
        hue: i % 5 === 0 ? "green" : i % 2 === 0 ? "blue" : "purple",
      }));
    };

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(260, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
      draw(false);
    };

    const draw = (step) => {
      const light = getCurrentRenderedScheme() === "light";
      ctx.clearRect(0, 0, width, height);
      const maxDist = 148;
      for (const n of nodes) {
        if (step) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (light ? 0.16 : 0.22);
            ctx.strokeStyle = i % 2 === 0
              ? `rgba(${light ? "9,105,218" : "88,166,255"},${alpha.toFixed(3)})`
              : `rgba(${light ? "130,80,223" : "137,87,229"},${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        const color = n.hue === "green"
          ? (light ? "rgba(26,127,55,0.55)" : "rgba(63,185,80,0.65)")
          : n.hue === "purple"
            ? (light ? "rgba(130,80,223,0.5)" : "rgba(163,113,247,0.65)")
            : (light ? "rgba(9,105,218,0.5)" : "rgba(88,166,255,0.68)");
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawNeuralFrame = () => draw(false);

    const loop = () => {
      rafId = 0;
      if (isMotionPaused() || !canvasInView || document.hidden) return;
      draw(true);
      rafId = requestAnimationFrame(loop);
    };

    const startIfAllowed = () => {
      if (!rafId && !isMotionPaused() && canvasInView && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    window.addEventListener("resize", () => {
      resize();
      startIfAllowed();
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        canvasInView = entries[0]?.isIntersecting ?? true;
        if (canvasInView) startIfAllowed();
        else stopLoop();
      });
      io.observe(canvas);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else startIfAllowed();
    });

    reducedQuery.addEventListener?.("change", () => {
      if (isMotionPaused()) stopLoop();
      else startIfAllowed();
    });

    if (motionBtn) {
      motionBtn.addEventListener("click", () => {
        userPaused = !userPaused;
        try { localStorage.setItem("motion-paused", userPaused ? "1" : "0"); } catch { /* ignore */ }
        syncMotionUI();
        if (userPaused) stopLoop();
        else startIfAllowed();
      });
    }

    startIfAllowed();
  }

  // ── 4. Hero Terminal Phrase Rotator ──────────────────────────────────────
  const rotator = document.getElementById("rotator");
  const phrases = Array.isArray(data.phrases) ? data.phrases : [];
  let phraseIdx = 0;
  if (rotator && phrases.length > 1) {
    setInterval(() => {
      if (isMotionPaused() || document.hidden) return;
      rotator.classList.add("is-fading");
      setTimeout(() => {
        phraseIdx = (phraseIdx + 1) % phrases.length;
        rotator.textContent = phrases[phraseIdx];
        rotator.classList.remove("is-fading");
      }, 280);
    }, 3600);
  }

  // ── 5. Mobile Nav Drawer ─────────────────────────────────────────────────
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ── 6. Project Domain Filter ─────────────────────────────────────────────
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const countEl = document.getElementById("projectCount");

  const updateProjectCount = (visible) => {
    if (!countEl) return;
    countEl.textContent = isRTL
      ? `عرض ${visible} من ${projectCards.length} مشروع`
      : `Showing ${visible} of ${projectCards.length} projects`;
  };

  if (filterBtns.length && projectCards.length) {
    updateProjectCount(projectCards.length);
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        let visible = 0;
        projectCards.forEach((card) => {
          const domains = (card.getAttribute("data-domain") || "").split(/\s+/);
          const show = filter === "all" || domains.includes(filter);
          card.hidden = !show;
          if (show) {
            card.classList.add("is-visible");
            visible++;
          }
        });
        updateProjectCount(visible);
      });
    });
  }

  // ── 7. Light-Dismiss Fallback for Safari (<dialog closedby="any">) ───────
  const installLightDismissFallback = (dialog) => {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  };

  // ── 8. Project Architecture Modal ────────────────────────────────────────
  const projectDialog = document.getElementById("projectDialog");
  installLightDismissFallback(projectDialog);
  const projectsMap = data.projects || {};

  if (projectDialog) {
    document.querySelectorAll("[data-project-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-project-open");
        const p = projectsMap[id];
        if (!p) return;

        projectDialog.querySelector("#dlgStatus").textContent = p.status || "";
        projectDialog.querySelector("#dlgStatus").className = `status-badge ${p.statusClass || "prototype"}`;
        projectDialog.querySelector("#dlgTitle").textContent = p.title || "";
        projectDialog.querySelector("#dlgSummary").textContent = p.summary || "";
        projectDialog.querySelector("#dlgProblem").textContent = p.problem || "";

        const ul = projectDialog.querySelector("#dlgPoints");
        ul.replaceChildren();
        (p.points || []).forEach((pt) => {
          const li = document.createElement("li");
          li.textContent = pt;
          ul.appendChild(li);
        });

        const stack = projectDialog.querySelector("#dlgStack");
        stack.replaceChildren();
        (p.stack || []).forEach((s) => {
          const span = document.createElement("span");
          span.className = "tech-tag";
          span.textContent = s;
          stack.appendChild(span);
        });

        projectDialog.querySelector("#dlgNote").textContent = p.note || "";

        const extLink = projectDialog.querySelector("#dlgPrimaryLink");
        if (p.linkUrl) {
          extLink.hidden = false;
          extLink.href = p.linkUrl;
          extLink.textContent = p.linkLabel || (isRTL ? "عرض المشروع" : "View Project");
          if (/^https?:/.test(p.linkUrl)) {
            extLink.target = "_blank";
            extLink.rel = "noopener noreferrer";
          } else {
            extLink.removeAttribute("target");
            extLink.removeAttribute("rel");
          }
        } else {
          extLink.hidden = true;
        }

        projectDialog.showModal();
      });
    });

    projectDialog.querySelector("#dlgPrimaryLink")?.addEventListener("click", (e) => {
      const href = e.currentTarget.getAttribute("href") || "";
      if (href.startsWith("#")) projectDialog.close();
    });
  }

  // ── 9. Gallery Lightbox Dialog ───────────────────────────────────────────
  const lightboxDialog = document.getElementById("lightboxDialog");
  installLightDismissFallback(lightboxDialog);
  const galleryItems = Array.isArray(data.gallery) ? data.gallery : [];
  let lbIndex = 0;

  const renderLightbox = () => {
    if (!lightboxDialog || !galleryItems.length) return;
    const item = galleryItems[lbIndex];
    const img = lightboxDialog.querySelector("#lbImg");
    const cap = lightboxDialog.querySelector("#lbCap");
    img.src = item.src;
    img.alt = item.cap;
    cap.textContent = `${lbIndex + 1} / ${galleryItems.length} — ${item.cap}`;
  };

  if (lightboxDialog && galleryItems.length) {
    document.querySelectorAll("[data-gallery-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lbIndex = parseInt(btn.getAttribute("data-gallery-index") || "0", 10) || 0;
        renderLightbox();
        lightboxDialog.showModal();
      });
    });
    lightboxDialog.querySelector("#lbPrev")?.addEventListener("click", () => {
      lbIndex = (lbIndex - 1 + galleryItems.length) % galleryItems.length;
      renderLightbox();
    });
    lightboxDialog.querySelector("#lbNext")?.addEventListener("click", () => {
      lbIndex = (lbIndex + 1) % galleryItems.length;
      renderLightbox();
    });
    lightboxDialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        lbIndex = (lbIndex + (isRTL ? -1 : 1) + galleryItems.length) % galleryItems.length;
        renderLightbox();
      } else if (event.key === "ArrowLeft") {
        lbIndex = (lbIndex + (isRTL ? 1 : -1) + galleryItems.length) % galleryItems.length;
        renderLightbox();
      }
    });
  }

  // ── 10. Copy Email Button ────────────────────────────────────────────────
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyStatus = document.getElementById("copyStatus");
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "";
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = isRTL ? `تم نسخ البريد الإلكتروني: ${email}` : `Copied to clipboard: ${email}`;
      } catch {
        copyStatus.textContent = email;
      }
      setTimeout(() => { copyStatus.textContent = ""; }, 3500);
    });
  }

  // ── 11. Scroll Reveal & Stat Counters (Progressive Enhancement) ──────────
  if ("IntersectionObserver" in window && !reducedQuery.matches) {
    const revealEls = document.querySelectorAll(".reveal");
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach((el) => {
      el.classList.add("is-armed");
      revealIO.observe(el);
    });

    const statEls = document.querySelectorAll("[data-count-to]");
    const statIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        statIO.unobserve(el);
        if (isMotionPaused()) return;
        const to = parseInt(el.getAttribute("data-count-to") || "0", 10);
        const suffix = el.getAttribute("data-suffix") || "";
        const start = performance.now();
        const dur = 1100;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(to * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    statEls.forEach((el) => statIO.observe(el));
  }
})();
