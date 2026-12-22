(() => {
  "use strict";

  if (location.protocol === "file:") return;

  const HOMES = [
    { id: "lakecabin", label: "Lake Cabin" },
    { id: "aurora", label: "Aurora Villa" },
    { id: "seraphine", label: "Winthrop Farmhouse" },
    { id: "studio-loft", label: "Warehouse Loft" },
    { id: "mesamariposa", label: "Villa Mesa Mariposa" },
  ];
  const SETTINGS = {
    normalStrength: { input: "normal-strength", min: 0, max: 2, fallback: 1 },
    roughness: { input: "roughness", min: 0, max: 1, fallback: 0.5 },
    textureScale: { input: "texture-scale", min: 0.25, max: 4, fallback: 1 },
    rotation: { input: "texture-rotation", min: -180, max: 180, fallback: 0 },
    detailStrength: { input: "detail-strength", min: 0, max: 1, fallback: 0 },
  };
  const STATUSES = ["Draft", "Needs changes", "Approved"];
  const SCHEMA = "ci.house-material-review";
  const VERSION = 1;
  const STORAGE_KEY = "ci.featured-home-material-review.v1";
  const ENDPOINT = "/__material_review";
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const POLL_MS = 75;
  const READY_TIMEOUT_MS = 60_000;
  const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  const byId = (id) => document.getElementById(id);
  const dom = {
    home: byId("home-select"), search: byId("material-search"), filter: byId("preset-filter"),
    list: byId("material-list"), total: byId("material-total"), listEmpty: byId("list-empty"),
    frame: byId("home-frame"), stage: byId("viewer-stage"), viewerHeading: byId("viewer-heading"),
    openHome: byId("open-home"), overlay: byId("viewer-overlay"), loadingHeading: byId("loading-heading"),
    loadingDetail: byId("loading-detail"), retry: byId("retry-home"),
    editor: byId("material-editor"), selectionEmpty: byId("selection-empty"), title: byId("material-title"),
    description: byId("material-description"), alignment: byId("alignment-badge"), alignmentDetail: byId("alignment-detail"),
    focus: byId("focus-material"), closeup: byId("closeup-material"), light: byId("inspection-light"), reset: byId("reset-material"), controls: byId("surface-controls"),
    normalCoverage: byId("normal-coverage"), bevelCoverage: byId("bevel-coverage"), coverageReasons: byId("coverage-reasons"),
    comment: byId("material-comment"), reviewStatus: byId("review-status"), previews: byId("texture-previews"),
    save: byId("save-review"), export: byId("export-review"), import: byId("import-review"), file: byId("import-file"),
    saveStatus: byId("save-status"), pageMessage: byId("page-message"), materialMessage: byId("material-message"),
  };
  const state = {
    homeId: "lakecabin", selectedId: null, items: [], api: null, generation: 0, previewGeneration: 0,
    loading: true, restoring: false, busyMaterial: null, revision: 0, localOK: true, localTimer: null,
    updateTimer: null, serverTimer: null, previewTimer: null, updateChain: Promise.resolve(), pending: new Map(),
    edits: new Map(), previewCache: new Map(), cancelReady: null, inspectionLighting: false,
  };
  const server = { initialized: false, available: null, saving: false, savedRevision: -1, promise: null };
  let store = emptyReview();

  function now() { return new Date().toISOString(); }
  function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
  function own(object, key) { return isObject(object) && Object.hasOwn(object, key); }
  function clamp(value, spec) { return Math.min(spec.max, Math.max(spec.min, value)); }
  function homeLabel(id) { return HOMES.find((home) => home.id === id)?.label || id; }
  function recordKey(homeId, materialId) { return `${homeId}\u0000${materialId}`; }
  function currentItem() { return state.items.find((item) => item.id === state.selectedId) || null; }
  function presetLabel(value) { return value.replace(/[-_]+/g, " "); }
  function uses(count) { return `${count.toLocaleString()} ${count === 1 ? "use" : "uses"}`; }
  function errorText(error) { return error instanceof Error ? error.message : "The operation could not be completed."; }

  function message(element, text = "", tone = "info") {
    element.textContent = text;
    element.dataset.tone = tone;
    element.hidden = !text;
  }

  function safely(action, element = dom.pageMessage) {
    Promise.resolve().then(action).catch((error) => message(element, errorText(error), "error"));
  }

  function emptyReview() {
    const homes = Object.create(null);
    for (const home of HOMES) {
      homes[home.id] = { label: home.label, selectedMaterialId: null, updatedAt: null, materials: Object.create(null) };
    }
    return { schema: SCHEMA, version: VERSION, updatedAt: null, homes };
  }

  function supports(raw = {}) {
    return {
      normalStrength: raw?.normalStrength !== false,
      roughness: raw?.roughness !== false,
      textureScale: raw?.textureScale === true,
      rotation: raw?.rotation === true,
      detailStrength: raw?.detailStrength === true,
    };
  }

  function readControls(raw, strict = false) {
    const result = {};
    if (strict && !isObject(raw)) throw new Error("A material record is missing its settings.");
    for (const [name, spec] of Object.entries(SETTINGS)) {
      const value = raw?.[name];
      if (strict && (typeof value !== "number" || !Number.isFinite(value) || value < spec.min || value > spec.max)) {
        throw new Error(`Invalid ${name} setting in the review file.`);
      }
      result[name] = typeof value === "number" && Number.isFinite(value) ? clamp(value, spec) : spec.fallback;
    }
    return result;
  }

  function readCoverage(raw) {
    if (!isObject(raw) || !isObject(raw.normals) || !isObject(raw.bevels)) return null;
    const result = { normals: {}, bevels: {} };
    for (const [section, fields] of Object.entries({
      normals: ["total", "applied", "active", "authored", "matched", "fine", "none", "additionalDetail"],
      bevels: ["total", "added", "existingBeveled", "existingRounded", "sharp", "unsupported", "unknown", "radiusWorldCount"],
    })) {
      for (const name of fields) result[section][name] = Number.isFinite(raw[section][name]) ? Math.max(0, Math.floor(raw[section][name])) : 0;
      result[section].reasons = Array.isArray(raw[section].reasons) ? raw[section].reasons
        .filter((entry) => isObject(entry) && typeof entry.reason === "string" && Number.isFinite(entry.count) && entry.count > 0)
        .map((entry) => ({ reason: entry.reason.slice(0, 2000), count: Math.floor(entry.count), ...(typeof entry.status === "string" ? { status: entry.status.slice(0, 80) } : {}) })) : [];
    }
    for (const name of ["radiusWorldMin", "radiusWorldMax"]) result.bevels[name] = Number.isFinite(raw.bevels[name]) && raw.bevels[name] > 0 ? raw.bevels[name] : null;
    return result;
  }

  function apiItem(raw) {
    if (!isObject(raw) || typeof raw.id !== "string" || !raw.id) throw new Error("The home returned an invalid material record.");
    return {
      id: raw.id,
      label: typeof raw.label === "string" && raw.label ? raw.label : raw.id,
      preset: typeof raw.preset === "string" && raw.preset ? raw.preset : "Other",
      count: Number.isFinite(raw.count) ? Math.max(0, Math.floor(raw.count)) : 0,
      assets: Array.isArray(raw.assets) ? raw.assets.filter((asset) => typeof asset === "string") : [],
      aligned: raw.aligned === true,
      alignment: typeof raw.alignment === "string" ? raw.alignment : "Alignment has not been reported.",
      normalSource: ["authored", "matched", "fine", "none"].includes(raw.normalSource) ? raw.normalSource : null,
      normalReason: typeof raw.normalReason === "string" ? raw.normalReason.slice(0, 2000) : null,
      coverage: readCoverage(raw.coverage),
      controls: readControls(raw.controls),
      supports: supports(raw.supports),
    };
  }

  function validDate(value) {
    return typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null;
  }

  // File, endpoint and browser storage share this whitelist; preview pixels and unrelated app data never enter a save.
  function validateReview(raw) {
    if (!isObject(raw) || raw.schema !== SCHEMA || raw.version !== VERSION || !isObject(raw.homes)) {
      throw new Error("Choose a material-review JSON exported from this page (version 1).");
    }
    const result = emptyReview();
    result.updatedAt = validDate(raw.updatedAt);
    for (const home of HOMES) {
      if (!own(raw.homes, home.id)) continue;
      const source = raw.homes[home.id];
      if (!isObject(source) || !isObject(source.materials)) throw new Error(`Invalid material records for ${home.label}.`);
      const destination = result.homes[home.id];
      destination.updatedAt = validDate(source.updatedAt);
      destination.selectedMaterialId = typeof source.selectedMaterialId === "string" ? source.selectedMaterialId : null;
      const entries = Object.entries(source.materials);
      if (entries.length > 20_000) throw new Error("The review contains too many material records.");
      for (const [id, record] of entries) {
        if (!id || id.length > 1024 || !isObject(record) || record.id !== id) throw new Error(`Invalid material ID in ${home.label}.`);
        if (typeof record.comment !== "string" || record.comment.length > 20_000 || !STATUSES.includes(record.status)) {
          throw new Error(`Invalid review note or status in ${home.label}.`);
        }
        const item = apiItem(record);
        item.controls = readControls(record.controls, true);
        destination.materials[id] = { ...item, comment: record.comment, status: record.status, updatedAt: validDate(record.updatedAt) };
      }
    }
    return result;
  }

  function mergeReview(incoming, preferIncoming = false) {
    let count = 0;
    for (const home of HOMES) {
      const destination = store.homes[home.id];
      const source = incoming.homes[home.id];
      for (const [id, record] of Object.entries(source.materials)) {
        const previous = own(destination.materials, id) ? destination.materials[id] : null;
        if (preferIncoming || !previous || (Date.parse(record.updatedAt) || 0) > (Date.parse(previous.updatedAt) || 0)) {
          destination.materials[id] = record;
          count += 1;
        }
      }
      if (preferIncoming || (Date.parse(source.updatedAt) || 0) > (Date.parse(destination.updatedAt) || 0)) {
        destination.selectedMaterialId = source.selectedMaterialId;
        destination.updatedAt = source.updatedAt;
      }
    }
    if ((Date.parse(incoming.updatedAt) || 0) > (Date.parse(store.updatedAt) || 0)) store.updatedAt = incoming.updatedAt;
    return count;
  }

  function snapshot() {
    return { schema: SCHEMA, version: VERSION, exportedAt: now(), updatedAt: store.updatedAt, homes: store.homes };
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) store = validateReview(JSON.parse(raw));
    } catch (error) {
      state.localOK = false;
      message(dom.pageMessage, `Browser review could not be loaded. ${errorText(error)}`, "error");
    }
  }

  function saveLocal() {
    clearTimeout(state.localTimer);
    state.localTimer = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
      state.localOK = true;
    } catch {
      state.localOK = false;
    }
    renderSaveStatus();
  }

  function renderSaveStatus() {
    let text;
    let tone = "info";
    if (!server.initialized) text = "Loading saved review…";
    else if (server.saving) text = "Saving review…";
    else if (server.available === true && server.savedRevision === state.revision) {
      text = state.localOK ? "Saved to project + Desktop · browser copy saved" : "Saved to project + Desktop · browser storage unavailable";
      tone = "success";
    } else if (!state.localOK) {
      text = "Browser saving unavailable · use Save review or Export JSON";
      tone = "warning";
    } else if (server.available === false) {
      text = state.localTimer ? "Saving in this browser…" : "Saved in this browser · project save unavailable";
      tone = "warning";
    } else text = "Saved in this browser · project save pending";
    dom.saveStatus.textContent = text;
    dom.saveStatus.dataset.tone = tone;
    dom.save.disabled = !server.initialized || server.saving;
  }

  function scheduleServerSave() {
    clearTimeout(state.serverTimer);
    if (!server.initialized || server.available === false) return;
    state.serverTimer = setTimeout(() => safely(() => saveServer(false)), 500);
  }

  function changed() {
    store.updatedAt = now();
    state.revision += 1;
    clearTimeout(state.localTimer);
    state.localTimer = setTimeout(saveLocal, 150);
    scheduleServerSave();
    renderSaveStatus();
  }

  async function requestEndpoint(options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(ENDPOINT, { ...options, cache: "no-store", credentials: "same-origin", signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }
  }

  async function loadServer() {
    try {
      const response = await requestEndpoint({ headers: { Accept: "application/json" } }, 4000);
      if (!response.ok) throw new Error(`Project save is unavailable (HTTP ${response.status}).`);
      const body = await response.text();
      if (body.length > MAX_FILE_BYTES) throw new Error("The project review file is too large.");
      if (body.trim()) {
        const payload = JSON.parse(body);
        if (!(isObject(payload) && Object.keys(payload).length === 0)) mergeReview(validateReview(payload));
      }
      server.available = true;
    } catch {
      server.available = false;
    } finally {
      server.initialized = true;
      saveLocal();
      renderSaveStatus();
    }
  }

  async function saveServer(manual) {
    clearTimeout(state.serverTimer);
    if (server.saving) return server.promise;
    if (!server.initialized) return;
    server.saving = true;
    renderSaveStatus();
    server.promise = (async () => {
      await flushUpdates();
      saveLocal();
      const revision = state.revision;
      try {
        const response = await requestEndpoint({ method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(snapshot()) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        server.available = true;
        server.savedRevision = revision;
        if (manual) message(dom.pageMessage, "Review saved to the project and Desktop.");
      } catch {
        server.available = false;
        if (manual) message(dom.pageMessage, state.localOK
          ? "Project saving is unavailable. Your review is saved in this browser; Export JSON makes a portable copy."
          : "Saving is unavailable. Export JSON to keep a copy of this review.", "error");
      } finally {
        server.saving = false;
        renderSaveStatus();
        if (server.available && server.savedRevision !== state.revision) scheduleServerSave();
      }
    })();
    return server.promise;
  }

  function savedRecord(homeId, id) {
    const materials = store.homes[homeId].materials;
    return own(materials, id) ? materials[id] : null;
  }

  function rememberItem(homeId, item) {
    const previous = savedRecord(homeId, item.id);
    const record = {
      ...item, controls: { ...item.controls }, supports: { ...item.supports },
      comment: previous?.comment || "", status: previous?.status || "Draft", updatedAt: previous?.updatedAt || null,
    };
    store.homes[homeId].materials[item.id] = record;
    return record;
  }

  function touchRecord(record) {
    record.updatedAt = now();
    store.homes[state.homeId].updatedAt = record.updatedAt;
    changed();
  }

  function supportedPatch(item, desired) {
    const patch = {};
    for (const name of Object.keys(SETTINGS)) {
      if (item.supports[name] && typeof desired?.[name] === "number" && desired[name] !== item.controls[name]) patch[name] = desired[name];
    }
    return patch;
  }

  function restoredControls(fresh, saved) {
    const desired = { ...saved?.controls };
    // v1 fine grain used the detail-only slider, with a disabled primary value
    // of zero. Detect that capability contract before replacing saved metadata.
    if (fresh.normalSource === "fine"
      && saved?.supports?.normalStrength === false && saved?.supports?.detailStrength === true) {
      desired.normalStrength = desired.detailStrength;
    }
    return desired;
  }

  function sortItems(items) {
    return items.sort((a, b) => collator.compare(a.preset, b.preset) || collator.compare(a.label, b.label) || collator.compare(a.id, b.id));
  }

  function initialMaterial(items, savedId) {
    const saved = items.find((item) => item.id === savedId);
    if (saved) return saved.id;
    const pairedWood = items.filter((item) => /^wood-(grain|planks)$/.test(item.preset) && item.aligned
      && item.supports.normalStrength && item.supports.textureScale && item.supports.rotation);
    // Start with a recognisable piece of furniture whose three maps can be inspected together.
    for (const asset of ["trestle-table", "dining-table", "coffee-table", "lounge-chair", "ladderback-chair", "console-table"]) {
      const match = pairedWood.find((item) => item.assets.includes(asset));
      if (match) return match.id;
    }
    return pairedWood[0]?.id || items[0]?.id || null;
  }

  async function restoreInventory(api, items, homeId, generation) {
    const restored = [];
    let failures = 0;
    for (const fresh of items) {
      if (generation !== state.generation) return null;
      const saved = savedRecord(homeId, fresh.id);
      const patch = supportedPatch(fresh, restoredControls(fresh, saved));
      let item = fresh;
      if (Object.keys(patch).length) {
        try { item = apiItem(await api.update(fresh.id, patch)); }
        catch { failures += 1; }
      }
      if (generation !== state.generation) return null;
      // Keep a failed restore in the saved copy so a temporary API failure cannot erase it.
      if (item !== fresh || !Object.keys(patch).length) rememberItem(homeId, item);
      restored.push(item);
    }
    if (failures) message(dom.pageMessage, `${failures} material ${failures === 1 ? "setting could" : "settings could"} not be restored. The saved records are kept; try loading the home again.`, "error");
    return sortItems(restored);
  }

  function frameURL(homeId) {
    const url = new URL("/room-creator.html", location.origin);
    url.search = new URLSearchParams({ mode: "view", house: homeId, play: "0", materialReview: "1", homeModels: "review" }).toString();
    return url;
  }

  function updateHomeQuery(homeId) {
    const url = new URL(location.href);
    url.searchParams.set("home", homeId);
    if (url.searchParams.has("house")) url.searchParams.set("house", homeId);
    try { history.replaceState(null, "", url); }
    catch { /* The review still works if the host restricts history changes. */ }
  }

  function waitForAPI(homeId, generation, previousAPI) {
    return new Promise((resolve, reject) => {
      const started = performance.now();
      let timer;
      let finished = false;
      let crossOrigin = false;
      const finish = (api, error) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        dom.frame.removeEventListener("load", check);
        dom.frame.removeEventListener("error", failed);
        if (state.cancelReady === cancel) state.cancelReady = null;
        if (error) reject(error); else resolve(api);
      };
      const cancel = () => finish(null);
      const failed = () => finish(null, new Error("The home could not be loaded. Check that the local server is running on port 8938, then try again."));
      function check() {
        if (finished) return;
        clearTimeout(timer);
        if (generation !== state.generation) { finish(null); return; }
        try {
          const frameWindow = dom.frame.contentWindow;
          const frameDocument = frameWindow?.document;
          // Do not read the API until this home has reached DOMContentLoaded.
          if (frameDocument && frameDocument.readyState !== "loading" && frameWindow.location.pathname === "/room-creator.html"
            && new URLSearchParams(frameWindow.location.search).get("house") === homeId) {
            const api = frameWindow.__houseMaterialReview;
            if (api && api !== previousAPI && api.ready === true) {
              if (!["inventory", "update", "focus", "previews"].every((name) => typeof api[name] === "function")) {
                finish(null, new Error("The home’s material controls are incomplete. Rebuild the viewer and try again."));
              } else finish(api);
              return;
            }
          }
        } catch { crossOrigin = true; }
        const elapsed = performance.now() - started;
        if (elapsed >= READY_TIMEOUT_MS) {
          finish(null, new Error(crossOrigin
            ? "The home must be served from the same address as this review. Open the review on the local server at port 8938 and try again."
            : "The home’s material controls did not become ready within 60 seconds. Check the local viewer build and try again."));
          return;
        }
        if (elapsed > 15_000) dom.loadingDetail.textContent = "Still loading the home. Material controls can take up to 60 seconds to become ready.";
        timer = setTimeout(check, POLL_MS);
      }
      state.cancelReady = cancel;
      dom.frame.addEventListener("load", check);
      dom.frame.addEventListener("error", failed);
      check();
    });
  }

  async function loadHome(homeId) {
    if (!HOMES.some((home) => home.id === homeId)) return;
    const generation = ++state.generation;
    state.cancelReady?.();
    const pending = flushUpdates();
    state.loading = true;
    state.api = null;
    state.items = [];
    state.selectedId = null;
    state.previewGeneration += 1;
    clearTimeout(state.previewTimer);
    state.previewCache.clear();
    state.homeId = homeId;
    state.busyMaterial = null;
    state.inspectionLighting = false;
    dom.light.hidden = true;
    dom.light.setAttribute("aria-pressed", "false");
    dom.home.value = homeId;
    dom.search.value = "";
    dom.filter.replaceChildren(new Option("All presets", ""));
    dom.search.disabled = true;
    dom.filter.disabled = true;
    dom.list.replaceChildren();
    dom.total.textContent = "Loading…";
    dom.listEmpty.hidden = false;
    dom.listEmpty.textContent = "The actual material list will appear when the home is ready.";
    dom.editor.hidden = true;
    dom.selectionEmpty.hidden = false;
    dom.selectionEmpty.textContent = "Choose a material once the home is ready.";
    dom.controls.disabled = true;
    dom.viewerHeading.textContent = homeLabel(homeId);
    dom.frame.title = `${homeLabel(homeId)} · live material review`;
    dom.stage.setAttribute("aria-busy", "true");
    dom.overlay.hidden = false;
    dom.overlay.dataset.error = "false";
    dom.loadingHeading.textContent = `Loading ${homeLabel(homeId)}…`;
    dom.loadingDetail.textContent = "Waiting for the home and its material controls.";
    dom.retry.hidden = true;
    message(dom.materialMessage);
    updateHomeQuery(homeId);
    await pending;
    if (generation !== state.generation) return;
    saveLocal();
    let previousAPI = null;
    try { previousAPI = dom.frame.contentWindow?.__houseMaterialReview || null; } catch { /* A previous navigation may have failed. */ }
    const url = frameURL(homeId);
    const tourURL = new URL(url);
    tourURL.searchParams.delete("materialReview");
    dom.openHome.href = tourURL.href;
    dom.frame.src = url.href;
    try {
      const api = await waitForAPI(homeId, generation, previousAPI);
      if (!api || generation !== state.generation) return;
      await serverLoad;
      if (generation !== state.generation) return;
      const inventory = await api.inventory();
      if (!Array.isArray(inventory)) throw new Error("The home returned an invalid material inventory.");
      const seen = new Set();
      const items = inventory.map(apiItem).filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      const restored = await restoreInventory(api, items, homeId, generation);
      if (!restored || generation !== state.generation) return;
      state.api = api;
      dom.light.hidden = api.supportsInspectionLighting !== true || typeof api.setInspectionLighting !== "function";
      state.items = restored;
      state.loading = false;
      dom.overlay.hidden = true;
      dom.stage.setAttribute("aria-busy", "false");
      dom.search.disabled = false;
      dom.filter.disabled = false;
      const presets = [...new Set(restored.map((item) => item.preset))].sort(collator.compare);
      dom.filter.replaceChildren(new Option("All presets", ""), ...presets.map((preset) => new Option(presetLabel(preset), preset)));
      const selected = store.homes[homeId].selectedMaterialId;
      selectMaterial(initialMaterial(restored, selected));
      changed();
    } catch (error) {
      if (generation !== state.generation) return;
      state.loading = false;
      dom.stage.setAttribute("aria-busy", "false");
      dom.overlay.dataset.error = "true";
      dom.loadingHeading.textContent = "Material review could not load";
      dom.loadingDetail.textContent = errorText(error);
      dom.retry.hidden = false;
      dom.total.textContent = "Unavailable";
      dom.listEmpty.textContent = "Load the home again to see its materials.";
      dom.selectionEmpty.textContent = "Your saved review is kept. Try loading the home again.";
    }
  }

  function renderList() {
    const query = dom.search.value.trim().toLocaleLowerCase();
    const preset = dom.filter.value;
    const visible = state.items.filter((item) => (!preset || item.preset === preset)
      && (!query || [item.label, item.id, item.preset, ...item.assets].join(" ").toLocaleLowerCase().includes(query)));
    const fragment = document.createDocumentFragment();
    for (const item of visible) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "material-row";
      button.dataset.materialId = item.id;
      if (item.id === state.selectedId) button.setAttribute("aria-current", "true");
      const name = document.createElement("span");
      name.className = "material-name";
      name.textContent = item.label;
      const meta = document.createElement("span");
      meta.className = "material-meta";
      meta.textContent = `${presetLabel(item.preset)} · ${uses(item.count)}`;
      button.append(name, meta);
      const status = savedRecord(state.homeId, item.id)?.status;
      if (status && status !== "Draft") {
        const reviewState = document.createElement("span");
        reviewState.className = "material-review-state";
        reviewState.dataset.status = status;
        reviewState.textContent = status;
        button.append(reviewState);
      }
      row.append(button);
      fragment.append(row);
    }
    const scrollTop = dom.list.scrollTop;
    dom.list.replaceChildren(fragment);
    dom.list.scrollTop = scrollTop;
    dom.total.textContent = visible.length === state.items.length ? `${visible.length}` : `${visible.length} / ${state.items.length}`;
    dom.listEmpty.hidden = visible.length > 0;
    dom.listEmpty.textContent = state.items.length ? "No materials match. Try another name or preset." : "The home returned no reviewable materials.";
  }

  function renderMetadata(item) {
    dom.title.textContent = item.label;
    dom.description.textContent = `${presetLabel(item.preset)} · ${uses(item.count)}`;
    dom.alignment.textContent = item.normalSource === "none" ? "Surface grain N/A" : item.aligned ? "Maps aligned" : "Check alignment";
    dom.alignment.dataset.applicable = String(item.normalSource !== "none");
    dom.alignment.dataset.aligned = String(item.aligned);
    dom.alignmentDetail.textContent = item.alignment;
    dom.alignmentDetail.hidden = !item.alignment;
    renderCoverage(item);
    byId("preview-normal").closest("figure").hidden = !item.supports.normalStrength;
    byId("preview-roughness").closest("figure").hidden = !item.supports.roughness;
    dom.previews.style.setProperty("--preview-columns", String(1 + Number(item.supports.normalStrength) + Number(item.supports.roughness)));
  }

  function renderCoverage(item) {
    const n = item.coverage?.normals, b = item.coverage?.bevels;
    const sources = n ? [["authored", "Authored"], ["matched", "Matched"], ["fine", "Fine grain"]]
      .filter(([key]) => n[key] > 0).map(([key, label]) => `${label}: ${n[key]}`) : [];
    dom.normalCoverage.textContent = n ? `Normals: ${n.applied} / ${n.total} uses${sources.length ? ` · ${sources.join(" · ")}` : " · N/A"}${n.active < n.applied ? ` · ${n.active} with strength above zero` : ""}${n.additionalDetail ? ` · Additional detail: ${n.additionalDetail}` : ""}`
      : item.normalReason || "Normal coverage has not been reported.";
    const parts = b ? [["added", "New bevels"], ["existingBeveled", "Bevel present"], ["existingRounded", "Already rounded"], ["sharp", "Sharp / no bevel added"], ["unsupported", "Unsupported"], ["unknown", "Unreported"]]
      .filter(([key]) => b[key] > 0).map(([key, label]) => `${label}: ${b[key]}`) : [];
    if (b?.radiusWorldCount && b.radiusWorldMin !== null && b.radiusWorldMax !== null) {
      const mm = (value) => (value * 1000).toLocaleString("en", { maximumFractionDigits: 2 });
      parts.push(`World radius: ${mm(b.radiusWorldMin)}${b.radiusWorldMax !== b.radiusWorldMin ? `–${mm(b.radiusWorldMax)}` : ""} mm (${b.radiusWorldCount} uses measured)`);
    }
    dom.bevelCoverage.textContent = b ? `Geometry: ${b.total} uses · ${parts.join(" · ")}` : "Geometry coverage has not been reported.";
    const reasons = [...(n?.reasons || []), ...(b?.reasons || [])].map((entry) => `${entry.reason} (${entry.count})`);
    if (!n?.applied && item.normalReason && !reasons.some((text) => text.startsWith(item.normalReason))) reasons.unshift(item.normalReason);
    dom.coverageReasons.textContent = reasons.join(" · ");
    dom.coverageReasons.hidden = !reasons.length;
  }

  function settingValue(name, value) {
    if (name === "rotation") return `${Math.round(value)}°`;
    return `${value.toFixed(2)}${name === "textureScale" ? "×" : ""}`;
  }

  function syncControls() {
    const item = currentItem();
    const busy = !item || !state.api || state.loading || state.restoring || state.busyMaterial === item.id;
    dom.controls.disabled = busy;
    dom.focus.disabled = busy;
    dom.closeup.disabled = busy;
    dom.light.disabled = busy;
    dom.reset.disabled = busy || typeof state.api?.reset !== "function";
    dom.reset.title = typeof state.api?.reset === "function" ? "Restore this material’s original settings" : "The viewer does not yet support restoring defaults";
    if (!item) return;
    for (const [name, spec] of Object.entries(SETTINGS)) {
      const input = byId(spec.input);
      const supported = item.supports[name];
      input.value = String(item.controls[name]);
      input.disabled = busy || !supported;
      input.setAttribute("aria-valuetext", settingValue(name, item.controls[name]));
      byId(`${spec.input}-value`).value = settingValue(name, item.controls[name]);
      const note = byId(`${spec.input}-note`);
      const text = name === "normalStrength" ? ({ authored: "Authored normal map.", matched: "Normal matched to the color and roughness maps.", fine: "Fine grain normal in the live surface shader." })[item.normalSource]
        : name === "detailStrength" ? "Additional fine grain over the base normal map." : null;
      note.textContent = text || "";
      note.hidden = !supported || !text;
      const row = input.closest(".slider-field");
      row.dataset.supported = String(supported);
      row.hidden = !supported;
    }
    syncPreviewTransform(item);
  }

  function syncPreviewTransform(item) {
    const tileSize = 25 * item.controls.textureScale;
    for (const plane of dom.previews.querySelectorAll(".texture-plane")) {
      // A plane is twice the swatch width, so 25% yields an exact 2 × 2 repeat at 1×.
      plane.style.backgroundSize = `${tileSize}% ${tileSize}%`;
      plane.style.transform = `rotate(${item.controls.rotation}deg)`;
    }
  }

  function clearPreviews() {
    dom.previews.setAttribute("aria-busy", "true");
    for (const name of ["color", "normal", "roughness"]) {
      const swatch = byId(`preview-${name}`);
      const plane = swatch.querySelector(".texture-plane");
      plane.hidden = true;
      plane.style.backgroundImage = "none";
      swatch.style.removeProperty("background-color");
      delete swatch.dataset.flatColor;
      swatch.querySelector(".texture-fallback").hidden = false;
      swatch.querySelector(".texture-fallback").textContent = "Loading…";
      byId(`${name}-caption`).textContent = "Loading…";
      swatch.setAttribute("aria-label", `${name} preview is loading`);
    }
  }

  function paintPreviews(item, previews) {
    const tint = typeof previews.tint === "string" && /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(previews.tint) ? previews.tint : null;
    for (const name of ["color", "normal", "roughness"]) {
      const swatch = byId(`preview-${name}`);
      const plane = swatch.querySelector(".texture-plane");
      const fallback = swatch.querySelector(".texture-fallback");
      const source = previews[name];
      const hasImage = typeof source === "string" && source.startsWith("data:image/");
      const flatColor = name === "color" && !hasImage && tint !== null;
      plane.hidden = !hasImage;
      // Only actual API images are used; there are no stock or preset replacements.
      plane.style.backgroundImage = hasImage ? `url(${JSON.stringify(source)})` : "none";
      fallback.hidden = hasImage;
      const normalCaption = ({ authored: "Authored normal", matched: "Matched normal", fine: "Fine grain normal" })[item.normalSource];
      const uniformRoughness = name === "roughness" && item.supports.roughness && !hasImage;
      fallback.textContent = name === "color" ? "Color" : uniformRoughness ? item.controls.roughness.toFixed(2) : "N/A";
      if (uniformRoughness) { const level = Math.round(item.controls.roughness * 255); swatch.style.backgroundColor = `rgb(${level}, ${level}, ${level})`; }
      swatch.dataset.flatColor = String(flatColor);
      if (flatColor) swatch.style.backgroundColor = tint;
      else if (!uniformRoughness) swatch.style.removeProperty("background-color");
      byId(`${name}-caption`).textContent = hasImage ? name === "normal" ? normalCaption || "Actual normal" : "Actual texture" : flatColor ? tint : uniformRoughness ? "Uniform roughness" : "N/A";
      swatch.setAttribute("aria-label", hasImage ? `${item.label}, actual ${name} texture, repeated and transformed with the other maps`
        : flatColor ? `${item.label}, flat color ${tint}` : uniformRoughness ? `${item.label}, uniform roughness ${item.controls.roughness.toFixed(2)}` : `${item.label}, ${name} not applicable`);
    }
    dom.previews.setAttribute("aria-busy", "false");
    syncPreviewTransform(item);
  }

  async function renderPreviews(item) {
    const ticket = ++state.previewGeneration;
    const generation = state.generation;
    const key = recordKey(state.homeId, item.id);
    clearPreviews();
    try {
      let previews = state.previewCache.get(key);
      if (!previews) {
        await flushUpdates();
        if (generation !== state.generation || ticket !== state.previewGeneration || state.selectedId !== item.id) return;
        previews = await state.api.previews(item.id);
        if (!isObject(previews)) throw new Error("The home did not return material previews.");
        if (generation !== state.generation) return;
        state.previewCache.set(key, previews);
      }
      if (generation !== state.generation || ticket !== state.previewGeneration || state.selectedId !== item.id) return;
      paintPreviews(currentItem(), previews);
    } catch (error) {
      if (generation !== state.generation || ticket !== state.previewGeneration || state.selectedId !== item.id) return;
      paintPreviews(item, {});
      for (const name of ["color", "normal", "roughness"]) byId(`${name}-caption`).textContent = "Unavailable";
      message(dom.materialMessage, `Previews could not load. ${errorText(error)}`, "error");
    }
  }

  function selectMaterial(id) {
    safely(flushUpdates, dom.materialMessage);
    state.selectedId = id;
    state.previewGeneration += 1;
    const home = store.homes[state.homeId];
    if (home.selectedMaterialId !== id) {
      home.selectedMaterialId = id;
      home.updatedAt = now();
      changed();
    }
    message(dom.materialMessage);
    const item = currentItem();
    dom.editor.hidden = !item;
    dom.selectionEmpty.hidden = Boolean(item);
    dom.selectionEmpty.textContent = "The home returned no reviewable materials.";
    renderList();
    if (!item) { syncControls(); return; }
    const record = savedRecord(state.homeId, id) || rememberItem(state.homeId, item);
    renderMetadata(item);
    dom.comment.value = record.comment;
    dom.reviewStatus.value = record.status;
    syncControls();
    safely(() => renderPreviews(item), dom.materialMessage);
  }

  function queueSetting(input) {
    const item = currentItem();
    const name = input.dataset.control;
    const spec = SETTINGS[name];
    if (!item || !state.api || input.disabled || dom.controls.disabled || !spec || !item.supports[name]) return;
    const value = Number(input.value);
    if (!Number.isFinite(value)) return;
    const next = clamp(value, spec);
    item.controls[name] = next;
    const record = savedRecord(state.homeId, item.id) || rememberItem(state.homeId, item);
    record.controls[name] = next;
    if (item.normalSource === "fine" && name === "normalStrength") {
      item.controls.detailStrength = record.controls.detailStrength = clamp(next, SETTINGS.detailStrength);
    }
    touchRecord(record);
    byId(`${spec.input}-value`).value = settingValue(name, next);
    input.setAttribute("aria-valuetext", settingValue(name, next));
    syncPreviewTransform(item);
    message(dom.materialMessage);
    const key = recordKey(state.homeId, item.id);
    if (["normalStrength", "roughness", "detailStrength"].includes(name)) state.previewCache.delete(key);
    const revision = (state.edits.get(key) || 0) + 1;
    state.edits.set(key, revision);
    const previous = state.pending.get(key);
    state.pending.set(key, {
      key, homeId: state.homeId, id: item.id, label: item.label, api: state.api, generation: state.generation,
      revision, patch: { ...previous?.patch, [name]: next },
    });
    clearTimeout(state.updateTimer);
    state.updateTimer = setTimeout(() => safely(flushUpdates, dom.materialMessage), 50);
  }

  function flushUpdates() {
    clearTimeout(state.updateTimer);
    state.updateTimer = null;
    const entries = [...state.pending.values()];
    state.pending.clear();
    if (!entries.length) return state.updateChain;
    state.updateChain = state.updateChain.then(async () => {
      for (const entry of entries) {
        try {
          const result = apiItem(await entry.api.update(entry.id, entry.patch));
          if (result.id !== entry.id) throw new Error("The home updated a different material.");
          if (entry.generation !== state.generation) continue;
          const index = state.items.findIndex((item) => item.id === entry.id);
          if (index < 0) continue;
          if (state.edits.get(entry.key) !== entry.revision) result.controls = { ...state.items[index].controls };
          state.items[index] = result;
          rememberItem(entry.homeId, result);
          saveLocal();
          if (["normalStrength", "roughness", "detailStrength"].some((name) => Object.hasOwn(entry.patch, name))) {
            state.previewCache.delete(entry.key);
            if (state.selectedId === entry.id) {
              clearTimeout(state.previewTimer);
              state.previewTimer = setTimeout(() => {
                if (entry.generation === state.generation && state.selectedId === entry.id && !state.previewCache.has(entry.key)) {
                  safely(() => renderPreviews(currentItem()), dom.materialMessage);
                }
              }, 200);
            }
          }
          if (state.selectedId === entry.id) {
            renderMetadata(result);
            syncControls();
          }
        } catch (error) {
          const text = `${entry.label} could not be updated. ${errorText(error)}`;
          if (entry.generation === state.generation && entry.id === state.selectedId) message(dom.materialMessage, text, "error");
          else message(dom.pageMessage, `${homeLabel(entry.homeId)}: ${text}`, "error");
        }
      }
    }).catch((error) => message(dom.pageMessage, errorText(error), "error"));
    return state.updateChain;
  }

  async function focusMaterial(detail = false) {
    const item = currentItem();
    if (!item || !state.api) return;
    const generation = state.generation;
    const focused = detail ? await state.api.focus(item.id, { detail: true }) : await state.api.focus(item.id);
    if (generation !== state.generation || state.selectedId !== item.id) return;
    message(dom.materialMessage, focused ? "" : "This material could not be focused. Use the home’s camera controls to inspect it.", focused ? "info" : "error");
  }

  async function resetMaterial() {
    const item = currentItem();
    const api = state.api;
    if (!item || typeof api?.reset !== "function") return;
    const generation = state.generation;
    state.busyMaterial = item.id;
    syncControls();
    try {
      await flushUpdates();
      if (generation !== state.generation) return;
      let result = await api.reset(item.id);
      if (!isObject(result) || result.id !== item.id) {
        const inventory = await api.inventory();
        result = Array.isArray(inventory) ? inventory.find((candidate) => candidate.id === item.id) : null;
      }
      const reset = apiItem(result);
      if (generation !== state.generation) return;
      const index = state.items.findIndex((candidate) => candidate.id === item.id);
      if (index >= 0) state.items[index] = reset;
      const record = rememberItem(state.homeId, reset);
      touchRecord(record);
      state.previewCache.delete(recordKey(state.homeId, item.id));
      if (state.selectedId === item.id) {
        renderMetadata(reset);
        await renderPreviews(reset);
        message(dom.materialMessage, "Default material settings restored.");
      }
    } finally {
      if (generation === state.generation) {
        state.busyMaterial = null;
        syncControls();
      }
    }
  }

  function reviewNoteChanged() {
    const item = currentItem();
    if (!item) return;
    const record = savedRecord(state.homeId, item.id) || rememberItem(state.homeId, item);
    record.comment = dom.comment.value;
    record.status = STATUSES.includes(dom.reviewStatus.value) ? dom.reviewStatus.value : "Draft";
    touchRecord(record);
  }

  async function exportReview() {
    await serverLoad;
    await flushUpdates();
    saveLocal();
    const blob = new Blob([`${JSON.stringify(snapshot(), null, 2)}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    try {
      link.href = url;
      link.download = `featured-home-material-review-${now().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      message(dom.pageMessage, "Exported all five homes’ saved material records and review notes.");
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  async function importReview(file) {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) throw new Error("Choose a material-review JSON file smaller than 10 MB.");
    let imported;
    try { imported = validateReview(JSON.parse((await file.text()).replace(/^\uFEFF/, ""))); }
    catch (error) { throw new Error(`Review was not imported. ${errorText(error)}`); }
    await serverLoad;
    await flushUpdates();
    const timestamp = now();
    for (const home of HOMES) {
      for (const record of Object.values(imported.homes[home.id].materials)) record.updatedAt = timestamp;
      imported.homes[home.id].updatedAt = timestamp;
    }
    const count = mergeReview(imported, true);
    changed();
    saveLocal();
    const generation = state.generation;
    if (state.api && !state.loading) {
      state.restoring = true;
      dom.home.disabled = true;
      syncControls();
      try {
        const restored = await restoreInventory(state.api, state.items, state.homeId, generation);
        if (restored && generation === state.generation) {
          state.items = restored;
          state.previewCache.clear();
          const selected = store.homes[state.homeId].selectedMaterialId;
          selectMaterial(restored.some((item) => item.id === selected) ? selected : state.selectedId);
        }
      } finally {
        state.restoring = false;
        dom.home.disabled = false;
        syncControls();
      }
    }
    changed();
    saveLocal();
    message(dom.pageMessage, `Imported ${count.toLocaleString()} material ${count === 1 ? "record" : "records"}. Settings for the other homes will apply when you open them.`);
  }

  dom.home.addEventListener("change", () => safely(() => loadHome(dom.home.value)));
  dom.retry.addEventListener("click", () => safely(() => loadHome(state.homeId)));
  dom.search.addEventListener("input", renderList);
  dom.filter.addEventListener("change", renderList);
  dom.list.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("button[data-material-id]") : null;
    if (button) selectMaterial(button.dataset.materialId);
  });
  dom.controls.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement) queueSetting(event.target);
  });
  dom.focus.addEventListener("click", () => safely(() => focusMaterial(), dom.materialMessage));
  dom.closeup.addEventListener("click", () => safely(() => focusMaterial(true), dom.materialMessage));
  dom.light.addEventListener("click", () => safely(async () => {
    if (!state.api || typeof state.api.setInspectionLighting !== "function") return;
    state.inspectionLighting = await state.api.setInspectionLighting(!state.inspectionLighting) === true;
    dom.light.setAttribute("aria-pressed", String(state.inspectionLighting));
  }, dom.materialMessage));
  byId("overview-home").addEventListener("click", () => {
    dom.frame.contentWindow?.__houseViewer?.control?.exitFly();
  });
  dom.reset.addEventListener("click", () => safely(resetMaterial, dom.materialMessage));
  dom.comment.addEventListener("input", reviewNoteChanged);
  dom.reviewStatus.addEventListener("change", () => { reviewNoteChanged(); renderList(); });
  dom.save.addEventListener("click", () => safely(() => saveServer(true)));
  dom.export.addEventListener("click", () => safely(exportReview));
  dom.import.addEventListener("click", () => dom.file.click());
  dom.file.addEventListener("change", () => {
    const file = dom.file.files?.[0];
    safely(async () => {
      try { await importReview(file); }
      finally { dom.file.value = ""; }
    });
  });
  window.addEventListener("pagehide", saveLocal);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    saveLocal();
    safely(flushUpdates);
    if (server.initialized && server.available === true) safely(() => saveServer(false));
  });

  readLocal();
  renderSaveStatus();
  const serverLoad = loadServer();
  const query = new URLSearchParams(location.search);
  const requestedHome = query.get("home") || query.get("house");
  safely(() => loadHome(HOMES.some((home) => home.id === requestedHome) ? requestedHome : HOMES[0].id));
})();
