/* StageFinder — logique du catalogue.
   Les fiches sont stockées dans le localStorage du navigateur. */

(() => {
  "use strict";

  const STORAGE_KEY = "stagefinder.cards.v1";
  /* Remise à zéro unique des fiches d'exemple pour la version noir et blanc. */
  const STATUS_DEFAULT_KEY = "stagefinder.statusDefault.v2";
  const SENDER_KEY = "stagefinder.sender.v1";
  const MAIL_OPTIONS_KEY = "stagefinder.mail.v1";
  const JOOBLE_KEY = "stagefinder.jooble.v1";
  const JOOBLE_COUNTRY_URL = "https://fr.jooble.org/api";
  const SECTORS = Array.isArray(window.STAGE_SECTORS) ? window.STAGE_SECTORS : [];
  const SEED = Array.isArray(window.STAGE_SEED) ? window.STAGE_SEED : [];

  const STATUSES = [
    { id: "todo", label: "Pas envoyé", short: "Pas envoyé" },
    { id: "sent", label: "Envoyé, pas relancé", short: "Envoyé" },
    { id: "followup", label: "Relancé", short: "Relancé" },
    { id: "waiting", label: "En attente de réponse", short: "En attente" },
    { id: "positive", label: "Réponse positive", short: "Positive" },
    { id: "negative", label: "Réponse négative", short: "Négative" }
  ];

  const SECTOR_LINES = {
    "Tech & Numérique": "J'aime construire des interfaces simples, accessibles et vraiment utiles.",
    "Marketing & Communication": "J'aime raconter les projets et mesurer ce qui fonctionne auprès du public.",
    "Design & Créatif": "J'aime concevoir des expériences claires, agréables et centrées sur les usages.",
    "Data & IA": "J'aime faire parler les données pour éclairer les décisions.",
    "Finance & Droit": "J'aime analyser, structurer et sécuriser les dossiers.",
    "Commerce & Vente": "J'aime aller à la rencontre des clients et défendre un projet.",
    "Environnement & RSE": "Je veux mettre mes compétences au service d'impacts concrets.",
    "Culture & Événementiel": "J'aime créer des moments qui rassemblent.",
    "Santé & Social": "Je veux être utile aux personnes et aux équipes de terrain.",
    "Industrie & Ingénierie": "J'aime comprendre comment les choses fonctionnent et les améliorer.",
    "Autre": "Votre activité correspond à ce que je recherche pour progresser."
  };

  const ICONS = {
    pin: '<path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    phone: '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    euro: '<path d="M16.5 6.8A6 6 0 0 0 7 10.5v3A6 6 0 0 0 16.5 17.2"/><path d="M4.5 11.5h7M4.5 14.5h7"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v5M14 11v5"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    alert: '<path d="M12 3 2.5 20h19Z"/><path d="M12 9v5"/><path d="M12 17.5h.01"/>'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const escapeAttr = escapeHtml;

  const els = {
    addBtn: $("#addBtn"),
    statusFilter: $("#statusFilter"),
    tabCatalogue: $("#tabCatalogue"),
    tabSearch: $("#tabSearch"),
    catalogueView: $("#catalogueView"),
    searchView: $("#searchView"),
    jobSearchForm: $("#jobSearchForm"),
    joobleKey: $("#joobleKey"),
    toggleKey: $("#toggleKey"),
    jobKeywords: $("#jobKeywords"),
    jobLocation: $("#jobLocation"),
    jobSearchBtn: $("#jobSearchBtn"),
    jobSearchBtnLabel: $("#jobSearchBtnLabel"),
    proxyUrl: $("#proxyUrl"),
    proxyDetails: $("#proxyDetails"),
    jobStatus: $("#jobStatus"),
    jobResults: $("#jobResults"),
    jobMore: $("#jobMore"),
    jobMoreBtn: $("#jobMoreBtn"),
    searchSteps: $("#searchSteps"),
    mailModal: $("#mailModal"),
    mailDialog: $("#mailDialog"),
    mailTitle: $("#mailTitle"),
    mailRecipient: $("#mailRecipient"),
    mailSenderBlock: $("#mailSender"),
    mailSubject: $("#mailSubject"),
    mailBody: $("#mailBody"),
    mailOpen: $("#mailOpen"),
    mailCopyBtn: $("#mailCopyBtn"),
    mailVariantButtons: $$(".mail-variant"),
    mailStart: $("#fMailStart"),
    mailEnd: $("#fMailEnd"),
    mailDropzone: $("#mailDropzone"),
    mailFileInput: $("#mailFileInput"),
    mailFileList: $("#mailFileList"),
    mailDraftBar: $("#mailDraftBar"),
    mailRegenerateBtn: $("#mailRegenerateBtn"),
    fSenderName: $("#fSenderName"),
    fSenderCourse: $("#fSenderCourse"),
    fSenderPhone: $("#fSenderPhone"),
    fSenderEmail: $("#fSenderEmail"),
    exportBtn: $("#exportBtn"),
    importBtn: $("#importBtn"),
    importInput: $("#importInput"),
    searchInput: $("#searchInput"),
    clearSearch: $("#clearSearch"),
    sectorFilter: $("#sectorFilter"),
    cityFilter: $("#cityFilter"),
    sortSelect: $("#sortSelect"),
    resetFilters: $("#resetFilters"),
    resultsCount: $("#resultsCount"),
    stageGrid: $("#stageGrid"),
    emptyState: $("#emptyState"),
    emptyTitle: $("#emptyTitle"),
    emptyText: $("#emptyText"),
    emptyAction: $("#emptyAction"),
    emptyActionLabel: $("#emptyActionLabel"),
    statStages: $("#statStages"),
    statStagesLabel: $("#statStagesLabel"),
    statSectors: $("#statSectors"),
    statSectorsLabel: $("#statSectorsLabel"),
    statCities: $("#statCities"),
    statCitiesLabel: $("#statCitiesLabel"),
    statSent: $("#statSent"),
    statSentLabel: $("#statSentLabel"),
    statFollowup: $("#statFollowup"),
    statFollowupLabel: $("#statFollowupLabel"),
    statWaiting: $("#statWaiting"),
    statWaitingLabel: $("#statWaitingLabel"),
    citySuggestions: $("#citySuggestions"),
    stageModal: $("#stageModal"),
    stageDialog: $("#stageDialog"),
    modalTitle: $("#modalTitle"),
    modalKicker: $("#modalKicker"),
    modalBody: $("#modalBody"),
    stageForm: $("#stageForm"),
    submitBtn: $("#submitBtn"),
    fTitle: $("#fTitle"),
    fCompany: $("#fCompany"),
    fSector: $("#fSector"),
    fCity: $("#fCity"),
    fAddress: $("#fAddress"),
    fPhone: $("#fPhone"),
    fEmail: $("#fEmail"),
    fWebsite: $("#fWebsite"),
    fJobUrl: $("#fJobUrl"),
    fDuration: $("#fDuration"),
    fCompensation: $("#fCompensation"),
    fStartDate: $("#fStartDate"),
    fDeadline: $("#fDeadline"),
    fDescription: $("#fDescription"),
    confirmModal: $("#confirmModal"),
    confirmDialog: $("#confirmDialog"),
    confirmTitle: $("#confirmTitle"),
    confirmText: $("#confirmText"),
    confirmOk: $("#confirmOk"),
    toasts: $("#toasts")
  };

  const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  const mailDateFormatter = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  let cards = [];
  let filters = { search: "", sector: "all", city: "all", status: "all", sort: "recent" };
  let editingId = null;
  let modalReturnFocus = null;
  let confirmResolver = null;
  let confirmReturnFocus = null;
  let sender = { name: "", course: "", phone: "", email: "" };
  let mailDates = { startDate: "", endDate: "" };
  let mailFiles = [];
  let mailDraftEdited = false;
  let mailCardId = null;
  let mailVariant = "initial";
  let mailReturnFocus = null;
  let jobs = [];
  let jobsTotal = 0;
  let jobsPage = 1;
  let jobsQuery = "";
  let jobsExhausted = false;
  let jobLoading = false;

  init();

  function init() {
    document.documentElement.removeAttribute("data-theme");
    loadSender();
    loadMailOptions();
    cards = loadCards();
    buildSectorFormOptions();
    buildStatusOptions();
    bindEvents();
    renderAll();
    loadJoobleSettings();
    setView(window.location.hash === "#recherche" ? "search" : "catalogue");
  }

  /* ---------- Données ---------- */

  function loadCards() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return applySeedStatusDefault(parsed.map(sanitizeCard).filter(Boolean));
        }
      }
    } catch (error) {
      console.warn("Catalogue local illisible, chargement des exemples.", error);
    }
    try {
      window.localStorage.setItem(STATUS_DEFAULT_KEY, "done");
    } catch (error) {
      /* Stockage bloqué : le statut par défaut reste appliqué aux exemples. */
    }
    return SEED.map((card) => ({ ...card }));
  }

  function applySeedStatusDefault(list) {
    try {
      if (window.localStorage.getItem(STATUS_DEFAULT_KEY)) return list;
      const next = list.map((card) =>
        card.id.startsWith("seed-") && card.status !== "todo"
          ? { ...card, status: "todo" }
          : card
      );
      window.localStorage.setItem(STATUS_DEFAULT_KEY, "done");
      if (next.some((card, index) => card !== list[index])) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    } catch (error) {
      return list;
    }
  }

  function saveCards() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
      return true;
    } catch (error) {
      console.error("Enregistrement impossible.", error);
      toast("Enregistrement impossible : le stockage du navigateur est plein ou bloqué.", "error");
      return false;
    }
  }

  function sanitizeCard(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const title = clean(raw.title, 120);
    const company = clean(raw.company, 120);
    if (!title || !company) return null;
    return {
      id: clean(raw.id, 80) || uid(),
      title,
      company,
      sector: clean(raw.sector, 80) || "Autre",
      city: clean(raw.city, 80),
      address: clean(raw.address, 200),
      phone: clean(raw.phone, 40),
      email: clean(raw.email, 120),
      website: normalizeUrl(raw.website),
      jobUrl: normalizeUrl(raw.jobUrl),
      duration: clean(raw.duration, 40),
      compensation: clean(raw.compensation, 60),
      startDate: clean(raw.startDate, 20),
      deadline: clean(raw.deadline, 20),
      description: clean(raw.description, 1200),
      status: STATUSES.some((item) => item.id === raw.status) ? raw.status : "todo",
      createdAt: clean(raw.createdAt, 40) || new Date().toISOString(),
      updatedAt: clean(raw.updatedAt, 40)
    };
  }

  function clean(value, maxLength = 300) {
    if (value === null || value === undefined) return "";
    return String(value).trim().slice(0, maxLength);
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  /* ---------- Affichage ---------- */

  function renderAll() {
    refreshStats();
    refreshSectorFilter();
    refreshCityFilter();
    refreshCitySuggestions();
    renderGrid();
  }

  function renderGrid() {
    const visible = getVisibleCards();
    els.stageGrid.innerHTML = visible.map(cardMarkup).join("");
    updateResults(visible);
    updateEmptyState(visible);
    els.resetFilters.hidden = !isFiltering();
    els.clearSearch.hidden = filters.search.length === 0;
  }

  function refreshStats() {
    const sectors = new Set(cards.map((card) => card.sector).filter(Boolean));
    const cities = new Set(cards.map((card) => card.city).filter(Boolean));
    const sent = cards.filter((card) => card.status === "sent").length;
    const followup = cards.filter((card) => card.status === "followup").length;
    const waiting = cards.filter((card) => card.status === "waiting").length;
    els.statStages.textContent = String(cards.length);
    els.statSectors.textContent = String(sectors.size);
    els.statCities.textContent = String(cities.size);
    els.statSent.textContent = String(sent);
    els.statFollowup.textContent = String(followup);
    els.statWaiting.textContent = String(waiting);
    els.statStagesLabel.textContent = plural(cards.length, "stage");
    els.statSectorsLabel.textContent = plural(sectors.size, "secteur");
    els.statCitiesLabel.textContent = plural(cities.size, "ville");
    els.statSentLabel.textContent = plural(sent, "envoyé");
    els.statFollowupLabel.textContent = plural(followup, "relancé");
    els.statWaitingLabel.textContent = "en attente";
  }

  function refreshSectorFilter() {
    const present = unique(cards.map((card) => card.sector).filter(Boolean)).sort((a, b) => {
      const diff = sectorRank(a) - sectorRank(b);
      return diff !== 0 ? diff : a.localeCompare(b, "fr");
    });
    els.sectorFilter.replaceChildren(new Option("Tous les secteurs", "all"));
    present.forEach((name) => els.sectorFilter.append(new Option(name, name)));
    if (filters.sector !== "all" && !present.includes(filters.sector)) {
      filters.sector = "all";
    }
    els.sectorFilter.value = filters.sector;
  }

  function refreshCityFilter() {
    const present = unique(cards.map((card) => card.city).filter(Boolean))
      .sort((a, b) => a.localeCompare(b, "fr"));
    els.cityFilter.replaceChildren(new Option("Toutes les villes", "all"));
    present.forEach((city) => els.cityFilter.append(new Option(city, city)));
    if (filters.city !== "all" && !present.includes(filters.city)) {
      filters.city = "all";
    }
    els.cityFilter.value = filters.city;
  }

  function refreshCitySuggestions() {
    const cities = unique(cards.map((card) => card.city).filter(Boolean))
      .sort((a, b) => a.localeCompare(b, "fr"));
    els.citySuggestions.replaceChildren();
    cities.forEach((city) => {
      const option = document.createElement("option");
      option.value = city;
      els.citySuggestions.append(option);
    });
  }

  function getVisibleCards() {
    const tokens = normalizeText(filters.search).split(/\s+/).filter(Boolean);
    const visible = cards.filter((card) => {
      if (filters.sector !== "all" && card.sector !== filters.sector) return false;
      if (filters.city !== "all" && card.city !== filters.city) return false;
      if (filters.status !== "all" && (card.status || "todo") !== filters.status) return false;
      if (!tokens.length) return true;
      const haystack = normalizeText([
        card.title,
        card.company,
        card.sector,
        card.city,
        card.address,
        card.description,
        card.email,
        card.phone
      ].join(" "));
      return tokens.every((token) => haystack.includes(token));
    });

    return visible.sort((a, b) => {
      switch (filters.sort) {
        case "title":
          return a.title.localeCompare(b.title, "fr");
        case "company":
          return a.company.localeCompare(b.company, "fr");
        case "city":
          return a.city.localeCompare(b.city, "fr");
        case "deadline": {
          const dateA = parseDate(a.deadline)?.getTime() ?? Number.POSITIVE_INFINITY;
          const dateB = parseDate(b.deadline)?.getTime() ?? Number.POSITIVE_INFINITY;
          return dateA - dateB || a.title.localeCompare(b.title, "fr");
        }
        default: {
          const createdA = Date.parse(a.createdAt) || 0;
          const createdB = Date.parse(b.createdAt) || 0;
          return createdB - createdA;
        }
      }
    });
  }

  function cardMarkup(card) {
    const sector = getSector(card.sector);
    const sectorColor = sector.color;
    const sectorSoft = hexToRgba(sectorColor, 0.11);
    const initial = (card.company || card.title || "?").trim().charAt(0).toUpperCase();
    const meta = [];

    if (card.address || card.city) {
      meta.push({ icon: "pin", text: card.address || card.city });
    }
    if (card.duration) {
      meta.push({ icon: "clock", text: card.duration });
    }
    if (card.compensation) {
      meta.push({ icon: "euro", text: card.compensation });
    }
    if (card.startDate) {
      meta.push({ icon: "calendar", text: `Début : ${formatDate(card.startDate)}` });
    }

    const contacts = [];
    const tel = card.phone ? telHref(card.phone) : "";
    if (tel) {
      contacts.push(`
        <a class="contact-row" href="tel:${escapeAttr(tel)}" title="Appeler ${escapeAttr(card.company)}">
          ${icon("phone")}
          <span>${escapeHtml(card.phone)}</span>
        </a>`);
    }
    if (card.email) {
      contacts.push(`
        <a class="contact-row" href="mailto:${escapeAttr(card.email)}" title="Envoyer un e-mail à ${escapeAttr(card.company)}">
          ${icon("mail")}
          <span>${escapeHtml(card.email)}</span>
        </a>`);
    }
    if (card.website) {
      contacts.push(`
        <a class="contact-row" href="${escapeAttr(card.website)}" target="_blank" rel="noopener noreferrer" title="Ouvrir le site web">
          ${icon("globe")}
          <span>${escapeHtml(websiteLabel(card.website))}</span>
          ${icon("external", "contact-external")}
        </a>`);
    }
    if (card.jobUrl) {
      contacts.push(`
        <a class="contact-row" href="${escapeAttr(card.jobUrl)}" target="_blank" rel="noopener noreferrer" title="Ouvrir l'offre d'origine">
          ${icon("external")}
          <span>Offre : ${escapeHtml(websiteLabel(card.jobUrl))}</span>
          ${icon("external", "contact-external")}
        </a>`);
    }

    const deadline = deadlineMarkup(card);
    const added = formatDate(card.createdAt);
    const status = STATUSES.find((item) => item.id === (card.status || "todo")) || STATUSES[0];
    const role = `${card.title}${card.city ? ` · ${card.city}` : ""}`;

    return `
      <article class="stage-card" data-id="${escapeAttr(card.id)}" style="--sector:${sectorColor};--sector-soft:${sectorSoft}">
        <div class="status-section">
          <span class="status-label" id="status-${escapeAttr(card.id)}">Où en est ma candidature ?</span>
          <div class="status-group" role="group" aria-labelledby="status-${escapeAttr(card.id)}">
            ${STATUSES.map((item) => `
              <button class="status-chip${item.id === status.id ? " is-active" : ""}" type="button" data-action="status" data-status="${item.id}" aria-pressed="${item.id === status.id}" title="${escapeAttr(item.label)}">${escapeHtml(item.short)}</button>`).join("")}
          </div>
        </div>

        <div class="card-head">
          <span class="avatar" aria-hidden="true">${escapeHtml(initial)}</span>
          <div class="card-heading">
            <h3 class="card-company-name">${escapeHtml(card.company)}</h3>
            <p class="card-role">${escapeHtml(role)}</p>
          </div>
        </div>

        <div class="card-badges">
          <span class="sector-badge"><span class="badge-dot" aria-hidden="true"></span>${escapeHtml(card.sector || "Autre")}</span>
          ${deadline}
        </div>

        ${card.description ? `<p class="card-desc">${escapeHtml(card.description)}</p>` : ""}

        ${meta.length ? `<ul class="card-meta">${meta.map((item) => `
          <li>${icon(item.icon)}<span>${escapeHtml(item.text)}</span></li>`).join("")}
        </ul>` : ""}

        ${contacts.length ? `<div class="contact-list">${contacts.join("")}</div>` : `<p class="contact-empty">Aucun contact renseigné</p>`}

        <button class="mail-cta" type="button" data-action="mail" aria-label="Voir la proposition de mail pour ${escapeAttr(card.company)}">
          ${icon("mail")}
          <span>Proposition de mail</span>
          <svg class="mail-cta-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>
        </button>

        <div class="card-foot">
          <span class="card-date">${added ? `Ajouté le ${escapeHtml(added)}` : ""}</span>
          <div class="card-tools">
            <button class="icon-btn" type="button" data-action="edit" aria-label="Modifier ${escapeAttr(card.company)}" title="Modifier">
              ${icon("edit")}
            </button>
            <button class="icon-btn icon-btn-danger" type="button" data-action="delete" aria-label="Supprimer ${escapeAttr(card.company)}" title="Supprimer">
              ${icon("trash")}
            </button>
          </div>
        </div>
      </article>`;
  }

  function deadlineMarkup(card) {
    if (!card.deadline) return "";
    const parsed = parseDate(card.deadline);
    if (!parsed) return "";
    const closed = isPastDeadline(card.deadline);
    return `<span class="deadline${closed ? " is-closed" : ""}">${icon("calendar")}${closed ? "Clôturé le" : "Avant le"} ${escapeHtml(formatDate(card.deadline))}</span>`;
  }

  function updateResults(visible) {
    if (!cards.length) {
      els.resultsCount.textContent = "Aucun stage dans le catalogue pour le moment.";
      return;
    }
    if (visible.length === cards.length) {
      els.resultsCount.innerHTML = `<strong>${cards.length}</strong> ${plural(cards.length, "stage")} dans le catalogue`;
      return;
    }
    els.resultsCount.innerHTML = `<strong>${visible.length}</strong> ${plural(visible.length, "résultat")} sur ${cards.length}`;
  }

  function updateEmptyState(visible) {
    const hasCards = cards.length > 0;
    els.emptyState.hidden = visible.length > 0;
    if (visible.length > 0) return;
    els.emptyTitle.textContent = hasCards ? "Aucun résultat" : "Votre catalogue est vide";
    els.emptyText.textContent = hasCards
      ? "Aucune fiche ne correspond à vos filtres. Essayez un autre mot-clé ou réinitialisez la recherche."
      : "Ajoutez votre première opportunité pour garder ses coordonnées, sa date limite et son site web sous la main.";
    els.emptyActionLabel.textContent = hasCards ? "Réinitialiser les filtres" : "Ajouter un stage";
    els.emptyAction.dataset.mode = hasCards ? "reset" : "add";
  }

  function isFiltering() {
    return filters.search.trim() !== ""
      || filters.sector !== "all"
      || filters.city !== "all"
      || filters.status !== "all"
      || filters.sort !== "recent";
  }

  /* ---------- Formulaire ---------- */

  function buildSectorFormOptions() {
    els.fSector.replaceChildren(new Option("Choisir un secteur…", ""));
    SECTORS.forEach((sector) => els.fSector.append(new Option(sector.name, sector.name)));
  }

  function buildStatusOptions() {
    els.statusFilter.replaceChildren(new Option("Tous les suivis", "all"));
    STATUSES.forEach((item) => els.statusFilter.append(new Option(item.label, item.id)));
    els.statusFilter.value = filters.status;
  }

  function openStageModal(id = null, prefill = null) {
    const card = id ? cards.find((item) => item.id === id) : null;
    editingId = card ? card.id : null;
    clearFormErrors();
    els.stageForm.reset();
    els.fSector.value = "";

    if (card) {
      els.modalKicker.textContent = "Modifier la fiche";
      els.modalTitle.textContent = "Modifier le stage";
      els.submitBtn.textContent = "Enregistrer les modifications";
      fillForm(card);
      ensureSectorOption(card.sector || "Autre");
    } else {
      els.modalKicker.textContent = prefill ? "Offre Jooble" : "Nouvelle opportunité";
      els.modalTitle.textContent = "Ajouter un stage";
      els.submitBtn.textContent = "Ajouter au catalogue";
      if (prefill) applyPrefill(prefill);
    }

    modalReturnFocus = document.activeElement;
    openModal(els.stageModal);
    els.modalBody.scrollTop = 0;
    window.setTimeout(() => els.fTitle.focus({ preventScroll: true }), 40);
  }

  function applyPrefill(prefill) {
    els.fCompany.value = prefill.company || "";
    els.fTitle.value = prefill.title || "";
    els.fCity.value = prefill.city || "";
    els.fDescription.value = prefill.description || "";
    els.fCompensation.value = prefill.compensation || "";
    els.fJobUrl.value = prefill.jobUrl || "";
    setSectorValue(prefill.sector || "");
  }

  function fillForm(card) {
    els.fTitle.value = card.title || "";
    els.fCompany.value = card.company || "";
    els.fCity.value = card.city || "";
    els.fAddress.value = card.address || "";
    els.fPhone.value = card.phone || "";
    els.fEmail.value = card.email || "";
    els.fWebsite.value = card.website || "";
    els.fJobUrl.value = card.jobUrl || "";
    els.fDuration.value = card.duration || "";
    els.fCompensation.value = card.compensation || "";
    els.fStartDate.value = card.startDate || "";
    els.fDeadline.value = card.deadline || "";
    els.fDescription.value = card.description || "";
    setSectorValue(card.sector || "");
  }

  function setSectorValue(name) {
    if (!name) {
      els.fSector.value = "";
      return;
    }
    ensureSectorOption(name);
    els.fSector.value = name;
  }

  function ensureSectorOption(name) {
    if (!name) return;
    const exists = Array.from(els.fSector.options).some((option) => option.value === name);
    if (!exists) els.fSector.append(new Option(name, name));
  }

  function closeStageModal() {
    if (els.stageModal.hidden) return;
    els.stageModal.hidden = true;
    updateBodyLock();
    editingId = null;
    const target = modalReturnFocus;
    modalReturnFocus = null;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    } else if (els.addBtn && els.addBtn.isConnected) {
      els.addBtn.focus({ preventScroll: true });
    }
  }

  function readForm() {
    return {
      title: clean(els.fTitle.value, 120),
      company: clean(els.fCompany.value, 120),
      sector: clean(els.fSector.value, 80),
      city: clean(els.fCity.value, 80),
      address: clean(els.fAddress.value, 200),
      phone: clean(els.fPhone.value, 40),
      email: clean(els.fEmail.value, 120).toLowerCase(),
      website: clean(els.fWebsite.value, 200),
      jobUrl: clean(els.fJobUrl.value, 500),
      duration: clean(els.fDuration.value, 40),
      compensation: clean(els.fCompensation.value, 60),
      startDate: clean(els.fStartDate.value, 20),
      deadline: clean(els.fDeadline.value, 20),
      description: clean(els.fDescription.value, 1200)
    };
  }

  function validateForm(values) {
    const errors = {};
    if (!values.title) errors.fTitle = "Donnez un intitulé à ce stage.";
    if (!values.company) errors.fCompany = "Indiquez l'entreprise ou l'organisation.";
    if (!values.city) errors.fCity = "Indiquez la ville du stage.";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.fEmail = "L'adresse e-mail semble invalide.";
    }
    if (values.website && !normalizeUrl(values.website)) {
      errors.fWebsite = "Entrez une adresse web valide, par exemple www.entreprise.fr.";
    }
    if (values.jobUrl && !normalizeUrl(values.jobUrl)) {
      errors.fJobUrl = "Entrez une adresse web valide pour l'offre.";
    }
    return errors;
  }

  function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    if (!input) return;
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    const error = $(".field-error", field);
    if (error) error.textContent = message;
    input.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(field) {
    field.classList.remove("has-error");
    const error = $(".field-error", field);
    if (error) error.textContent = "";
    const input = field.querySelector("input, select, textarea");
    if (input) input.removeAttribute("aria-invalid");
  }

  function clearFormErrors() {
    $$(".field.has-error", els.stageForm).forEach(clearFieldError);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const values = readForm();
    const errors = validateForm(values);
    clearFormErrors();

    const errorFields = Object.keys(errors);
    if (errorFields.length) {
      errorFields.forEach((fieldId) => showFieldError(fieldId, errors[fieldId]));
      const firstField = document.getElementById(errorFields[0]);
      if (firstField) firstField.focus({ preventScroll: false });
      return;
    }

    const now = new Date().toISOString();
    const payload = {
      title: values.title,
      company: values.company,
      sector: values.sector || "Autre",
      city: values.city,
      address: values.address,
      phone: values.phone,
      email: values.email,
      website: normalizeUrl(values.website),
      jobUrl: normalizeUrl(values.jobUrl),
      duration: values.duration,
      compensation: values.compensation,
      startDate: values.startDate,
      deadline: values.deadline,
      description: values.description,
      status: editingId
        ? (cards.find((card) => card.id === editingId)?.status || "todo")
        : "todo"
    };

    if (editingId) {
      const index = cards.findIndex((card) => card.id === editingId);
      if (index !== -1) {
        cards[index] = { ...cards[index], ...payload, updatedAt: now };
        toast("Fiche mise à jour.");
      }
    } else {
      cards.unshift({
        id: uid(),
        ...payload,
        createdAt: now,
        updatedAt: ""
      });
      toast("Stage ajouté au catalogue.");
    }

    saveCards();
    renderAll();
    renderJobs();
    closeStageModal();
  }

  /* ---------- Suivi de la candidature ---------- */

  function setStatus(id, status) {
    const card = cards.find((item) => item.id === id);
    if (!card || !STATUSES.some((item) => item.id === status)) return;
    if ((card.status || "todo") === status) return;

    card.status = status;
    card.updatedAt = new Date().toISOString();
    saveCards();
    refreshStats();
    renderGrid();

    const article = Array.from(els.stageGrid.children).find((element) => element.dataset.id === id);
    const button = article ? article.querySelector(`[data-action="status"][data-status="${status}"]`) : null;
    if (button) button.focus({ preventScroll: true });
  }

  /* ---------- Proposition de mail ---------- */

  function loadSender() {
    try {
      const raw = window.localStorage.getItem(SENDER_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      sender = {
        name: clean(parsed.name, 80),
        course: clean(parsed.course, 100),
        phone: clean(parsed.phone, 40),
        email: clean(parsed.email, 120)
      };
    } catch (error) {
      console.warn("Coordonnées d'expéditeur illisibles.", error);
    }
  }

  function saveSender() {
    try {
      window.localStorage.setItem(SENDER_KEY, JSON.stringify(sender));
    } catch (error) {
      console.warn("Coordonnées non enregistrées.", error);
    }
  }

  function loadMailOptions() {
    try {
      const raw = window.localStorage.getItem(MAIL_OPTIONS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
      mailDates = {
        startDate: isDate(parsed.startDate) ? parsed.startDate : "",
        endDate: isDate(parsed.endDate) ? parsed.endDate : ""
      };
    } catch (error) {
      console.warn("Dates de stage illisibles.", error);
    }
  }

  function saveMailDates() {
    try {
      window.localStorage.setItem(MAIL_OPTIONS_KEY, JSON.stringify(mailDates));
    } catch (error) {
      console.warn("Dates de stage non enregistrées.", error);
    }
  }

  function handleMailDatesInput() {
    mailDates = {
      startDate: els.mailStart.value,
      endDate: els.mailEnd.value
    };
    saveMailDates();
    markMailDatesError();
    regenerateMail();
  }

  function mailDatesAreInvalid() {
    return Boolean(mailDates.startDate && mailDates.endDate && mailDates.endDate < mailDates.startDate);
  }

  function markMailDatesError() {
    els.mailEnd.min = mailDates.startDate || "";
    const field = els.mailEnd.closest(".field");
    if (field) field.classList.toggle("has-error", mailDatesAreInvalid());
  }

  function openMailModal(id) {
    const card = cards.find((item) => item.id === id);
    if (!card) return;

    mailCardId = card.id;
    mailReturnFocus = document.activeElement;
    mailVariant = (card.status || "todo") === "followup" ? "relance" : "initial";

    els.mailTitle.textContent = `Mail pour ${card.company}`;
    els.mailRecipient.textContent = card.email || "Aucun e-mail sur cette fiche. Ajoutez-en un pour ouvrir votre messagerie.";
    els.fSenderName.value = sender.name;
    els.fSenderCourse.value = sender.course;
    els.fSenderPhone.value = sender.phone;
    els.fSenderEmail.value = sender.email;
    els.mailSenderBlock.open = !sender.name;
    els.mailStart.value = mailDates.startDate;
    els.mailEnd.value = mailDates.endDate;
    markMailDatesError();
    renderMailFiles();
    mailDraftEdited = false;

    syncVariantButtons();
    regenerateMail();
    openModal(els.mailModal);
    window.setTimeout(() => {
      const target = sender.name ? els.mailBody : els.fSenderName;
      target.focus({ preventScroll: true });
    }, 40);
  }

  function closeMailModal() {
    if (els.mailModal.hidden) return;
    els.mailModal.hidden = true;
    updateBodyLock();
    mailCardId = null;
    const target = mailReturnFocus;
    mailReturnFocus = null;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    } else if (els.addBtn) {
      els.addBtn.focus({ preventScroll: true });
    }
  }

  function syncVariantButtons() {
    els.mailVariantButtons.forEach((button) => {
      const active = button.dataset.variant === mailVariant;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function setMailVariant(variant) {
    if (variant !== "initial" && variant !== "relance") return;
    if (variant === mailVariant) return;
    mailVariant = variant;
    syncVariantButtons();
    regenerateMail(true);
  }

  function regenerateMail(force = false) {
    const card = cards.find((item) => item.id === mailCardId);
    if (!card) return;
    if (mailDraftEdited && !force) {
      syncMailDraftBar();
      syncMailLink();
      return;
    }
    const draft = buildMail(card, mailVariant);
    els.mailSubject.value = draft.subject;
    els.mailBody.value = draft.body;
    mailDraftEdited = false;
    syncMailDraftBar();
    syncMailLink();
  }

  function handleMailDraftInput() {
    mailDraftEdited = true;
    syncMailDraftBar();
    syncMailLink();
  }

  function syncMailDraftBar() {
    els.mailDraftBar.hidden = !mailDraftEdited;
  }

  function handleSenderInput() {
    sender = {
      name: clean(els.fSenderName.value, 80),
      course: clean(els.fSenderCourse.value, 100),
      phone: clean(els.fSenderPhone.value, 40),
      email: clean(els.fSenderEmail.value, 120)
    };
    saveSender();
    regenerateMail();
  }

  function syncMailLink() {
    const card = cards.find((item) => item.id === mailCardId);
    const to = card && card.email ? card.email : "";
    els.mailOpen.href = `mailto:${to}?subject=${encodeURIComponent(els.mailSubject.value)}&body=${encodeURIComponent(els.mailBody.value)}`;
  }

  function buildMail(card, variant) {
    const name = sender.name || "[Votre prénom et nom]";
    const course = sender.course ? ` et je prépare ${sender.course}` : "";
    const where = card.city ? ` à ${card.city}` : "";
    const contact = [sender.phone, sender.email].filter(Boolean).join(" · ");
    const signature = [name, sender.course, contact].filter(Boolean).join("\n");
    const intro = `Je m'appelle ${name}${course}.`;
    const attachments = mailAttachmentsSentence();

    if (variant === "relance") {
      const ask = attachments
        ? `Je comprends que vous recevez de nombreuses demandes. ${attachments} Si vous avez besoin d'informations complémentaires, je me tiens à votre disposition.`
        : "Je comprends que vous recevez de nombreuses demandes. Si vous avez besoin d'informations complémentaires ou de mon CV, je me tiens à votre disposition.";
      const paragraphs = [
        `Je me permets de revenir vers vous au sujet de ma candidature au stage « ${card.title} » chez ${card.company}${where}. Je reste très intéressé·e par cette opportunité.`,
        mailDatesLine("Je reste disponible pour"),
        ask,
        "Je vous remercie par avance pour votre retour et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées."
      ].filter(Boolean);
      return {
        subject: `Relance — Candidature au stage « ${card.title} »`,
        body: ["Bonjour,", "", paragraphs.join("\n\n"), "", signature].join("\n")
      };
    }

    const details = stageDetails(card);
    const sectorLine = SECTOR_LINES[card.sector] || SECTOR_LINES.Autre;
    const closingAsk = attachments || "Je peux vous transmettre mon CV et mes réalisations dès que vous le souhaitez.";
    const paragraphs = [
      `${intro} Je vous adresse ma candidature au stage « ${card.title} » chez ${card.company}${where}.`,
      mailDatesLine("Je cherche"),
      details,
      `${sectorLine} C'est ce qui m'attire chez ${card.company}, et je serais ravi·e de mettre mes compétences à votre service.`,
      `Je serais heureux·se d'en parler avec vous lors d'un entretien, sur place ou en visio, à votre convenance. ${closingAsk}`,
      "Je vous remercie pour l'attention portée à ma demande et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées."
    ].filter(Boolean);

    return {
      subject: `Candidature — Stage « ${card.title} »${sender.name ? ` — ${sender.name}` : ""}`,
      body: ["Bonjour,", "", paragraphs.join("\n\n"), "", signature].join("\n")
    };
  }

  function stageDetails(card) {
    if (!card.duration && !card.startDate) return "";
    const duration = card.duration ? `Le stage dure ${card.duration}` : "";
    const start = parseDate(card.startDate) ? `${duration ? "il commence" : "Le stage commence"} le ${formatDate(card.startDate)}` : "";
    if (duration && start) return `${duration} et ${start}.`;
    return `${duration || start}.`;
  }

  function mailDatesLine(lead) {
    if (mailDatesAreInvalid()) return "";
    const start = formatMailDate(mailDates.startDate);
    const end = formatMailDate(mailDates.endDate);
    if (start && end) return `${lead} un stage du ${start} au ${end}.`;
    if (start) return `${lead} un stage à partir du ${start}.`;
    if (end) return `${lead} un stage jusqu'au ${end}.`;
    return "";
  }

  function mailAttachmentsSentence() {
    if (!mailFiles.length) return "";
    const labels = [];
    mailFiles.forEach((file) => {
      const name = normalizeText(file.name);
      let label = `le fichier « ${file.name} »`;
      if (/(^|[^a-z0-9])cv([^a-z0-9]|$)|curriculum/.test(name)) label = "mon CV";
      else if (/portfolio|book/.test(name)) label = "mon portfolio";
      else if (/lettre|motivation/.test(name)) label = "ma lettre de motivation";
      if (!labels.includes(label)) labels.push(label);
    });
    if (!labels.length) return "";
    const list = labels.length === 1
      ? labels[0]
      : `${labels.slice(0, -1).join(", ")} et ${labels[labels.length - 1]}`;
    return `Vous trouverez en pièces jointes ${list}.`;
  }

  function addMailFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    const known = new Set(mailFiles.map((file) => `${file.name}|${file.size}`));
    incoming.forEach((file) => {
      const key = `${file.name}|${file.size}`;
      if (known.has(key)) return;
      known.add(key);
      mailFiles.push(file);
    });
    renderMailFiles();
    regenerateMail();
  }

  function removeMailFile(index) {
    if (!mailFiles[index]) return;
    mailFiles.splice(index, 1);
    renderMailFiles();
    regenerateMail();
    els.mailDropzone.focus({ preventScroll: true });
  }

  function renderMailFiles() {
    els.mailFileList.replaceChildren();
    els.mailFileList.hidden = mailFiles.length === 0;
    mailFiles.forEach((file, index) => {
      const item = document.createElement("li");
      item.className = "mail-file";
      item.innerHTML = `${icon("file")}<span class="mail-file-name">${escapeHtml(file.name)}</span><span class="mail-file-size">${formatFileSize(file.size)}</span><button class="icon-btn mail-file-remove" type="button" data-remove-file="${index}" aria-label="Retirer ${escapeAttr(file.name)}"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg></button>`;
      els.mailFileList.append(item);
    });
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes)) return "";
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
    return `${(bytes / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
  }

  function handleMailDrop(event) {
    event.preventDefault();
    els.mailDropzone.classList.remove("is-dragover");
    if (event.dataTransfer && event.dataTransfer.files) addMailFiles(event.dataTransfer.files);
  }

  async function copyMail() {
    const text = `Objet : ${els.mailSubject.value}\n\n${els.mailBody.value}`;
    try {
      await navigator.clipboard.writeText(text);
      toast("Mail copié : objet et texte.");
      return;
    } catch (error) {
      /* La copie automatique est parfois bloquée : on tente une sélection manuelle. */
    }

    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    area.remove();
    if (copied) {
      toast("Mail copié : objet et texte.");
    } else {
      toast("Copie impossible. Sélectionnez le texte et copiez-le à la main.", "error");
    }
  }

  /* ---------- Vues ---------- */

  function setView(view) {
    const isSearch = view === "search";
    els.catalogueView.hidden = isSearch;
    els.searchView.hidden = !isSearch;
    $$(".view-tab").forEach((tab) => {
      const active = tab.dataset.view === view;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    document.title = isSearch
      ? "StageFinder · Recherche d'offres"
      : document.body.dataset.title || "StageFinder · Mon catalogue de stages";
    try {
      window.history.replaceState(null, "", isSearch ? "#recherche" : "#catalogue");
    } catch (error) {
      /* Historique indisponible (file://) : le changement de vue suffit. */
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- Recherche Jooble ---------- */

  class JobSearchError extends Error {
    constructor(title, hint) {
      super(title);
      this.name = "JobSearchError";
      this.title = title;
      this.hint = hint;
    }
  }

  function loadJoobleSettings() {
    try {
      const raw = window.localStorage.getItem(JOOBLE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      els.joobleKey.value = clean(data.apiKey, 200);
      els.proxyUrl.value = clean(data.proxy, 200);
      if (data.keywords) els.jobKeywords.value = clean(data.keywords, 120);
      if (data.location) els.jobLocation.value = clean(data.location, 120);
    } catch (error) {
      console.warn("Réglages Jooble illisibles.", error);
    }
  }

  function saveJoobleSettings() {
    try {
      window.localStorage.setItem(JOOBLE_KEY, JSON.stringify({
        apiKey: els.joobleKey.value.trim(),
        proxy: els.proxyUrl.value.trim(),
        keywords: els.jobKeywords.value.trim(),
        location: els.jobLocation.value.trim()
      }));
    } catch (error) {
      console.warn("Réglages Jooble non enregistrés.", error);
    }
  }

  function toggleKeyVisibility() {
    const visible = els.joobleKey.type === "text";
    els.joobleKey.type = visible ? "password" : "text";
    els.toggleKey.textContent = visible ? "Afficher" : "Masquer";
    els.toggleKey.setAttribute("aria-pressed", String(!visible));
  }

  function clearSearchErrors() {
    $$(".search-panel .field.has-error").forEach(clearFieldError);
  }

  async function runJobSearch(page = 1, append = false) {
    if (jobLoading) return;

    const apiKey = els.joobleKey.value.trim();
    const keywords = els.jobKeywords.value.trim();
    const location = els.jobLocation.value.trim();
    const proxy = els.proxyUrl.value.trim().replace(/\/+$/, "");

    clearSearchErrors();
    if (!apiKey) {
      showFieldError("joobleKey", "Collez votre clé API Jooble.");
      showJobStatus("error", "Clé API manquante", "La clé est gratuite sur fr.jooble.org/api/about. Elle reste dans ce navigateur.");
      els.joobleKey.focus();
      return;
    }
    if (!keywords) {
      showFieldError("jobKeywords", "Indiquez au moins un mot-clé.");
      els.jobKeywords.focus();
      return;
    }
    if (!location) {
      showFieldError("jobLocation", "Indiquez une ville ou une région.");
      els.jobLocation.focus();
      return;
    }
    if (proxy && !/^https?:\/\//i.test(proxy)) {
      showJobStatus("error", "Adresse du relais invalide", "Elle doit commencer par http:// ou https://, par exemple http://localhost:8787.");
      els.proxyDetails.open = true;
      els.proxyUrl.focus();
      return;
    }

    saveJoobleSettings();
    jobLoading = true;
    els.jobSearchBtn.disabled = true;
    els.jobSearchBtnLabel.textContent = "Recherche…";
    els.jobMoreBtn.disabled = true;
    showJobStatus("info", "Recherche en cours…", "Jooble répond en quelques secondes.");

    const endpoint = proxy
      ? `${proxy}/api/${encodeURIComponent(apiKey)}`
      : `${JOOBLE_COUNTRY_URL}/${encodeURIComponent(apiKey)}`;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords, location, page }),
        signal: controller.signal
      });
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      const rawText = await response.text();
      let data = null;
      if (contentType.includes("json")) {
        try {
          data = JSON.parse(rawText);
        } catch (error) {
          data = null;
        }
      }

      if (!response.ok) throw toJobError(response, data, contentType);
      if (!data || !Array.isArray(data.jobs)) {
        throw new JobSearchError(
          "Réponse inattendue",
          contentType.includes("text/html")
            ? "Jooble a renvoyé une page de protection au lieu des offres. Utilisez le relais local."
            : "Jooble n'a pas renvoyé de liste d'offres. Vérifiez la clé, puis réessayez."
        );
      }

      const incoming = data.jobs.map(normalizeJob).filter(Boolean);
      jobs = append ? jobs.concat(incoming) : incoming;
      jobsTotal = Number(data.totalCount) || jobs.length;
      jobsPage = page;
      jobsQuery = `${keywords} · ${location}`;
      if (!append) jobsExhausted = incoming.length === 0;
      if (append && incoming.length === 0) jobsExhausted = true;

      clearJobStatus();
      renderJobs();

      if (!jobs.length) {
        showJobStatus("info", "Aucune offre trouvée", "Essayez d'autres mots-clés, un lieu plus large, ou vérifiez que la clé est valide.");
      } else {
        const shown = jobs.length;
        const count = jobsTotal || shown;
        showJobStatus(
          "info",
          `${count.toLocaleString("fr-FR")} ${plural(count, "offre")} trouvée${count > 1 ? "s" : ""}`,
          `${shown.toLocaleString("fr-FR")} affichée${shown > 1 ? "s" : ""} pour « ${jobsQuery} ».`
        );
      }
    } catch (error) {
      if (error.name === "AbortError") {
        showJobStatus("error", "Délai dépassé", "Jooble n'a pas répondu en 20 secondes. Vérifiez la connexion, puis réessayez.");
      } else if (error instanceof JobSearchError) {
        showJobStatus("error", error.title, error.hint);
      } else if (error instanceof TypeError) {
        showJobStatus(
          "error",
          "Le navigateur n'a pas pu lire la réponse",
          "Jooble bloque souvent les appels depuis un navigateur (CORS ou protection Cloudflare). Ouvrez « Le navigateur est bloqué ? » et utilisez le relais local."
        );
        els.proxyDetails.open = true;
      } else {
        showJobStatus("error", "Recherche impossible", error.message || "Erreur inconnue.");
      }
    } finally {
      window.clearTimeout(timer);
      jobLoading = false;
      els.jobSearchBtn.disabled = false;
      els.jobSearchBtnLabel.textContent = "Rechercher";
      els.jobMoreBtn.disabled = false;
      renderJobs();
    }
  }

  function normalizeJob(raw) {
    if (!raw || typeof raw !== "object") return null;
    const title = clean(raw.title, 160);
    const company = clean(raw.company, 120);
    if (!title && !company) return null;
    return {
      title: title || "Offre sans titre",
      company,
      location: clean(raw.location, 120),
      snippet: clean(raw.snippet, 800),
      salary: clean(raw.salary, 80),
      type: clean(raw.type, 80),
      source: clean(raw.source, 60),
      link: normalizeUrl(raw.link)
    };
  }

  function jobMarkup(job, index) {
    const company = job.company || "Entreprise non précisée";
    const meta = [job.location, job.salary, job.type].filter(Boolean);
    const inCatalogue = isJobInCatalogue(job);
    return `
      <article class="job-card">
        <div class="job-card-head">
          <div>
            <h3 class="job-company">${escapeHtml(company)}</h3>
            <p class="job-title">${escapeHtml(job.title)}</p>
          </div>
          <span class="job-badge">Jooble</span>
        </div>
        ${meta.length ? `<div class="job-meta">${meta.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : ""}
        ${job.snippet ? `<p class="job-snippet">${escapeHtml(job.snippet)}</p>` : ""}
        <div class="job-actions">
          ${job.link ? `<a class="btn btn-ghost btn-sm" href="${escapeAttr(job.link)}" target="_blank" rel="noopener noreferrer">Voir l'offre</a>` : ""}
          <button class="btn btn-primary btn-sm" type="button" data-action="add-job" data-index="${index}"${inCatalogue ? " disabled" : ""}>
            ${inCatalogue ? "Déjà dans le catalogue" : "Créer la fiche"}
          </button>
        </div>
      </article>`;
  }

  function renderJobs() {
    els.jobResults.innerHTML = jobs.map(jobMarkup).join("");
    const hasResults = jobs.length > 0;
    els.searchSteps.hidden = hasResults;
    const more = hasResults && !jobsExhausted && jobs.length < jobsTotal;
    els.jobMore.hidden = !more;
    els.jobMoreBtn.disabled = jobLoading;
    els.jobMoreBtn.textContent = more
      ? `Voir plus d'offres (${jobs.length.toLocaleString("fr-FR")} sur ${Math.max(jobsTotal, jobs.length).toLocaleString("fr-FR")})`
      : "Voir plus d'offres";
  }

  function isJobInCatalogue(job) {
    const key = normalizeText(`${job.company}|${job.title}`);
    return cards.some((card) => normalizeText(`${card.company}|${card.title}`) === key);
  }

  function addJobToCatalogue(index) {
    const job = jobs[index];
    if (!job) return;
    const city = clean((job.location || "").split(",")[0], 80);
    openStageModal(null, {
      company: job.company,
      title: job.title,
      city,
      description: job.snippet,
      compensation: job.salary,
      jobUrl: job.link
    });
  }

  function toJobError(response, data, contentType) {
    const status = response.status;
    if (status === 403) {
      const blocked = contentType.includes("text/html") || (response.headers.get("cf-mitigated") || "").includes("challenge");
      return blocked
        ? new JobSearchError("Jooble a bloqué la requête", "Le service affiche une page de protection (Cloudflare). Lancez le relais local avec node jooble-proxy.js, puis indiquez son adresse.")
        : new JobSearchError("Clé refusée (403)", "Vérifiez que la clé vient bien de fr.jooble.org et qu'elle est active. Chaque pays a sa propre clé.");
    }
    if (status === 429) {
      return new JobSearchError("Quota atteint", "La formule gratuite de Jooble limite le nombre de requêtes par jour. Réessayez demain.");
    }
    if (status === 404) {
      return new JobSearchError("Adresse introuvable (404)", "Vérifiez la clé et l'adresse du relais.");
    }
    const detail = data && (data.message || data.error) ? ` ${data.message || data.error}` : "";
    return new JobSearchError(`Erreur HTTP ${status}`, `Jooble a répondu avec le code ${status}.${detail}`);
  }

  function showJobStatus(kind, title, text) {
    const box = document.createElement("div");
    box.className = `job-alert job-alert-${kind}`;
    const heading = document.createElement("strong");
    heading.textContent = title;
    box.append(heading);
    if (text) {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      box.append(paragraph);
    }
    els.jobStatus.replaceChildren(box);
  }

  function clearJobStatus() {
    els.jobStatus.replaceChildren();
  }

  /* ---------- Suppression, import, export ---------- */

  async function confirmDelete(id) {
    const card = cards.find((item) => item.id === id);
    if (!card) return;
    const accepted = await askConfirm({
      title: "Supprimer cette fiche ?",
      message: `« ${card.title} » chez ${card.company} sera retiré de votre catalogue. Cette action est définitive.`,
      confirmLabel: "Supprimer",
      danger: true
    });
    if (!accepted) return;

    cards = cards.filter((item) => item.id !== id);
    saveCards();
    renderAll();
    toast("Fiche supprimée.");
  }

  function askConfirm({ title, message, confirmLabel = "Confirmer", danger = false }) {
    if (confirmResolver) resolveConfirm(false);
    confirmReturnFocus = document.activeElement;
    els.confirmTitle.textContent = title;
    els.confirmText.textContent = message;
    els.confirmOk.textContent = confirmLabel;
    els.confirmOk.className = `btn ${danger ? "btn-danger" : "btn-primary"}`;
    openModal(els.confirmModal);
    window.setTimeout(() => els.confirmOk.focus({ preventScroll: true }), 40);
    return new Promise((resolve) => {
      confirmResolver = resolve;
    });
  }

  function resolveConfirm(accepted) {
    if (!confirmResolver) return;
    els.confirmModal.hidden = true;
    updateBodyLock();
    const resolve = confirmResolver;
    confirmResolver = null;
    const target = confirmReturnFocus;
    confirmReturnFocus = null;
    resolve(accepted);
    if (!accepted && target && target.isConnected) {
      target.focus({ preventScroll: true });
    } else if (els.addBtn && els.addBtn.isConnected) {
      els.addBtn.focus({ preventScroll: true });
    }
  }

  function exportCatalog() {
    if (!cards.length) {
      toast("Le catalogue est vide : rien à exporter.", "error");
      return;
    }
    const payload = {
      app: "StageFinder",
      exportedAt: new Date().toISOString(),
      stages: cards
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `stages-${date}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Catalogue exporté en JSON.");
  }

  async function handleImportFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Fichier trop volumineux (5 Mo maximum).", "error");
      return;
    }

    let incoming = [];
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed) ? parsed : parsed && parsed.stages;
      if (!Array.isArray(rawList)) throw new Error("Format inattendu");
      incoming = rawList.map(sanitizeCard).filter(Boolean);
    } catch (error) {
      console.warn("Import JSON impossible.", error);
      toast("Fichier JSON invalide : utilisez un export StageFinder.", "error");
      return;
    }

    if (!incoming.length) {
      toast("Aucune fiche valide trouvée dans ce fichier.", "error");
      return;
    }

    const accepted = await askConfirm({
      title: `Importer ${incoming.length} ${plural(incoming.length, "fiche")} ?`,
      message: "Les fiches du fichier seront ajoutées à votre catalogue actuel. Vos fiches existantes sont conservées.",
      confirmLabel: "Importer",
      danger: false
    });
    if (!accepted) return;

    const ids = new Set(cards.map((card) => card.id));
    incoming.forEach((card) => {
      if (ids.has(card.id)) card.id = uid();
      ids.add(card.id);
      cards.unshift(card);
    });
    saveCards();
    renderAll();
    toast(`${incoming.length} ${plural(incoming.length, "fiche")} importée${incoming.length > 1 ? "s" : ""}.`);
  }

  /* ---------- Événements ---------- */

  function bindEvents() {
    els.addBtn.addEventListener("click", () => openStageModal());

    const tabs = $$(".view-tab");
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => setView(tab.dataset.view));
      tab.addEventListener("keydown", (event) => {
        let target = null;
        if (event.key === "ArrowRight") target = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft") target = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") target = tabs[0];
        else if (event.key === "End") target = tabs[tabs.length - 1];
        if (!target) return;
        event.preventDefault();
        target.focus();
        setView(target.dataset.view);
      });
    });

    els.toggleKey.addEventListener("click", toggleKeyVisibility);
    [els.joobleKey, els.proxyUrl, els.jobKeywords, els.jobLocation].forEach((input) => {
      input.addEventListener("input", saveJoobleSettings);
    });
    els.jobSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      runJobSearch(1, false);
    });
    els.jobSearchForm.addEventListener("input", (event) => {
      const field = event.target.closest(".field");
      if (field && field.classList.contains("has-error")) clearFieldError(field);
    });
    els.jobMoreBtn.addEventListener("click", () => runJobSearch(jobsPage + 1, true));
    els.jobResults.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action=\"add-job\"]");
      if (!button) return;
      addJobToCatalogue(Number(button.dataset.index));
    });
    els.statusFilter.addEventListener("change", () => {
      filters.status = els.statusFilter.value;
      renderGrid();
    });
    els.mailCopyBtn.addEventListener("click", copyMail);
    els.fSenderName.addEventListener("input", handleSenderInput);
    els.fSenderCourse.addEventListener("input", handleSenderInput);
    els.fSenderPhone.addEventListener("input", handleSenderInput);
    els.fSenderEmail.addEventListener("input", handleSenderInput);
    els.mailStart.addEventListener("input", handleMailDatesInput);
    els.mailEnd.addEventListener("input", handleMailDatesInput);
    els.mailDropzone.addEventListener("click", () => els.mailFileInput.click());
    els.mailFileInput.addEventListener("change", () => {
      addMailFiles(els.mailFileInput.files);
      els.mailFileInput.value = "";
    });
    els.mailFileList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-file]");
      if (button) removeMailFile(Number(button.dataset.removeFile));
    });
    ["dragenter", "dragover"].forEach((type) => {
      els.mailDropzone.addEventListener(type, (event) => {
        event.preventDefault();
        els.mailDropzone.classList.add("is-dragover");
      });
    });
    els.mailDropzone.addEventListener("dragleave", () => {
      els.mailDropzone.classList.remove("is-dragover");
    });
    els.mailDropzone.addEventListener("drop", handleMailDrop);
    els.mailSubject.addEventListener("input", handleMailDraftInput);
    els.mailBody.addEventListener("input", handleMailDraftInput);
    els.mailRegenerateBtn.addEventListener("click", () => {
      regenerateMail(true);
      toast("Texte régénéré depuis le modèle.");
    });
    els.emptyAction.addEventListener("click", () => {
      if (els.emptyAction.dataset.mode === "reset") {
        resetFilters();
      } else {
        openStageModal();
      }
    });

    els.stageForm.addEventListener("submit", handleSubmit);
    els.stageForm.addEventListener("input", (event) => {
      const field = event.target.closest(".field");
      if (field && field.classList.contains("has-error")) clearFieldError(field);
    });

    els.stageModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-modal]")) closeStageModal();
    });

    els.mailModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-mail]")) {
        closeMailModal();
        return;
      }
      const variant = event.target.closest("[data-variant]");
      if (variant) setMailVariant(variant.dataset.variant);
    });

    els.confirmModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-confirm-cancel]")) resolveConfirm(false);
    });
    els.confirmOk.addEventListener("click", () => resolveConfirm(true));

    els.stageGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const article = button.closest("[data-id]");
      if (!article) return;
      const id = article.dataset.id;
      const action = button.dataset.action;
      if (action === "edit") openStageModal(id);
      else if (action === "delete") confirmDelete(id);
      else if (action === "mail") openMailModal(id);
      else if (action === "status") setStatus(id, button.dataset.status);
    });

    els.searchInput.addEventListener("input", () => {
      filters.search = els.searchInput.value;
      renderGrid();
    });
    els.clearSearch.addEventListener("click", () => {
      els.searchInput.value = "";
      filters.search = "";
      renderGrid();
      els.searchInput.focus();
    });

    els.sectorFilter.addEventListener("change", () => {
      filters.sector = els.sectorFilter.value;
      renderGrid();
    });
    els.cityFilter.addEventListener("change", () => {
      filters.city = els.cityFilter.value;
      renderGrid();
    });
    els.sortSelect.addEventListener("change", () => {
      filters.sort = els.sortSelect.value;
      renderGrid();
    });
    els.resetFilters.addEventListener("click", resetFilters);

    els.exportBtn.addEventListener("click", exportCatalog);
    els.importBtn.addEventListener("click", () => els.importInput.click());
    els.importInput.addEventListener("change", () => {
      const file = els.importInput.files && els.importInput.files[0];
      handleImportFile(file).finally(() => {
        els.importInput.value = "";
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!els.confirmModal.hidden) {
        resolveConfirm(false);
      } else if (!els.mailModal.hidden) {
        closeMailModal();
      } else if (!els.stageModal.hidden) {
        closeStageModal();
      }
    });

    trapFocus(els.stageDialog);
    trapFocus(els.mailDialog);
    trapFocus(els.confirmDialog);
  }

  function resetFilters() {
    filters = { search: "", sector: "all", city: "all", status: "all", sort: "recent" };
    els.searchInput.value = "";
    els.statusFilter.value = "all";
    els.sortSelect.value = "recent";
    refreshSectorFilter();
    refreshCityFilter();
    renderGrid();
  }

  /* ---------- Utilitaires ---------- */

  function openModal(modal) {
    modal.hidden = false;
    updateBodyLock();
  }

  function updateBodyLock() {
    const open = !els.stageModal.hidden || !els.mailModal.hidden || !els.confirmModal.hidden;
    document.body.classList.toggle("modal-open", open);
  }

  function trapFocus(dialog) {
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = $$(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        dialog
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function toast(message, type = "success") {
    const item = document.createElement("div");
    item.className = `toast toast-${type}`;
    item.innerHTML = `${icon(type === "error" ? "alert" : "check")}<span>${escapeHtml(message)}</span>`;
    els.toasts.append(item);
    window.setTimeout(() => item.classList.add("is-out"), 3200);
    window.setTimeout(() => item.remove(), 3600);
  }

  function getSector(name) {
    return SECTORS.find((sector) => sector.name === name) || { name: "Autre", color: "#64748b" };
  }

  function sectorRank(name) {
    const index = SECTORS.findIndex((sector) => sector.name === name);
    return index === -1 ? SECTORS.length : index;
  }

  function icon(name, extraClass = "") {
    const path = ICONS[name] || "";
    return `<svg class="icon${extraClass ? ` ${extraClass}` : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function normalizeUrl(value) {
    const raw = clean(value, 500);
    if (!raw) return "";
    const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
    try {
      const url = new URL(candidate);
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      if (!url.hostname.includes(".")) return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function websiteLabel(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (error) {
      return "Site web";
    }
  }

  function telHref(phone) {
    const digits = String(phone || "").replace(/[^\d+]/g, "");
    return digits.length >= 4 ? digits : "";
  }

  function parseDate(value) {
    if (!value) return null;
    const text = String(value);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(text)
      ? new Date(`${text}T12:00:00`)
      : new Date(text);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value) {
    const date = parseDate(value);
    return date ? dateFormatter.format(date) : "";
  }

  function formatMailDate(value) {
    const date = parseDate(value);
    return date ? mailDateFormatter.format(date) : "";
  }

  function isPastDeadline(value) {
    const date = parseDate(value);
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date.getTime() < today.getTime();
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function plural(count, word) {
    return count > 1 ? `${word}s` : word;
  }

  function hexToRgba(hex, alpha) {
    const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!match) return `rgba(79, 70, 229, ${alpha})`;
    return `rgba(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}, ${alpha})`;
  }
})();
