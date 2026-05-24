(() => {
  "use strict";

  // =====================================================
  // SCARCITY CONFIG — UPDATE THESE 2 VALUES AS YOU GO
  // =====================================================
  const SEATS_LEFT = 14;          // ← Update after each registration
  const TOTAL_SEATS = 14;         // Total capacity (don't change unless workshop size changes)
  const DEADLINE = "2026-06-25";  // ← Registration close date (YYYY-MM-DD)
  // =====================================================

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ----------------------------------------------------
     0. Scarcity & urgency — populate band + form banner
     ---------------------------------------------------- */
  (() => {
    const formatHebrewDate = (iso) => {
      const months = [
        "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
        "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
      ];
      const d = new Date(iso);
      return `${d.getDate()} ב${months[d.getMonth()]}`;
    };

    const deadlineText = formatHebrewDate(DEADLINE);
    const past = new Date() > new Date(DEADLINE + "T23:59:59");
    const soldOut = SEATS_LEFT <= 0 || past;

    const urgency = document.getElementById("urgencyText");
    const banner = document.getElementById("formBannerText");
    const applyTitle = document.getElementById("applyTitle");
    const applySub = document.getElementById("applySub");
    const applyEyebrow = document.getElementById("applyEyebrow");
    const submitBtn = document.querySelector("#applyForm button[type='submit']");

    if (soldOut) {
      document.body.classList.add("is-soldout");

      if (urgency) {
        urgency.innerHTML = `<strong>הקורס התמלא</strong> · רשימת המתנה לקורס הבא`;
      }
      if (banner) {
        banner.innerHTML = `<strong>כל המקומות לקורס הקרוב תפוסים.</strong> השאירו פרטים ונעדכן אתכם ראשונים על פתיחת ההרשמה לקורס הבא.`;
      }
      if (applyEyebrow) applyEyebrow.textContent = "רשימת המתנה";
      if (applyTitle) applyTitle.textContent = "קורס הבא";
      if (applySub) applySub.textContent = "הקורס הקרוב התמלא. הירשמו לרשימת המתנה ונחזור אליכם ראשונים כשתיפתח הבאה.";
      if (submitBtn) submitBtn.textContent = "הצטרפות לרשימת המתנה";
      return;
    }

    // Open registration
    if (urgency) {
      urgency.innerHTML = `<strong>${SEATS_LEFT} מקומות נותרו</strong> · ההרשמה נסגרת ב-${deadlineText}`;
    }
    if (banner) {
      if (SEATS_LEFT <= 5) {
        banner.innerHTML = `<strong>${SEATS_LEFT} מקומות אחרונים.</strong> הגישו לפני שייסגר.`;
      } else {
        banner.innerHTML = `<strong>${SEATS_LEFT} מתוך ${TOTAL_SEATS}</strong> מקומות פתוחים · ההרשמה נסגרת ב-${deadlineText}`;
      }
    }
  })();

  /* ----------------------------------------------------
     1. Hero title — fire word reveal once fonts are ready
     ---------------------------------------------------- */
  const heroTitle = document.querySelector(".hero__title[data-split]");
  if (heroTitle) {
    const trigger = () => requestAnimationFrame(() => heroTitle.classList.add("is-in"));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(trigger);
    } else {
      window.addEventListener("load", trigger);
    }
  }

  /* ----------------------------------------------------
     2. Reveal-on-scroll
     ---------------------------------------------------- */
  const revealTargets = document.querySelectorAll(".reveal-up, .stagger");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-in"));
  }

  /* ----------------------------------------------------
     3. Parallax — sets composable `translate` so it
        layers with the CSS `scale` Ken-Burns animation
     ---------------------------------------------------- */
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  if (parallaxEls.length && !reduced) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const center = rect.top + rect.height / 2 - vh / 2;
        const offset = center * speed * -1;
        el.style.setProperty("translate", `0 ${offset.toFixed(1)}px`);
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  /* ----------------------------------------------------
     4. Count-up on numeric data-count
     ---------------------------------------------------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduced && "IntersectionObserver" in window) {
    const formatNum = (n) => Math.round(n).toLocaleString("he-IL");
    const animate = (el) => {
      const target = parseInt(el.dataset.count, 10);
      if (Number.isNaN(target)) return;
      const duration = 1800;
      const start = performance.now();
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const val = target * ease(t);
        el.textContent = formatNum(val);
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = formatNum(target);
      };
      requestAnimationFrame(tick);
    };
    const co = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            co.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => { el.textContent = "0"; co.observe(el); });
  }

  /* ----------------------------------------------------
     5. Custom cursor — lerp follower with hover state
     ---------------------------------------------------- */
  const cursor = document.getElementById("cursor");
  const cursorDot = document.getElementById("cursorDot");

  if (cursor && cursorDot && hasFinePointer && !reduced) {
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx, cy = my;
    let dx = mx, dy = my;

    document.body.classList.add("cursor-ready");

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    });

    const tick = () => {
      cx += (mx - cx) * 0.16;
      cy += (my - cy) * 0.16;
      dx += (mx - dx) * 0.55;
      dy += (my - dy) * 0.55;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      cursorDot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();

    const hoverables = document.querySelectorAll(
      "a, button, [data-magnetic], .session, .t-card, .benefits__list li, input, textarea, label"
    );
    hoverables.forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });

    // Invert cursor over dark sections
    const darkSections = document.querySelectorAll(".apply, .marquee");
    if ("IntersectionObserver" in window) {
      const darkObs = new IntersectionObserver(
        (entries) => {
          let onDark = false;
          entries.forEach((e) => {
            if (e.isIntersecting) onDark = true;
          });
          // simpler: query all dark sections and check their bounding rect against mouse
        },
        { threshold: 0 }
      );
      darkSections.forEach((s) => darkObs.observe(s));

      // Better: check on mousemove which section the cursor is over
      window.addEventListener("mousemove", (e) => {
        let onDark = false;
        darkSections.forEach((s) => {
          const r = s.getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
            onDark = true;
          }
        });
        document.body.classList.toggle("cursor-on-dark", onDark);
      });
    }
  }

  /* ----------------------------------------------------
     6. Hero image 3D tilt (light, mouse-driven)
     ---------------------------------------------------- */
  const tiltEls = document.querySelectorAll("[data-tilt]");
  if (tiltEls.length && hasFinePointer && !reduced) {
    tiltEls.forEach((el) => {
      const max = 3.5;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
      });
      el.addEventListener("mouseleave", () => {
        el.style.setProperty("--rx", `0deg`);
        el.style.setProperty("--ry", `0deg`);
      });
    });
  }

  /* ----------------------------------------------------
     7. Magnetic hover on primary CTA
     ---------------------------------------------------- */
  const magnets = document.querySelectorAll("[data-magnetic]");
  if (magnets.length && !reduced && hasFinePointer) {
    magnets.forEach((el) => {
      const strength = 0.22;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* ----------------------------------------------------
     8. Hero — clip-path full-bleed reveal on page load
     ---------------------------------------------------- */
  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    const revealHero = () => setTimeout(() => heroSection.classList.add("loaded"), 260);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", revealHero);
    } else {
      revealHero();
    }
  }

  /* ----------------------------------------------------
     9. Topbar — add .is-scrolled class after a few px
     ---------------------------------------------------- */
  const topbar = document.getElementById("topbar");
  if (topbar) {
    const onScroll = () => {
      topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ----------------------------------------------------
     9. Application form — placeholder submission
     ---------------------------------------------------- */
  const form = document.getElementById("applyForm");
  const thanks = document.getElementById("thanks");

  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');

    const applySection = document.getElementById("apply");

    const showThanks = () => {
      form.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      form.style.opacity = "0";
      form.style.transform = "translateY(-8px)";
      setTimeout(() => {
        form.setAttribute("hidden", "");
        if (applySection) applySection.classList.add("is-thanks");
        if (thanks) {
          thanks.removeAttribute("hidden");
          thanks.style.opacity = "0";
          thanks.style.transform = "translateY(8px)";
          requestAnimationFrame(() => {
            thanks.style.transition = "opacity 0.6s ease, transform 0.6s ease";
            thanks.style.opacity = "1";
            thanks.style.transform = "translateY(0)";
          });
        }
      }, 500);
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const data = Object.fromEntries(new FormData(form).entries());
      const required = ["name", "phone", "email", "where", "background"];
      const missing = required.filter((k) => !String(data[k] || "").trim());

      if (missing.length) {
        missing.forEach((k) => {
          const el = form.querySelector(`[name="${k}"]`);
          if (el) {
            const field = el.closest(".field");
            field.classList.add("field--error");
            el.addEventListener(
              "input",
              () => field.classList.remove("field--error"),
              { once: true }
            );
          }
        });
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalLabel = submitBtn.textContent;
        submitBtn.textContent = "שולח…";
      }

      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showThanks();
      } catch (err) {
        console.error("[סדנת מאמנים] שליחה נכשלה:", err);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.originalLabel || "שליחה";
        }
        alert("שליחה נכשלה. נסו שוב או דברו איתי בוואטסאפ.");
      }
    });
  }
})();
