/*
 * Isolated model review. No Sculta evaluation, application build, public model swap or server write.
 * Native home and isolated studio take turns in the existing iframe: no second viewport.
 *
 * Draft manifest: assets/models/home-sculta/manifest.json
 * { schemaVersion: 1, generationStatus: 'awaiting-request',
 *   homes: ['lakecabin', 'mesamariposa'], models: [
 *     { id, type, source: 'assets/models/home-sculta/NAME.sculta', roles: ['prefix'],
 *       dimensions: { w, d, h }, budgets: { trianglesMax, drawCallsMax }, status: 'source-ready' }
 *   ] }
 * Future artifact manifest: reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json
 * { schemaVersion: 1, status: 'generated', models: [{ id, type, status: 'generated', file: 'reference/design/…/generated/id.glb',
 *   sourceSha, measured: { triangles, drawCalls, geometryBytes, boundsNative },
 *   strict: { watertight: true, nonManifoldEdges: 0 } }] }
 * An after review/download is enabled only after an explicit saved-file check verifies the current
 * source hash, strict-check report and actual GLB container/triangle count. This is not a
 * material, UV, placement or performance validation. No performance results are inferred.
 * A future viewport adapter must apply Rx(+90°) ONCE to the Sculta GLB for source Y-up.
 */
(() => {
  "use strict";
  if (location.protocol === "file:") return;

  const STORAGE_KEY = "ci.home-model-review.v1";
  const SCHEMA = "ci.home-model-review";
  const VERSION = 1;
  const MAX_JSON_BYTES = 1024 * 1024;
  const MAX_GLB_BYTES = 16 * 1024 * 1024;
  const MAX_SOURCE_BYTES = 512 * 1024;
  const STATUSES = ["Draft", "Needs changes", "Approved"];
  const HOMES = [
    { id: "lakecabin", label: "Lake Cabin" },
    { id: "mesamariposa", label: "Villa Mesa Mariposa" },
    { id: "aurora", label: "Aurora Villa" },
    { id: "seraphine", label: "Winthrop Farmhouse" },
    { id: "studio-loft", label: "Warehouse Loft" },
  ];
  const BOTH = HOMES.map(home => home.id);
  const ASSETS = [
    { type: "trestle-table", label: "Trestle table", homes: BOTH, goal: "Refine the tabletop edge and trestle joints while preserving the wood grain." },
    { type: "ladderback-chair", label: "Ladderback chair", homes: BOTH, goal: "Round the rails and seat edge; keep the back, seat and legs clear of one another." },
    { type: "rocking-chair", label: "Rocking chair", homes: BOTH, goal: "Smooth the rocker profile and arm joins without changing floor contact or placement." },
    { type: "nesting-tables", label: "Nesting tables", homes: BOTH, goal: "Give the nested tops clean rims, believable thickness and clear leg joints." },
    { type: "round-coffee-table", label: "Round coffee table", homes: BOTH, goal: "Improve the circular rim and edge highlights with a restrained segment budget." },
    { type: "barrel-chair", label: "Barrel chair", homes: ["lakecabin"], goal: "Soften the curved back and cushion transitions while keeping the fabric scale." },
    { type: "mission-armchair", label: "Mission armchair", homes: ["mesamariposa"], goal: "Refine the timber arm ends, back rails and cushion clearance." },
    { type: "rattan-armchair", label: "Rattan armchair", homes: ["mesamariposa"], goal: "Improve the curved frame and seat joins without modelling every woven strand." },
    { type: "bird-of-paradise", label: "Bird of paradise", homes: BOTH, goal: "Review a turned pot and separate soil; keep the original seeded leaves and stalks." },
    { type: "sleigh-bed", label: "Sleigh bed", homes: ["lakecabin"], goal: "Refine the curved ends and bed rails; preserve the bedding and mattress clearance." },
    { type: "canopy-bed", label: "Canopy bed", homes: ["mesamariposa"], goal: "Refine post and rail joints; keep the bedding, curtain and story clearances." },
  ];
  const SITE = new URL("../../../", document.baseURI);
  const RUNTIME = new URL(new URLSearchParams(location.search).get("site") || SITE.href, location.href);
  if (RUNTIME.origin !== location.origin || RUNTIME.search || RUNTIME.hash || !RUNTIME.pathname.endsWith("/")) return;
  const DRAFT_PATH = "assets/models/home-sculta/manifest.json";
  const GENERATED_PATH = "reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json";
  const PERFORMANCE_PATH = "reference/design/home-sculta-pilot-2026-12-21/performance.json";
  const ALLOWED_ROOTS = ["assets/models/home-sculta/", "reference/design/home-sculta-pilot-2026-12-21/"];
  const byId = id => document.getElementById(id);
  const dom = {
    workspace: byId("review-workspace"), materialsButton: byId("materials-pane-button"), modelsButton: byId("models-pane-button"),
    catalogue: byId("models-catalogue"), inspector: byId("models-inspector"), home: byId("model-home-select"),
    asset: byId("model-asset-select"), list: byId("model-list"), total: byId("model-total"),
    instance: byId("model-instance-select"), studioLink: byId("model-studio-link"), download: byId("model-download"),
    title: byId("model-title"), goal: byId("model-goal"), sourceState: byId("model-source-state"),
    sourcePath: byId("model-source-path"), sourceLink: byId("model-source-link"),
    generation: byId("model-generation-state"), manifestState: byId("model-manifest-state"),
    refresh: byId("refresh-model-manifest"), before: byId("model-before"), after: byId("model-after"),
    materials: byId("model-materials"), artifactState: byId("model-artifact-state"),
    dimensions: byId("model-dimensions"), budgets: byId("model-budget-targets"),
    comment: byId("model-comment"), status: byId("model-review-status"),
    save: byId("save-model-review"), export: byId("export-model-review"), import: byId("import-model-review"),
    file: byId("import-model-file"), saveStatus: byId("model-save-status"), message: byId("model-page-message"),
    materialHome: byId("home-select"), frame: byId("home-frame"),
  };
  if (Object.values(dom).some(element => !element)) return;
  const state = {
    pane: "materials", home: "lakecabin", type: "trestle-table", instance: 0, loaded: false, dirty: false,
    storageBlocked: false, saveTimer: null, controller: null, request: 0,
    manifest: null, generated: new Map(), artifact: null, audit: null,
    studioActive: false, studioReload: false, studioRequest: 0, cancelStudioWait: null, studioMeasurements: new Map(), queuedStudio: null,
  };
  let store = emptyReview();
  const now = () => new Date().toISOString();
  const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const homeExists = id => HOMES.some(home => home.id === id);
  const homeLabel = id => HOMES.find(home => home.id === id)?.label || id;
  const assetsFor = home => ASSETS.filter(asset => state.manifest ? state.manifest.models.some(model => model.type === asset.type && model.instances[home]?.length) : asset.homes.includes(home));
  const assetFor = type => ASSETS.find(asset => asset.type === type);
  const selectedAsset = () => assetFor(state.type);
  const selectedSource = () => state.manifest?.models.find(model => model.type === state.type);
  const selectionKey = () => `${state.home}/${state.type}/${state.instance}`;
  function selectedEntry() {
    const source = selectedSource(), base = state.generated.get(state.type), item = source?.instances[state.home]?.[state.instance];
    if (!source || !base || !item) return null;
    const params = Object.fromEntries(Object.entries(source.params).map(([key, spec]) => [key, item[key] ?? spec.default]));
    const matches = values => Object.entries(params).every(([key, value]) => Number.isFinite(values[key]) && Math.abs(value - values[key]) < 1e-8);
    const defaults = Object.fromEntries(Object.entries(source.params).map(([key, spec]) => [key, spec.default]));
    return matches(defaults) ? base : base.variants.find(variant => (!variant.homes || variant.homes.includes(state.home)) && matches(variant.params)) || null;
  }
  const integer = (value, max = 1_000_000_000) => Number.isSafeInteger(value) && value >= 0 && value <= max;
  const timestamp = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value) && Number.isFinite(Date.parse(value));
  const errorText = error => error instanceof Error ? error.message : "The operation could not be completed.";

  function message(text = "", error = false) {
    dom.message.textContent = text;
    dom.message.dataset.tone = error ? "error" : "info";
    dom.message.hidden = !text;
  }

  function emptyReview() {
    const homes = Object.create(null);
    for (const home of HOMES) homes[home.id] = { selectedModelId: null, updatedAt: null, models: Object.create(null) };
    return { schema: SCHEMA, version: VERSION, updatedAt: null, homes };
  }

  function validDate(value) {
    if (value === null || timestamp(value)) return value;
    throw Error("The model review contains an invalid date.");
  }

  // Texture files, other homes, unknown asset IDs and arbitrary fields cannot enter model storage.
  function validateReview(raw) {
    if (!object(raw) || raw.schema !== SCHEMA || raw.version !== VERSION || !object(raw.homes)) {
      throw Error("Choose a model-review JSON exported from this page (version 1). Texture reviews use the Materials section.");
    }
    const result = emptyReview();
    result.updatedAt = validDate(raw.updatedAt);
    if (Object.keys(raw.homes).some(id => !homeExists(id))) throw Error("Model reviews are limited to the five featured homes.");
    for (const home of HOMES) {
      if (!Object.hasOwn(raw.homes, home.id)) continue;
      const source = raw.homes[home.id], destination = result.homes[home.id];
      if (!object(source) || !object(source.models)) throw Error(`Invalid model records for ${home.label}.`);
      const allowed = ASSETS.map(asset => asset.type);
      if (Object.keys(source.models).some(type => !allowed.includes(type))) throw Error(`Unrecognised model in ${home.label}.`);
      if (source.selectedModelId !== null && !allowed.includes(source.selectedModelId)) throw Error("The selected model is not in this home.");
      destination.selectedModelId = source.selectedModelId;
      destination.updatedAt = validDate(source.updatedAt);
      for (const [type, record] of Object.entries(source.models)) {
        if (!object(record) || record.id !== type || !STATUSES.includes(record.status)
          || typeof record.comment !== "string" || record.comment.length > 20_000) throw Error(`Invalid note or status for ${type}.`);
        destination.models[type] = { id: type, comment: record.comment, status: record.status, updatedAt: validDate(record.updatedAt) };
      }
    }
    return result;
  }

  function mergeReview(destination, incoming) {
    let count = 0;
    for (const home of HOMES) {
      const to = destination.homes[home.id], from = incoming.homes[home.id];
      for (const [type, record] of Object.entries(from.models)) {
        const previous = to.models[type];
        if (!previous || (Date.parse(record.updatedAt) || 0) > (Date.parse(previous.updatedAt) || 0)) {
          to.models[type] = { ...record };
          count += 1;
        }
      }
      if ((Date.parse(from.updatedAt) || 0) > (Date.parse(to.updatedAt) || 0)) {
        to.selectedModelId = from.selectedModelId;
        to.updatedAt = from.updatedAt;
      }
    }
    if ((Date.parse(incoming.updatedAt) || 0) > (Date.parse(destination.updatedAt) || 0)) destination.updatedAt = incoming.updatedAt;
    return count;
  }

  function snapshot() {
    return { ...store, exportedAt: now() };
  }

  function saveStatus(text) {
    dom.saveStatus.textContent = text;
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) store = validateReview(JSON.parse(raw));
      saveStatus(raw ? "Saved model notes loaded · texture comments use separate storage" : "Model notes save in this browser · separate from texture comments");
    } catch {
      state.storageBlocked = true;
      saveStatus("Saved model notes could not be read. Existing storage is untouched; export any new notes as JSON.");
    }
  }

  function saveLocal() {
    clearTimeout(state.saveTimer);
    state.saveTimer = null;
    if (state.storageBlocked) {
      saveStatus("Browser storage could not be read. Export your model notes; existing storage is untouched.");
      return false;
    }
    try {
      // Merge newer notes from another tab before writing ONLY the model-review key.
      const previous = localStorage.getItem(STORAGE_KEY);
      if (previous) mergeReview(store, validateReview(JSON.parse(previous)));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
      state.dirty = false;
      saveStatus("Model notes saved in this browser · use Export model JSON for a file copy");
      return true;
    } catch {
      saveStatus("Model notes could not be saved in this browser. Export JSON to keep a file copy.");
      return false;
    }
  }

  function recordChanged() {
    const time = now(), home = store.homes[state.home];
    home.models[state.type] = { id: state.type, status: dom.status.value, comment: dom.comment.value, updatedAt: time };
    home.selectedModelId = state.type;
    home.updatedAt = time;
    store.updatedAt = time;
    state.dirty = true;
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveLocal, 300);
    saveStatus("Saving model notes in this browser…");
    renderList();
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportReview() {
    const validated = validateReview(store);
    download(new Blob([JSON.stringify({ ...validated, exportedAt: now() }, null, 2) + "\n"], { type: "application/json" }), `home-model-review-${now().slice(0, 10)}.json`);
  }

  async function importReview(file) {
    if (!file) return;
    if (!file.size || file.size > MAX_JSON_BYTES) throw Error("Choose a model-review JSON file under 1 MiB.");
    const incoming = validateReview(JSON.parse(await file.text()));
    const count = mergeReview(store, incoming); // Validate the entire file before touching notes.
    state.dirty = count > 0 || state.dirty;
    if (state.dirty) saveLocal();
    renderList();
    renderDetails();
    message(`Imported ${count} newer model ${count === 1 ? "note" : "notes"}. Existing newer notes were kept. Texture comments were not accessed.`);
  }

  // Only reviewed, same-origin static files under these two directories can be read.
  function fileURL(path, extension) {
    if (typeof path !== "string" || path.length > 400 || !/^[a-zA-Z0-9._/-]+$/.test(path)
      || path.split("/").some(part => !part || part === "." || part === "..")
      || !ALLOWED_ROOTS.some(prefix => path.startsWith(prefix)) || !path.endsWith(extension)) {
      throw Error("A model file path is outside the approved review directories.");
    }
    const url = new URL(path, SITE);
    if (url.origin !== location.origin || url.search || url.hash || !url.pathname.startsWith(SITE.pathname)) throw Error("Model files must use this review’s origin.");
    return url;
  }

  async function readFile(url, limit, signal, optional = false) {
    const response = await fetch(url, { credentials: "same-origin", cache: "no-store", redirect: "error", signal });
    if (optional && response.status === 404) return null;
    if (!response.ok) throw Error(`Saved model file returned HTTP ${response.status}.`);
    const length = Number(response.headers.get("Content-Length"));
    if (Number.isFinite(length) && length > limit) throw Error("A model review file exceeds its size limit.");
    if (!response.body) throw Error("The saved file has no readable body.");
    const reader = response.body.getReader(), chunks = [];
    let size = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > limit) { await reader.cancel(); throw Error("A model review file exceeds its size limit."); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return bytes;
  }

  async function readJSON(path, signal) {
    const bytes = await readFile(fileURL(path, ".json"), MAX_JSON_BYTES, signal, true);
    return bytes ? JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) : null;
  }

  function validateDraft(raw) {
    if (raw === null) return null;
    if (!object(raw) || raw.schemaVersion !== 1 || !["awaiting-request", "generated", "isolated-generated"].includes(raw.generationStatus)
      || !Array.isArray(raw.homes) || raw.homes.length < 2 || raw.homes.length > HOMES.length || new Set(raw.homes).size !== raw.homes.length
      || raw.homes.some(id => !homeExists(id)) || !Array.isArray(raw.models) || raw.models.length > ASSETS.length) {
      throw Error("The draft model manifest does not match the featured-home review contract.");
    }
    const ids = new Set(), types = new Set();
    const models = raw.models.map(model => {
      if (!object(model) || typeof model.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,95}$/.test(model.id)
        || !assetFor(model.type) || ids.has(model.id) || types.has(model.type)
        || !["source-ready", "draft"].includes(model.status)) throw Error("The draft manifest contains an invalid or repeated model.");
      fileURL(model.source, ".sculta");
      if (!Array.isArray(model.roles) || !model.roles.length || model.roles.length > 64
        || model.roles.some(role => typeof role !== "string" || !role.trim() || role.length > 160)) throw Error("A model has invalid material role prefixes.");
      const d = model.dimensions, b = model.budgets;
      if (!object(d) || ![d.w, d.d, d.h].every(value => typeof value === "number" && Number.isFinite(value) && value > 0 && value < 25)
        || !object(b) || !integer(b.trianglesMax, 1_000_000) || !b.trianglesMax || !integer(b.drawCallsMax, 256) || !b.drawCallsMax) throw Error("A model has invalid dimensions or geometry targets.");
      const params = Object.create(null), instances = Object.create(null);
      if (model.params !== undefined && !object(model.params)) throw Error("Invalid model parameter defaults.");
      for (const [name, spec] of Object.entries(model.params || {})) {
        const compact=name==='compact'&&model.type==='nesting-tables'&&spec?.internal===true&&[0,1].includes(spec.default);
        if (!compact&&(!["w", "d", "h", "r"].includes(name) || !object(spec) || !Number.isFinite(spec.default) || spec.default <= 0 || spec.default >= 25)) throw Error("Invalid dimensional parameter default.");
        params[name] = { default: spec.default };
      }
      if (model.instances !== undefined && (!object(model.instances) || Object.keys(model.instances).some(home => !homeExists(home)))) throw Error("Invalid model placement homes.");
      for (const home of HOMES) {
        const list = model.instances?.[home.id] || [];
        if (!Array.isArray(list) || list.length > 128) throw Error("Invalid model placements.");
        instances[home.id] = list.map(item => {
          if (!object(item) || typeof item.room !== "string" || !item.room.trim() || item.room.length > 160) throw Error("Invalid placement room.");
          const result = { room: item.room };
          for (const name of Object.keys(params)) if (item[name] !== undefined) {
            if (name==='compact'?![0,1].includes(item[name]):!Number.isFinite(item[name]) || item[name] <= 0 || item[name] >= 25) throw Error("Invalid placement dimensions.");
            result[name] = item[name];
          }
          return result;
        });
      }
      ids.add(model.id); types.add(model.type);
      return { id: model.id, type: model.type, source: model.source, roles: [...model.roles],
        params, instances, dimensions: { w: d.w, d: d.d, h: d.h }, budgets: { trianglesMax: b.trianglesMax, drawCallsMax: b.drawCallsMax }, status: model.status };
    });
    return { generationStatus: raw.generationStatus, models };
  }

  function validateGenerated(raw) {
    if (raw === null) return new Map();
    if (!object(raw) || raw.schemaVersion !== 1 || !["not-generated", "generated"].includes(raw.status)
      || !Array.isArray(raw.models) || raw.models.length > ASSETS.length) throw Error("The generated model manifest has invalid models.");
    if (raw.status === "not-generated") {
      if (raw.models.length) throw Error("A not-generated manifest must not list generated models.");
      return new Map();
    }
    const result = new Map();
    for (const entry of raw.models) {
      if (!object(entry) || typeof entry.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,95}$/.test(entry.id)
        || !assetFor(entry.type) || entry.status !== "generated" || result.has(entry.type)
        || typeof entry.sourceSha !== "string" || !/^[a-f0-9]{64}$/i.test(entry.sourceSha)) throw Error("A generated model entry is invalid or repeated.");
      const readEntry = source => {
        fileURL(source.file, ".glb");
        const m = source.measured, s = source.strict;
        if (!object(m) || !integer(m.triangles, 1_000_000) || !m.triangles || !integer(m.drawCalls, 256) || !m.drawCalls
          || !integer(m.geometryBytes, MAX_GLB_BYTES) || !m.geometryBytes || !object(s)
          || s.watertight !== true || s.nonManifoldEdges !== 0 || typeof source.sourceSha !== "string" || !/^[a-f0-9]{64}$/i.test(source.sourceSha)) throw Error("A generated model is missing its measurements or a passing strict-geometry report.");
        return { id: source.id, baseId: entry.id, type: entry.type, file: source.file, sourceSha: source.sourceSha.toLowerCase(),
          measured: { triangles: m.triangles, drawCalls: m.drawCalls, geometryBytes: m.geometryBytes } };
      };
      if (entry.variants !== undefined && (!Array.isArray(entry.variants) || entry.variants.length > 32)) throw Error("Invalid model variant list.");
      const seen = new Set();
      const variants = (entry.variants || []).map(variant => {
        if (!object(variant) || typeof variant.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,95}$/.test(variant.id) || seen.has(variant.id)
          || (variant.type !== undefined && variant.type !== entry.type) || !object(variant.params)
          || Object.entries(variant.params).some(([key, value]) => key==='compact'?entry.type!=='nesting-tables'||![0,1].includes(value):!["w", "d", "h", "r"].includes(key) || !Number.isFinite(value) || value <= 0 || value >= 25)
          || (variant.homes !== undefined && (!Array.isArray(variant.homes) || variant.homes.length > HOMES.length || variant.homes.some(home => !homeExists(home))))) throw Error("Invalid exact-size variant.");
        seen.add(variant.id);
        return { ...readEntry(variant), params: { ...variant.params }, homes: variant.homes ? [...variant.homes] : null };
      });
      result.set(entry.type, { ...readEntry(entry), variants });
    }
    return result;
  }

  function clearArtifact() {
    state.artifact = null;
  }

  // Header/chunk checks and triangle counts do not instantiate a GLTFLoader or renderer.
  function checkGLB(bytes, expectedTriangles) {
    if (bytes.byteLength < 28) throw Error("The generated GLB is incomplete.");
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2
      || view.getUint32(8, true) !== bytes.byteLength) throw Error("The generated file is not a complete GLB 2 container.");
    let cursor = 12, document = null, binary = false;
    while (cursor + 8 <= bytes.byteLength) {
      const length = view.getUint32(cursor, true), type = view.getUint32(cursor + 4, true);
      cursor += 8;
      if (length % 4 || cursor + length > bytes.byteLength) throw Error("The generated GLB has an invalid chunk.");
      if (type === 0x4e4f534a) {
        if (document) throw Error("The generated GLB has repeated JSON chunks.");
        document = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(cursor, cursor + length)).trim());
      }
      if (type === 0x004e4942) binary = true;
      cursor += length;
    }
    if (cursor !== bytes.byteLength || !object(document) || document.asset?.version !== "2.0" || !binary
      || !Array.isArray(document.meshes) || !document.meshes.length || document.meshes.length > 256
      || !Array.isArray(document.accessors) || !Array.isArray(document.buffers)
      || document.buffers.length !== 1 || document.buffers.some(buffer => buffer.uri)
      || (Array.isArray(document.images) && document.images.length)
      || (Array.isArray(document.textures) && document.textures.length)
      || (Array.isArray(document.extensionsRequired) && document.extensionsRequired.length)) throw Error("The GLB must contain plain, embedded geometry without extra textures or required extensions.");
    let triangles = 0;
    for (const mesh of document.meshes) {
      if (!Array.isArray(mesh.primitives) || !mesh.primitives.length || mesh.primitives.length > 256) throw Error("Invalid GLB mesh primitives.");
      for (const primitive of mesh.primitives) {
        const position = document.accessors[primitive.attributes?.POSITION];
        const index = primitive.indices === undefined ? position : document.accessors[primitive.indices];
        if ((primitive.mode ?? 4) !== 4 || !object(position) || position.type !== "VEC3" || position.componentType !== 5126
          || !integer(position.count, 1_000_000) || !position.count || !object(index)
          || !integer(index.count, 3_000_000) || index.count % 3) throw Error("The GLB has unsupported triangle geometry.");
        triangles += index.count / 3;
      }
    }
    if (triangles !== expectedTriangles) throw Error("The generated triangle count does not match the saved geometry report.");
  }

  async function verifyArtifact(signal, request) {
    const source = selectedSource(), entry = selectedEntry();
    if (!source || !entry) return;
    if (source.id !== entry.baseId) throw Error("The generated model ID does not match the current source manifest.");
    if (!window.crypto?.subtle) throw Error("Source-hash verification needs localhost or HTTPS.");
    dom.artifactState.textContent = "Checking the saved source hash and GLB file…";
    const sourceBytes = await readFile(fileURL(source.source, ".sculta"), MAX_SOURCE_BYTES, signal);
    const digest = await crypto.subtle.digest("SHA-256", sourceBytes);
    const sha = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
    if (sha !== entry.sourceSha) throw Error("The generated GLB is stale: its source hash does not match the current Sculta file.");
    const bytes = await readFile(fileURL(entry.file, ".glb"), MAX_GLB_BYTES, signal);
    checkGLB(bytes, entry.measured.triangles);
    if (signal.aborted || request !== state.request) return;
    state.artifact = { key: selectionKey(), id: entry.id, type: source.type, blob: new Blob([bytes], { type: "model/gltf-binary" }), measured: entry.measured };
  }

  async function loadManifest(verify = false) {
    state.controller?.abort();
    clearArtifact();
    // A refreshed export must not inherit an earlier file's measurements or cached studio geometry.
    state.studioMeasurements.clear(); state.studioReload = true;
    const controller = new AbortController(), request = ++state.request;
    state.controller = controller;
    dom.refresh.disabled = true;
    renderDetails();
    dom.manifestState.textContent = "Reading saved draft and generated-file metadata. No generation will run.";
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const [draft, generated] = await Promise.all([readJSON(DRAFT_PATH, controller.signal), readJSON(GENERATED_PATH, controller.signal)]);
      const manifest = validateDraft(draft), entries = validateGenerated(generated);
      if (controller.signal.aborted || request !== state.request) return;
      state.manifest = manifest;
      state.generated = entries;
      try {
        const audit=await readJSON(PERFORMANCE_PATH,controller.signal);
        state.audit=object(audit)&&[1,2].includes(audit.schemaVersion)&&audit.status==="passed"&&Array.isArray(audit.rows)?audit:null;
      }catch{state.audit=null;}
      state.loaded = true;
      renderList(); renderDetails();
      if (verify) await verifyArtifact(controller.signal, request);
      if (controller.signal.aborted || request !== state.request) return;
      renderDetails();
      message();
    } catch (error) {
      if (request !== state.request || state.pane !== "models") return;
      clearArtifact();
      state.manifest = null;
      state.generated = new Map();
      renderList();
      renderDetails();
      message(controller.signal.aborted ? "Saved-file check timed out. Generation remains held; try checking again." : errorText(error), true);
    } finally {
      clearTimeout(timeout);
      if (request === state.request) { dom.refresh.disabled = false; state.controller = null; }
    }
  }

  function renderList() {
    const assets = assetsFor(state.home);
    dom.total.textContent = `${assets.length} types in ${homeLabel(state.home)}`;
    dom.asset.replaceChildren(...assets.map(asset => new Option(asset.label, asset.type)));
    dom.asset.value = state.type;
    const fragment = document.createDocumentFragment();
    for (const asset of assets) {
      const li = document.createElement("li"), button = document.createElement("button");
      button.type = "button";
      button.className = "material-row";
      button.dataset.modelType = asset.type;
      button.setAttribute("aria-current", String(state.type === asset.type));
      const name = document.createElement("span"), meta = document.createElement("span"), status = document.createElement("span");
      name.className = "material-name";
      name.textContent = asset.label;
      meta.className = "material-meta";
      const source = state.manifest?.models.find(model => model.type === asset.type);
      meta.textContent = source?.status === "source-ready" ? "Source ready · geometry not applied" : source ? "Draft source listed · not applied" : "Source draft · awaiting inventory";
      status.className = "material-review-state";
      status.textContent = store.homes[state.home].models[asset.type]?.status || "Draft";
      status.dataset.status = status.textContent;
      button.append(name, meta, status); li.append(button); fragment.append(li);
    }
    dom.list.replaceChildren(fragment);
  }

  function renderDetails() {
    const asset = selectedAsset(), source = selectedSource();
    const record = store.homes[state.home].models[state.type];
    const placements = source?.instances[state.home] || [];
    if (!placements[state.instance]) state.instance = 0;
    const generated = selectedEntry();
    const checked = state.artifact?.key === selectionKey() ? state.artifact : null;
    dom.instance.replaceChildren(...(placements.length ? placements.map((item, i) => new Option(`${i + 1} · ${item.room}`, String(i))) : [new Option("Awaiting inventory", "0")]));
    dom.instance.value = String(state.instance);
    dom.instance.disabled = !placements.length;
    const measurements = state.studioMeasurements.get(selectionKey()) || {};
    dom.title.textContent = asset.label;
    dom.goal.textContent = asset.goal;
    dom.comment.value = record?.comment || "";
    dom.status.value = record?.status || "Draft";
    dom.sourceState.textContent = source?.status === "source-ready" ? "Source ready · isolated home preview" : source ? "Draft source listed" : "Draft · awaiting source inventory";
    dom.sourcePath.textContent = source?.source || "Source path awaits the draft manifest.";
    dom.sourceLink.hidden = !source;
    dom.sourceLink.removeAttribute("href");
    if (source) dom.sourceLink.href = fileURL(source.source, ".sculta").href;
    const count = state.manifest?.models.length || 0;
    dom.generation.textContent = "Isolated review only";
    dom.manifestState.textContent = state.manifest
      ? `${count} source types · ${state.generated.size} base exports listed. Exact-size variants are selected per placement. Website builds remain held.`
      : "The draft inventory is not yet available. This page never runs generation or a website build.";
    const params = source ? Object.entries(source.params).map(([key, spec]) => key==='compact'?((placements[state.instance]?.[key]??spec.default)?'Compact nesting layout':'Standard nesting layout'):`${key} = ${placements[state.instance]?.[key] ?? spec.default} m`) : [];
    dom.dimensions.textContent = source
      ? `${params.length ? `This placement: ${params.join(", ")}. ` : ""}Source reference (W × D × H): ${[source.dimensions.w, source.dimensions.d, source.dimensions.h].map(value => value.toLocaleString("en", { maximumFractionDigits: 4 })).join(" × ")} m. No GLB stretching.`
      : "Source dimensions: awaiting manifest. Units: metres.";
    dom.budgets.textContent = source
      ? `Sculta parts target: at most ${source.budgets.trianglesMax.toLocaleString("en")} triangles and ${source.budgets.drawCallsMax} material groups. Whole-model measurements include retained bedding or foliage.`
      : "Targets, not results: no extra textures; aim for no increase in draw calls or frame time.";
    dom.after.disabled = !checked;
    dom.download.disabled = !checked;
    dom.before.disabled = !source || !placements.length;
    dom.studioLink.hidden = !source || !placements.length;
    dom.studioLink.removeAttribute("href");
    if (source && placements.length) dom.studioLink.href = studioURL(checked ? "sculta" : "native").href;
    dom.artifactState.textContent = checked
      ? `${checked.id}: saved source hash, strict geometry and triangle count checked. Native materials retained. See the impact table for visual, bounds, interaction and performance checks.`
      : generated ? "Exact-size after file listed, not checked. Choose Check saved files to unlock the comparison. Visual and performance audits are pending."
        : "No matching exact-size export is listed for this placement. Before remains available; the GLB will not be stretched.";
    for (const [suffix, key] of [["triangles", "triangles"], ["calls", "drawCalls"], ["bytes", "geometryBytes"]]) {
      byId(`model-before-${suffix}`).textContent = measurements.native ? measurements.native[key].toLocaleString("en") : "Not measured";
      byId(`model-after-${suffix}`).textContent = measurements.sculta ? measurements.sculta[key].toLocaleString("en") : "Awaiting review";
    }
    const audited=state.audit?.rows.filter(row=>row.home===state.home&&row.type===state.type&&row.instance===state.instance&&(row.currentSourceSha||row.sourceSha)===generated?.sourceSha)||[];
    for(const profile of ["desktop","mobile"]){
      const row=audited.find(row=>row.profile===profile),element=byId(`model-${profile}-performance`);
      const median=(version,kind)=>{const t=row?.timing?.[version],v=kind==='gpu'?(t?.gpuElapsedMs?.median??t?.gpuMedianMs):(t?.cpuSubmissionMs?.median??t?.cpuMedianMs);return Number.isFinite(v)?v.toFixed(3):"n/a";};
      element.textContent=row?`GPU ${median('native','gpu')} → ${median('sculta','gpu')} ms · CPU ${median('native','cpu')} → ${median('sculta','cpu')} ms`:(state.audit?"Timing tested on placement 1":"Awaiting matched audit");
    }
    const saved=audited[0];
    if(saved)for(const [suffix,key]of [["triangles","triangles"],["calls","drawCalls"],["bytes","geometryBytes"]])for(const [label,version]of [["before","native"],["after","sculta"]]){
      if(!measurements[version])byId(`model-${label}-${suffix}`).textContent=saved.geometry[version][key].toLocaleString("en");
    }
    const scenes=state.audit?.sceneEvidence?.rows?.filter(row=>row.home===state.home)||[];
    const homeChecked=scenes.length===2&&scenes.every(row=>row.matchedSceneChecksVerified&&row.timingMeasured&&row.recordedInteractionsVerified&&row.houseSourceHashMatches);
    byId("model-speed-change").textContent=saved?`${saved.timingObservation||saved.decision} · isolated asset timing; mobile emulated. ${homeChecked?'Desktop and mobile home checks recorded.':'See the impact table for home checks.'} Website builds held.`:"No whole-home speed claim · website builds held";
  }

  function selectAsset(type) {
    if (!assetsFor(state.home).some(asset => asset.type === type)) return;
    state.controller?.abort(); state.request += 1; dom.refresh.disabled = false;
    clearArtifact();
    state.type = type;
    state.instance = 0;
    renderList(); renderDetails();
    if (state.studioActive) void openStudio("native");
  }

  function sharedHome(home) {
    if (state.studioActive) { dom.materialHome.value = home; return true; }
    if (dom.materialHome.value === home) return true;
    if (dom.materialHome.disabled) { message("The material review is restoring settings. Try changing homes again when it finishes."); return false; }
    dom.materialHome.value = home;
    dom.materialHome.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function selectHome(home) {
    if (!homeExists(home) || !sharedHome(home)) { dom.home.value = state.home; return; }
    state.home = home;
    dom.home.value = home;
    const saved = store.homes[home].selectedModelId;
    selectAsset(assetsFor(home).some(asset => asset.type === saved) ? saved : assetsFor(home)[0].type);
  }

  function studioURL(version) {
    const url = new URL("reference/design/home-sculta-pilot-2026-12-21/studio.html", SITE);
    url.search = new URLSearchParams({ site: RUNTIME.pathname, home: state.home, type: state.type, instance: String(state.instance), version, embed:"1" }).toString();
    return url;
  }

  function studioAPI() {
    try { return dom.frame.contentWindow?.__homeModelStudy || null; }
    catch { return null; }
  }

  function waitForStudio() {
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (api, error) => {
        if (done) return;
        done = true; clearTimeout(timeout);
        dom.frame.removeEventListener("load", loaded);
        dom.frame.removeEventListener("error", failed);
        if (state.cancelStudioWait === cancel) state.cancelStudioWait = null;
        if (error) reject(error); else resolve(api);
      };
      const loaded = () => {
        const api = studioAPI();
        if (!api || typeof api.select !== "function" || typeof api.metrics !== "function" || !api.ready) { finish(null, Error("The isolated studio API did not load.")); return; }
        Promise.resolve(api.ready).then(() => finish(api), error => finish(null, error));
      };
      const failed = () => finish(null, Error("The isolated model studio could not be loaded."));
      const cancel = () => finish(null, Error("The studio selection changed."));
      const timeout = setTimeout(() => finish(null, Error("The isolated studio did not become ready within 90 seconds.")), 90_000);
      state.cancelStudioWait = cancel;
      dom.frame.addEventListener("load", loaded);
      dom.frame.addEventListener("error", failed);
    });
  }

  function rememberStudioMetrics(raw, selection) {
    if (!object(raw) || raw.ready !== true || raw.home !== selection.home || raw.type !== selection.type
      || raw.instance !== selection.instance || raw.version !== selection.version) throw Error("The studio returned measurements for a different placement.");
    const values = {};
    for (const key of ["triangles", "drawCalls", "geometryBytes"]) {
      const value = raw.geometry?.[key] ?? raw[key];
      if (!integer(value)) throw Error("The studio returned invalid geometry measurements.");
      values[key] = value;
    }
    const key = `${selection.home}/${selection.type}/${selection.instance}`;
    const previous = state.studioMeasurements.get(key) || {};
    state.studioMeasurements.set(key, { ...previous, [selection.version]: values });
  }

  async function openStudio(version) {
    const source = selectedSource();
    if (state.pane !== "models" || !source || !source.instances[state.home]?.[state.instance]) return;
    if (version === "sculta" && state.artifact?.key !== selectionKey()) { message("Check the exact-size saved file before opening the after model."); return; }
    if (!state.studioActive && byId("viewer-stage").getAttribute("aria-busy") === "true") {
      state.queuedStudio={version,key:selectionKey()};
      message("Finishing the current material view, then opening your model comparison…");return;
    }
    state.queuedStudio=null;
    const request = ++state.studioRequest;
    state.cancelStudioWait?.();
    const selection = { home: state.home, type: state.type, instance: state.instance, version };
    const stage = byId("viewer-stage"), overlay = byId("viewer-overlay");
    stage.setAttribute("aria-busy", "true"); overlay.hidden = false; overlay.dataset.error = "false";
    byId("loading-heading").textContent = "Preparing isolated model comparison…";
    byId("loading-detail").textContent = "The current home and asset studio share this viewport. No website build runs.";
    byId("retry-home").hidden = true;
    byId("overview-home").hidden = true; byId("inspection-light").hidden = true;
    try {
      let api = state.studioActive && !state.studioReload ? studioAPI() : null;
      if (!api) {
        state.studioActive = true;
        state.studioReload = false;
        const ready = waitForStudio();
        dom.frame.title = `${selectedAsset().label} · native and Sculta comparison`;
        // Navigation tears down the previous iframe document; there is no hidden second renderer.
        dom.frame.src = studioURL("native").href;
        api = await ready;
      } else await api.ready;
      if (request !== state.studioRequest || state.pane !== "models") return;
      const native = { ...selection, version: "native" };
      await api.select(native);
      if (request !== state.studioRequest || state.pane !== "models") return;
      rememberStudioMetrics(api.metrics(), native);
      if (version === "sculta") {
        await api.select(selection);
        if (request !== state.studioRequest || state.pane !== "models") return;
        rememberStudioMetrics(api.metrics(), selection);
      }
      byId("viewer-heading").textContent = `${selectedAsset().label} · ${homeLabel(state.home)}`;
      const homeURL = new URL("room-creator.html", RUNTIME);
      homeURL.search = new URLSearchParams({ mode: "view", house: state.home, play: "0" }).toString();
      byId("open-home").href = homeURL.href;
      byId("model-viewer-hint").textContent = "Isolated asset · use Before / After in the viewport. Same native materials, camera and project batching. Full-home validation is pending.";
      overlay.hidden = true; stage.setAttribute("aria-busy", "false");
      message();
      renderDetails();
    } catch (error) {
      if (request !== state.studioRequest || state.pane !== "models") return;
      overlay.hidden = true; stage.setAttribute("aria-busy", "false");
      message(`The isolated comparison could not be opened. ${errorText(error)}`, true);
    }
  }

  function restoreMaterialHome() {
    if (!state.studioActive) return;
    state.studioRequest += 1; state.cancelStudioWait?.(); state.studioActive = false;
    byId("overview-home").hidden = false;
    byId("model-viewer-hint").textContent = "Before · the current home, using the same viewport. Audited source geometry is shown in this isolated review.";
    dom.materialHome.value = state.home;
    // Use the original material controller's load/restore path without touching its notes or settings.
    dom.materialHome.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function setPane(pane) {
    if (!["models", "materials"].includes(pane)) return;
    if (state.pane === pane) return;
    state.queuedStudio=null;
    if (pane === "models") {
      const home = homeExists(dom.materialHome.value) ? dom.materialHome.value : state.home;
      if (!sharedHome(home)) return;
      selectHome(home);
    } else {
      state.controller?.abort(); state.request += 1; dom.refresh.disabled = false;
      restoreMaterialHome();
    }
    state.pane = pane;
    const models = pane === "models";
    dom.workspace.dataset.reviewPane = pane;
    dom.workspace.setAttribute("aria-label", models ? "Model source review with the current home" : "Live material review");
    dom.modelsButton.setAttribute("aria-pressed", String(models));
    dom.materialsButton.setAttribute("aria-pressed", String(!models));
    for (const id of ["materials-catalogue", "materials-inspector", "material-review-actions", "material-save-summary", "material-viewer-hint"]) byId(id).hidden = models;
    for (const id of ["models-catalogue", "models-inspector", "model-review-actions", "model-save-summary", "model-viewer-hint"]) byId(id).hidden = !models;
    // The original iframe stays visible. The native home and studio never run alongside one another.
    try {
      const url = new URL(location.href);
      url.hash = models ? "models" : "materials";
      history.replaceState(null, "", url);
    } catch { /* Navigation still works without history access. */ }
    if (models && !state.loaded) void loadManifest();
  }

  dom.modelsButton.addEventListener("click", () => setPane("models"));
  dom.materialsButton.addEventListener("click", () => setPane("materials"));
  dom.materials.addEventListener("click", () => { setPane("materials"); byId("materials-heading").scrollIntoView({ block: "nearest" }); });
  dom.home.addEventListener("change", () => selectHome(dom.home.value));
  dom.asset.addEventListener("change", () => selectAsset(dom.asset.value));
  dom.instance.addEventListener("change", () => {
    const index = Number(dom.instance.value);
    if (!Number.isSafeInteger(index) || index < 0 || !selectedSource()?.instances[state.home]?.[index]) return;
    state.instance = index; state.controller?.abort(); state.request += 1; dom.refresh.disabled = false; clearArtifact();
    renderDetails(); if (state.studioActive) void openStudio("native");
  });
  dom.list.addEventListener("click", event => {
    const button = event.target instanceof Element ? event.target.closest("button[data-model-type]") : null;
    if (button) selectAsset(button.dataset.modelType);
  });
  dom.before.addEventListener("click", () => { void openStudio("native"); });
  dom.after.addEventListener("click", () => { void openStudio("sculta"); });
  dom.download.addEventListener("click", () => {
    if (!state.artifact || state.artifact.key !== selectionKey()) return;
    download(state.artifact.blob, `${state.artifact.id}-review.glb`);
  });
  dom.refresh.addEventListener("click", () => { void loadManifest(true); });
  dom.comment.addEventListener("input", recordChanged);
  dom.status.addEventListener("change", recordChanged);
  dom.save.addEventListener("click", saveLocal);
  dom.export.addEventListener("click", () => { try { exportReview(); } catch (error) { message(errorText(error), true); } });
  dom.import.addEventListener("click", () => dom.file.click());
  dom.file.addEventListener("change", async () => {
    const file = dom.file.files?.[0];
    try { await importReview(file); } catch (error) { message(errorText(error), true); }
    finally { dom.file.value = ""; }
  });
  window.addEventListener("pagehide", () => { if (state.dirty) saveLocal(); state.controller?.abort(); state.studioRequest += 1; state.cancelStudioWait?.(); clearArtifact(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && state.dirty) saveLocal(); });
  window.addEventListener("storage", event => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      mergeReview(store, validateReview(JSON.parse(event.newValue)));
      if (!state.dirty) { renderList(); renderDetails(); }
      saveStatus("Model notes updated from another tab · texture comments use separate storage");
    } catch { message("Another tab wrote an unrecognised model review. It was not imported.", true); }
  });
  readLocal(); renderList(); renderDetails();
  const stageObserver=new MutationObserver(()=>{
    const waiting=state.queuedStudio;
    if(!waiting||byId("viewer-stage").getAttribute("aria-busy")==="true")return;
    state.queuedStudio=null;
    if(state.pane==="models"&&waiting.key===selectionKey())void openStudio(waiting.version);
  });
  stageObserver.observe(byId("viewer-stage"),{attributes:true,attributeFilter:["aria-busy"]});
  window.addEventListener("pagehide",()=>stageObserver.disconnect(),{once:true});
  if (location.hash === "#models") queueMicrotask(() => setPane("models"));
})();
