
/* =========================================================
   DOOMSDAY — THE MULTIVERSE ARCHIVE
   Interactive Engine 4.0
   Cast Database + Navigation + Cinematic Effects
========================================================= */

(() => {
  "use strict";

  // -------------------------------------------------------
  // 1. ELEMENTS AND SETTINGS
  // -------------------------------------------------------

  const body = document.body;
  const loader = document.getElementById("loader");
  const hero = document.getElementById("hero");
  const enterButton = document.getElementById("enterButton");
  const archiveContent = document.getElementById("archiveContent");
  const archive = document.getElementById("archive");
  const transitionScreen = document.getElementById("transitionScreen");
  const doomMask = document.getElementById("doomMask");
  const maskFallback = document.getElementById("maskFallback");
  const soundButton = document.getElementById("soundButton");
  const particlesCanvas = document.getElementById("particles");

  const sectionIds = [
    "doom",
    "avengers",
    "fantastic",
    "multiverse",
    "cast"
  ];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isTouchDevice = window.matchMedia(
    "(pointer: coarse)"
  ).matches;

  let currentScreen = "landing";
  let transitionBusy = false;
  let backButton = null;

  // -------------------------------------------------------
  // 2. LOADING SCREEN
  // -------------------------------------------------------

  function hideLoader() {
    if (loader) {
      loader.classList.add("loader-hidden");
      loader.style.display = "none";
    }

    body.classList.add("site-ready");
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader, { once: true });
    window.setTimeout(hideLoader, 2500);
  }

  // -------------------------------------------------------
  // 3. IMAGE FALLBACK
  // -------------------------------------------------------

  function showMaskFallback() {
    if (doomMask) {
      doomMask.style.display = "none";
    }

    if (maskFallback) {
      maskFallback.style.display = "grid";
    }
  }

  if (doomMask) {
    doomMask.addEventListener("error", showMaskFallback);

    doomMask.addEventListener("load", () => {
      doomMask.style.display = "";

      if (maskFallback) {
        maskFallback.style.display = "none";
      }
    });

    if (doomMask.complete && doomMask.naturalWidth === 0) {
      showMaskFallback();
    }
  }

  // -------------------------------------------------------
  // 4. TRANSITIONS
  // -------------------------------------------------------

  function playTransition(callback) {
    if (transitionBusy) return;

    transitionBusy = true;

    if (transitionScreen) {
      transitionScreen.classList.add("active");
    }

    const delay = reducedMotion ? 0 : 450;

    window.setTimeout(() => {
      try {
        callback();
      } catch (error) {
        console.error("DOOMSDAY navigation error:", error);
      }

      if (transitionScreen) {
        transitionScreen.classList.remove("active");
      }

      transitionBusy = false;
    }, delay);
  }

  // -------------------------------------------------------
  // 5. BACK BUTTON
  // -------------------------------------------------------

  function createBackButton() {
    if (!archiveContent || backButton) return;

    backButton = document.createElement("button");

    backButton.type = "button";
    backButton.className = "screen-back-button";
    backButton.textContent = "← BACK TO ARCHIVE";
    backButton.setAttribute("aria-label", "Back to archive");

    backButton.style.position = "fixed";
    backButton.style.top = "90px";
    backButton.style.left = "30px";
    backButton.style.zIndex = "1000";
    backButton.style.display = "none";

    backButton.addEventListener("click", showArchive);

    archiveContent.appendChild(backButton);
  }

  function hideBackButton() {
    if (backButton) {
      backButton.style.display = "none";
    }
  }

  function showBackButton() {
    createBackButton();

    if (backButton) {
      backButton.style.display = "block";
    }
  }

  // -------------------------------------------------------
  // 6. HIDE ARCHIVE SECTIONS
  // -------------------------------------------------------

  function hideAllSections() {
    if (archive) {
      archive.style.display = "none";
    }

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);

      if (section) {
        section.style.display = "none";
      }
    });
  }

  // -------------------------------------------------------
  // 7. LANDING SCREEN
  // -------------------------------------------------------

  function showLanding() {
    playTransition(() => {
      body.classList.remove("doom-unlocked");
      body.classList.add("doom-locked");

      if (hero) {
        hero.style.display = "";
      }

      if (archiveContent) {
        archiveContent.style.display = "none";
        archiveContent.classList.remove("show-archive");

        sectionIds.forEach((id) => {
          archiveContent.classList.remove(`show-${id}`);
        });
      }

      hideAllSections();
      hideBackButton();

      currentScreen = "landing";
    });
  }

  // -------------------------------------------------------
  // 8. ARCHIVE MENU
  // -------------------------------------------------------

  function showArchive() {
    if (!archiveContent || !archive) {
      console.error(
        "DOOMSDAY: Could not find #archiveContent or #archive."
      );
      return;
    }

    playTransition(() => {
      body.classList.remove("doom-locked");
      body.classList.add("doom-unlocked");

      if (hero) {
        hero.style.display = "none";
      }

      archiveContent.style.display = "block";

      hideAllSections();

      archive.style.display = "block";

      archiveContent.classList.remove(
        ...sectionIds.map((id) => `show-${id}`)
      );

      archiveContent.classList.add("show-archive");

      hideBackButton();

      currentScreen = "archive";

      console.log("DOOMSDAY: Archive opened.");
    });
  }

  // -------------------------------------------------------
  // 9. DETAIL SCREENS
  // -------------------------------------------------------

  function showDetail(targetId) {
    if (!sectionIds.includes(targetId)) {
      console.warn("DOOMSDAY: Invalid section:", targetId);
      return;
    }

    const targetSection = document.getElementById(targetId);

    if (!targetSection || !archiveContent) {
      console.error("DOOMSDAY: Section not found:", targetId);
      return;
    }

    playTransition(() => {
      body.classList.remove("doom-locked");
      body.classList.add("doom-unlocked");

      if (hero) {
        hero.style.display = "none";
      }

      archiveContent.style.display = "block";

      hideAllSections();

      targetSection.style.display = "block";

      archiveContent.classList.remove(
        "show-archive",
        ...sectionIds.map((id) => `show-${id}`)
      );

      archiveContent.classList.add(`show-${targetId}`);

      showBackButton();

      currentScreen = targetId;

      console.log("DOOMSDAY: Opened section:", targetId);
    });
  }

  // -------------------------------------------------------
  // 10. ENTRY BUTTON
  // -------------------------------------------------------

  if (enterButton) {
    enterButton.addEventListener("click", (event) => {
      event.preventDefault();
      showArchive();
    });
  } else {
    console.error(
      "DOOMSDAY ERROR: Button #enterButton was not found."
    );
  }

  // -------------------------------------------------------
  // 11. ARCHIVE CARD CLICKS
  // -------------------------------------------------------

  document.querySelectorAll(".archive-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      const href = card.getAttribute("href");

      if (!href || !href.startsWith("#")) return;

      const targetId = href.substring(1);

      if (!sectionIds.includes(targetId)) return;

      event.preventDefault();
      showDetail(targetId);
    });
  });

  // -------------------------------------------------------
  // 12. TOPBAR BRAND
  // -------------------------------------------------------

  const brandLink = document.querySelector(".brand");

  if (brandLink) {
    brandLink.addEventListener("click", (event) => {
      if (currentScreen === "landing") return;

      event.preventDefault();
      showArchive();
    });
  }

  // -------------------------------------------------------
  // 13. KEYBOARD CONTROLS
  // -------------------------------------------------------

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (
        currentScreen !== "landing" &&
        currentScreen !== "archive"
      ) {
        showArchive();
      }
    }

    if (
      event.key === "Home" &&
      currentScreen !== "landing"
    ) {
      event.preventDefault();
      showLanding();
    }
  });

  // -------------------------------------------------------
  // 14. CURSOR GLOW
  // -------------------------------------------------------

  const cursorGlow = document.querySelector(".cursor-glow");

  if (cursorGlow && !isTouchDevice && !reducedMotion) {
    window.addEventListener("pointermove", (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    });
  } else if (cursorGlow) {
    cursorGlow.style.display = "none";
  }

  // -------------------------------------------------------
  // 15. 3D HERO MASK
  // -------------------------------------------------------

  if (hero && doomMask && !isTouchDevice && !reducedMotion) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 12;
      const rotateX = (0.5 - y) * 10;

      doomMask.style.transform =
        `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    hero.addEventListener("pointerleave", () => {
      doomMask.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  // -------------------------------------------------------
  // 16. 3D ARCHIVE CARDS
  // -------------------------------------------------------

  if (!isTouchDevice && !reducedMotion) {
    document.querySelectorAll(".archive-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 8;
        const rotateX = (0.5 - y) * 8;

        card.style.transform =
          `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // -------------------------------------------------------
  // 17. PARTICLE BACKGROUND
  // -------------------------------------------------------

  if (particlesCanvas && !reducedMotion) {
    const context = particlesCanvas.getContext("2d");

    if (context) {
      let particles = [];
      let animationFrame = null;
      let canvasWidth = 0;
      let canvasHeight = 0;

      function resizeCanvas() {
        const ratio = Math.min(
          window.devicePixelRatio || 1,
          1.5
        );

        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;

        particlesCanvas.width = canvasWidth * ratio;
        particlesCanvas.height = canvasHeight * ratio;

        particlesCanvas.style.width = `${canvasWidth}px`;
        particlesCanvas.style.height = `${canvasHeight}px`;

        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        particles = Array.from({ length: 45 }, () => ({
          x: Math.random() * canvasWidth,
          y: Math.random() * canvasHeight,
          radius: Math.random() * 1.5 + 0.4,
          speed: Math.random() * 0.25 + 0.08,
          opacity: Math.random() * 0.5 + 0.15
        }));
      }

      function drawParticles() {
        context.clearRect(0, 0, canvasWidth, canvasHeight);

        particles.forEach((particle) => {
          particle.y -= particle.speed;

          if (particle.y < -5) {
            particle.y = canvasHeight + 5;
            particle.x = Math.random() * canvasWidth;
          }

          context.beginPath();

          context.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
          );

          context.fillStyle =
            `rgba(205, 220, 218, ${particle.opacity})`;

          context.fill();
        });

        animationFrame = requestAnimationFrame(drawParticles);
      }

      function stopParticles() {
        if (animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
      }

      function startParticles() {
        if (animationFrame === null) {
          animationFrame = requestAnimationFrame(drawParticles);
        }
      }

      resizeCanvas();
      startParticles();

      window.addEventListener("resize", resizeCanvas);

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopParticles();
        } else {
          startParticles();
        }
      });
    }
  }

  // -------------------------------------------------------
  // 18. CAST DATABASE — DESIGN
  // -------------------------------------------------------

  function addCastStyles() {
    if (document.getElementById("doom-cast-styles")) return;

    const style = document.createElement("style");
    style.id = "doom-cast-styles";

    style.textContent = `
      #castExplorer {
        width: 100%;
        margin: 35px 0;
        color: #e8eee9;
      }

      #castExplorer * {
        box-sizing: border-box;
      }

      .cast-explorer-heading {
        margin-bottom: 25px;
      }

      .cast-explorer-heading h3 {
        font-size: clamp(24px, 4vw, 38px);
        letter-spacing: 2px;
        margin: 0 0 8px;
      }

      .cast-explorer-heading p {
        color: #9daaa1;
        line-height: 1.7;
        margin: 0;
      }

      .cast-controls {
        display: grid;
        grid-template-columns: minmax(180px, 1.6fr) minmax(160px, 1fr);
        gap: 12px;
        margin: 25px 0 18px;
      }

      .cast-search,
      .cast-filter {
        width: 100%;
        min-width: 0;
        padding: 15px 16px;
        color: #e8eee9;
        background: #0c1510;
        border: 1px solid #34483a;
        border-radius: 5px;
        font: inherit;
        outline: none;
      }

      .cast-search:focus,
      .cast-filter:focus {
        border-color: #a8c5ae;
        box-shadow: 0 0 0 2px rgba(168,197,174,.12);
      }

      .cast-search::placeholder {
        color: #829087;
      }

      .cast-results-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        color: #a6b5aa;
        font-size: 13px;
        letter-spacing: 1px;
        margin: 18px 0;
      }

      .cast-card-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }

      .cast-character-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-width: 0;
        min-height: 150px;
        padding: 20px;
        text-align: left;
        color: #e8eee9;
        background: linear-gradient(145deg, #142019, #09100c);
        border: 1px solid #293d30;
        border-radius: 6px;
        cursor: pointer;
        transition: border-color .2s, transform .2s, background .2s;
      }

      .cast-character-card:hover {
        border-color: #91ad99;
        background: linear-gradient(145deg, #1a2a20, #0b140e);
        transform: translateY(-3px);
      }

      .cast-card-group {
        color: #9bb6a1;
        font-size: 10px;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        margin-bottom: 12px;
      }

      .cast-card-character {
        font-size: 18px;
        font-weight: 700;
        line-height: 1.3;
        margin-bottom: 7px;
      }

      .cast-card-actor {
        color: #aab5ad;
        font-size: 13px;
        line-height: 1.5;
      }

      .cast-card-open {
        color: #b5d0bb;
        font-size: 11px;
        letter-spacing: 1px;
        margin-top: auto;
        padding-top: 18px;
      }

      .cast-empty {
        grid-column: 1 / -1;
        padding: 35px 20px;
        text-align: center;
        color: #aab5ad;
        border: 1px dashed #3b5041;
        border-radius: 6px;
      }

      .cast-profile {
        padding: clamp(18px, 4vw, 32px);
        background: linear-gradient(145deg, #111d15, #080e0a);
        border: 1px solid #3a5140;
        border-radius: 7px;
      }

      .cast-profile-back {
        padding: 10px 14px;
        margin-bottom: 25px;
        color: #c6d8ca;
        background: transparent;
        border: 1px solid #526957;
        border-radius: 4px;
        cursor: pointer;
        font: inherit;
        font-size: 12px;
        letter-spacing: 1px;
      }

      .cast-profile-back:hover {
        background: #1c3022;
      }

      .cast-profile-kicker {
        color: #a5c3ab;
        font-size: 11px;
        letter-spacing: 2px;
        text-transform: uppercase;
      }

      .cast-profile h3 {
        font-size: clamp(25px, 5vw, 42px);
        line-height: 1.15;
        margin: 10px 0;
      }

      .cast-profile-actor {
        color: #b7c5bb;
        font-size: 16px;
        margin-bottom: 20px;
      }

      .cast-profile-section {
        padding: 18px 0;
        border-top: 1px solid #2d4032;
      }

      .cast-profile-section h4 {
        color: #a5c3ab;
        font-size: 12px;
        letter-spacing: 1.5px;
        margin: 0 0 10px;
        text-transform: uppercase;
      }

      .cast-profile-section p {
        color: #c2ccc5;
        line-height: 1.75;
        margin: 0;
        white-space: pre-line;
      }

      .cast-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .cast-tag {
        padding: 7px 10px;
        color: #d0e0d4;
        background: #1b3021;
        border: 1px solid #38533f;
        border-radius: 3px;
        font-size: 12px;
      }

      .cast-status {
        display: inline-block;
        padding: 8px 11px;
        color: #d3e1d6;
        background: #203528;
        border: 1px solid #48634e;
        border-radius: 3px;
        font-size: 12px;
      }

      @media (max-width: 760px) {
        .cast-card-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 520px) {
        .cast-controls {
          grid-template-columns: 1fr;
        }

        .cast-card-grid {
          grid-template-columns: 1fr;
        }

        .cast-character-card {
          min-height: 125px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // -------------------------------------------------------
  // 19. CAST DATABASE — HELPERS
  // -------------------------------------------------------

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined && text !== null) {
      element.textContent = String(text);
    }

    return element;
  }

  function getCastList() {
    const possibleLists = [
      window.DOOMSDAY_CAST,
      window.doomsdayCast,
      window.castData,
      window.MARVEL_CAST
    ];

    return possibleLists.find(Array.isArray) || [];
  }

  function getCastName(record) {
    return record.character || record.actor || "Unknown character";
  }

  function getCastGroup(record) {
    return record.group || record.category || "Other";
  }

  function getCastArray(value) {
    if (Array.isArray(value)) {
      return value.map((item) => String(item));
    }

    if (typeof value === "string" && value.trim()) {
      return [value.trim()];
    }

    return [];
  }

  function addProfileText(parent, heading, content) {
    if (!content) return;

    const section = makeElement("div", "cast-profile-section");
    section.appendChild(makeElement("h4", "", heading));
    section.appendChild(makeElement("p", "", content));
    parent.appendChild(section);
  }

  function addProfileTags(parent, heading, values) {
    const items = getCastArray(values);

    if (!items.length) return;

    const section = makeElement("div", "cast-profile-section");
    section.appendChild(makeElement("h4", "", heading));

    const tags = makeElement("div", "cast-tags");

    items.forEach((item) => {
      tags.appendChild(makeElement("span", "cast-tag", item));
    });

    section.appendChild(tags);
    parent.appendChild(section);
  }

  // -------------------------------------------------------
  // 20. CAST DATABASE — BUILD INTERFACE
  // -------------------------------------------------------

  function initializeCastExplorer() {
    const castSection = document.getElementById("cast");

    if (!castSection) {
      console.warn("DOOMSDAY: Cast section was not found.");
      return;
    }

    const content = castSection.querySelector(".detail-content");

    if (!content) {
      console.warn("DOOMSDAY: Cast content container was not found.");
      return;
    }

    const castList = getCastList();

    if (!castList.length) {
      console.error(
        "DOOMSDAY: No cast records found. Check cast-data.js."
      );
      return;
    }

    addCastStyles();

    // Hide the old static list, keeping the introductory panel.
    content.querySelectorAll("h3, details").forEach((element) => {
      element.style.display = "none";
    });

    const explorer = makeElement("div");
    explorer.id = "castExplorer";

    const heading = makeElement("div", "cast-explorer-heading");
    heading.appendChild(
      makeElement("h3", "", "EXPLORE THE DATABASE")
    );
    heading.appendChild(
      makeElement(
        "p",
        "",
        "Search the announced cast and explore their characters, backgrounds and comic-book histories."
      )
    );

    const controls = makeElement("div", "cast-controls");

    const search = document.createElement("input");
    search.type = "search";
    search.className = "cast-search";
    search.placeholder = "Search actor or character...";
    search.setAttribute("aria-label", "Search actors and characters");

    const filter = document.createElement("select");
    filter.className = "cast-filter";
    filter.setAttribute("aria-label", "Filter cast by group");

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "ALL GROUPS";
    filter.appendChild(allOption);

    const groups = [
      ...new Set(castList.map(getCastGroup))
    ].sort((a, b) => a.localeCompare(b));

    groups.forEach((group) => {
      const option = document.createElement("option");
      option.value = group;
      option.textContent = group.toUpperCase();
      filter.appendChild(option);
    });

    controls.append(search, filter);

    const resultsLine = makeElement("div", "cast-results-line");
    const resultCount = makeElement("span", "", "");
    const resultLabel = makeElement("span", "", "CLASSIFIED RECORDS");
    resultsLine.append(resultCount, resultLabel);

    const results = makeElement("div", "cast-card-grid");
    results.id = "castResults";

    const profile = makeElement("div", "cast-profile");
    profile.id = "castProfile";
    profile.hidden = true;

    explorer.append(
      heading,
      controls,
      resultsLine,
      results,
      profile
    );

    const introPanel = content.querySelector(".doom-panel");

    if (introPanel) {
      introPanel.insertAdjacentElement("afterend", explorer);
    } else {
      content.prepend(explorer);
    }

    // -----------------------------------------------------
    // 21. CAST DATABASE — PROFILE VIEW
    // -----------------------------------------------------

    function openProfile(record) {
      results.hidden = true;
      resultsLine.hidden = true;
      controls.hidden = true;
      heading.hidden = true;
      profile.hidden = false;

      profile.replaceChildren();

      const back = makeElement(
        "button",
        "cast-profile-back",
        "← BACK TO RESULTS"
      );

      back.type = "button";

      back.addEventListener("click", () => {
        profile.hidden = true;
        results.hidden = false;
        resultsLine.hidden = false;
        controls.hidden = false;
        heading.hidden = false;
      });

      const group = makeElement(
        "div",
        "cast-profile-kicker",
        getCastGroup(record)
      );

      const character = makeElement(
        "h3",
        "",
        getCastName(record)
      );

      const actor = makeElement(
        "div",
        "cast-profile-actor",
        record.actor || "Actor information unavailable"
      );

      profile.append(back, group, character, actor);

      addProfileText(
        profile,
        "Actor background",
        record.actorBio
      );

      addProfileText(
        profile,
        "Character background and origin",
        record.characterBio
      );

      addProfileTags(
        profile,
        "Powers and abilities",
        record.abilities
      );

      addProfileTags(
        profile,
        "Affiliations",
        record.affiliation
      );

      addProfileText(
        profile,
        "Comic-book history",
        record.comicsHistory
      );

      if (record.filmStatus) {
        const statusSection = makeElement(
          "div",
          "cast-profile-section"
        );

        statusSection.appendChild(
          makeElement("h4", "", "FILM STATUS")
        );

        statusSection.appendChild(
          makeElement("span", "cast-status", record.filmStatus)
        );

        profile.appendChild(statusSection);
      }

      if (
        !record.actorBio &&
        !record.characterBio &&
        !record.abilities &&
        !record.affiliation &&
        !record.comicsHistory
      ) {
        addProfileText(
          profile,
          "DATABASE NOTE",
          "Detailed information has not yet been added to this record."
        );
      }

      profile.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start"
      });
    }

    // -----------------------------------------------------
    // 22. CAST DATABASE — RENDER RESULTS
    // -----------------------------------------------------

    function renderCast() {
      const query = search.value.trim().toLowerCase();
      const selectedGroup = filter.value;

      const filtered = castList.filter((record) => {
        const searchableText = [
          record.actor,
          record.character,
          record.group,
          record.category
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesGroup =
          selectedGroup === "all" ||
          getCastGroup(record) === selectedGroup;

        return matchesSearch && matchesGroup;
      });

      resultCount.textContent =
        `${filtered.length} / ${castList.length} RECORDS`;

      results.replaceChildren();

      if (!filtered.length) {
        results.appendChild(
          makeElement(
            "div",
            "cast-empty",
            "NO MATCHING RECORDS FOUND. TRY ANOTHER SEARCH."
          )
        );

        return;
      }

      filtered.forEach((record) => {
        const card = makeElement(
          "button",
          "cast-character-card"
        );

        card.type = "button";
        card.dataset.castId = String(record.id ?? getCastName(record));

        card.appendChild(
          makeElement(
            "span",
            "cast-card-group",
            getCastGroup(record)
          )
        );

        card.appendChild(
          makeElement(
            "span",
            "cast-card-character",
            getCastName(record)
          )
        );

        card.appendChild(
          makeElement(
            "span",
            "cast-card-actor",
            record.actor || "Actor information unavailable"
          )
        );

        card.appendChild(
          makeElement(
            "span",
            "cast-card-open",
            "OPEN CLASSIFIED PROFILE →"
          )
        );

        card.addEventListener("click", () => {
          openProfile(record);
        });

        results.appendChild(card);
      });
    }

    search.addEventListener("input", renderCast);
    filter.addEventListener("change", renderCast);

    renderCast();

    console.log(
      `DOOMSDAY: Cast explorer loaded ${castList.length} records.`
    );
  }

  // -------------------------------------------------------
  // 23. CHECKLIST AND PROGRESS
  // -------------------------------------------------------

  const CHECKLIST_KEY = "doomsday_archive_checklist_v1";

  function loadChecklist() {
    try {
      return JSON.parse(
        localStorage.getItem(CHECKLIST_KEY) || "{}"
      );
    } catch (error) {
      console.warn("DOOMSDAY: Checklist loading failed.", error);
      return {};
    }
  }

  let checklistState = loadChecklist();

  function updateChecklistProgress() {
    const checkboxes = [
      ...document.querySelectorAll("[data-doom-check]")
    ];

    const total = checkboxes.length;

    const completed = checkboxes.filter((checkbox) => {
      return Boolean(
        checklistState[checkbox.dataset.doomCheck]
      );
    }).length;

    const percentage = total
      ? Math.round((completed / total) * 100)
      : 0;

    document.querySelectorAll("[data-doom-progress]").forEach((element) => {
      element.textContent = `${percentage}%`;
    });

    document.querySelectorAll("[data-doom-progress-bar]").forEach((bar) => {
      bar.style.width = `${percentage}%`;
      bar.setAttribute("aria-valuenow", String(percentage));
    });

    document.querySelectorAll("[data-doom-task]").forEach((element) => {
      element.textContent = `${completed} / ${total}`;
    });
  }

  document.querySelectorAll("[data-doom-check]").forEach((checkbox) => {
    const taskId = checkbox.dataset.doomCheck;

    if (!taskId) return;

    checkbox.checked = Boolean(checklistState[taskId]);

    checkbox.addEventListener("change", () => {
      checklistState[taskId] = checkbox.checked;

      try {
        localStorage.setItem(
          CHECKLIST_KEY,
          JSON.stringify(checklistState)
        );
      } catch (error) {
        console.warn("DOOMSDAY: Checklist saving failed.", error);
      }

      updateChecklistProgress();
    });
  });

  updateChecklistProgress();

  // -------------------------------------------------------
  // 24. SOUND BUTTON
  // -------------------------------------------------------

  if (soundButton) {
    let soundEnabled = false;

    soundButton.setAttribute("aria-pressed", "false");

    soundButton.addEventListener("click", () => {
      soundEnabled = !soundEnabled;

      soundButton.setAttribute(
        "aria-pressed",
        String(soundEnabled)
      );

      soundButton.classList.toggle(
        "is-active",
        soundEnabled
      );

      soundButton.textContent =
        soundEnabled ? "SOUND: ON" : "SOUND: OFF";

      soundButton.setAttribute(
        "aria-label",
        soundEnabled ? "Sound enabled" : "Sound disabled"
      );
    });
  }

  // -------------------------------------------------------
  // 25. INITIALIZE CAST DATABASE
  // -------------------------------------------------------

  initializeCastExplorer();

  // -------------------------------------------------------
  // 26. INITIAL SCREEN
  // -------------------------------------------------------

  createBackButton();

  hideAllSections();

  if (archiveContent) {
    archiveContent.style.display = "none";
    archiveContent.classList.remove(
      "show-archive",
      ...sectionIds.map((id) => `show-${id}`)
    );
  }

  if (hero) {
    hero.style.display = "";
  }

  hideBackButton();

  body.classList.add("doom-locked");
  body.classList.remove("doom-unlocked");

  currentScreen = "landing";

  document.documentElement.classList.add("doom-engine-ready");

  console.log(
    "DOOMSDAY — Interactive Engine 4.0 initialized."
  );

})();
