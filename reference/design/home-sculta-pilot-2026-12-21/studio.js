/* Isolated source review; consumes existing compiled runtime only. No builds or generation.
 * API: await __homeModelStudy.ready; await select({home,type,version:'native'|'sculta',instance:0});
 * renderAt(0) is synchronous and render-only. metrics() performs the separate CPU census.
 * Both versions use the same native material OBJECTS, maps, fixed camera and project bakeStatic.
 */
(() => {
  "use strict";
  const query = new URLSearchParams(location.search);
  const sourceRoot = new URL("../../../", location.href);
  const requestedSite = new URL(query.get("site") || "/__native-site/", location.href);
  const site=requestedSite.pathname===sourceRoot.pathname?new URL('__native-site/',sourceRoot):requestedSite;
  const modelRoot = "assets/models/home-sculta/";
  const generatedPath = "reference/design/home-sculta-pilot-2026-12-21/generated/manifest.json";
  const byId = id => document.getElementById(id);
  const status = byId("status"), description = byId("description");
  const state = { home: "lakecabin", type: "trestle-table", instance: 0, version: "native", view: "hero", pair: null, current: null, pending: 0, selecting: false, serial: Promise.resolve() };
  let THREE, surfaces, tangents, batching, PROPS, kitBuild, buildContext, itemMap, GLTFLoader, controls, mergeVertices,compactModelGeometry,homeModels;
  let renderer, scene, camera, floor, key, sourceManifest, generatedManifest, disposed = false;
  const specs = new Map();
  if (query.get("capture") === "1") document.body.classList.add("capture");
  if (query.get("embed") === "1") document.body.classList.add("embedded");
  const viewSize=()=>({width:innerWidth,height:Math.max(120,innerHeight-(query.get("embed")==="1"?64:0))});
  const api = {
    ready: null,
    select(options) { const next = state.serial.then(() => select(options)); state.serial = next.catch(() => {}); return next; },
    metrics,
    renderAt,
    dispose,
    get camera() { return camera; }, get renderer() { return renderer; }, get scene() { return scene; },
    get model() { return state.current?.root || null; },
  };
  window.__homeModelStudy = api;
  const same = (a, b) => Math.abs(a - b) < 1e-8;
  const matsOf = mesh => Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const meshesOf = root => { const list = []; root.traverse(o => { if (o.isMesh) list.push(o); }); return list; };
  const arrayBounds = root => { const b = new THREE.Box3().setFromObject(root); return [...b.min.toArray(), ...b.max.toArray()]; };
  function batchAsset(root){
    // The player batches generated children of a scene/container, not a naked
    // prop passed as the scene. Match the real player's toggle-unit boundary.
    const scope=new THREE.Group();root.userData.generated=true;scope.add(root);
    const stats=batching.bakeStatic(THREE,scope);root.removeFromParent();return stats;
  }

  function safeURL(path, extension) {
    if (typeof path !== "string" || !/^[a-zA-Z0-9_./-]+$/.test(path) || path.split("/").some(s => !s || s === "." || s === "..")
      || !(path.startsWith(modelRoot) || path.startsWith("reference/design/home-sculta-pilot-2026-12-21/")) || !path.endsWith(extension)) throw Error("Unapproved model artifact path.");
    const url = new URL(path, sourceRoot);
    if (url.origin !== location.origin) throw Error("Model artifacts must use the review origin.");
    return url;
  }
  async function fetchBytes(url, limit = 16 * 1024 * 1024) {
    const r = await fetch(url, { cache: "no-store", redirect: "error" });
    if (!r.ok) throw Error(`Review file returned HTTP ${r.status}: ${url.pathname}`);
    if (Number(r.headers.get("Content-Length")) > limit) throw Error("Review file is too large.");
    const b = await r.arrayBuffer(); if (b.byteLength > limit) throw Error("Review file is too large."); return b;
  }
  async function json(url) { return JSON.parse(new TextDecoder().decode(await fetchBytes(url, 1024 * 1024))); }
  async function boot() {
    if (site.origin !== location.origin || !["http:", "https:"].includes(site.protocol) || !site.pathname.endsWith("/") || site.search || site.hash) throw Error("Use a same-origin compiled runtime directory.");
    const text = new TextDecoder().decode(await fetchBytes(new URL("room-creator.html", site), 4 * 1024 * 1024));
    const parsed = new DOMParser().parseFromString(text, "text/html"), original = parsed.querySelector('script[type="importmap"]');
    if (!original) throw Error("The frozen native runtime has no import map.");
    const imports = {};
    for (const [name, value] of Object.entries(JSON.parse(original.textContent).imports)) {
      const target = new URL(value, site); if (target.origin !== location.origin) throw Error("The frozen runtime must be same-origin.");
      imports[name.startsWith(".") || name.startsWith("/") ? new URL(name, site).href : name] = target.href;
    }
    const map = document.createElement("script"); map.type = "importmap"; map.textContent = JSON.stringify({ imports }); document.head.append(map);
    const module = name => import(new URL(`assets/${name}.js`, site).href);
    const loaded = await Promise.all([import("three"), import("three/addons/OrbitControls.js"), import("three/addons/loaders/GLTFLoader.js"), import("three/addons/environments/RoomEnvironment.js"), module("props/index"), module("build-context"), module("kit-build"), module("item-map"), module("featured-surfaces"), module("surface-tangents"), module("viewer-batch"), import("three/addons/utils/BufferGeometryUtils.js"),import(new URL('__review-source/assets/home-model-geometry.js',sourceRoot).href),import(new URL('__review-source/assets/home-sculta.js',sourceRoot).href)]);
    THREE = loaded[0]; GLTFLoader = loaded[2].GLTFLoader; PROPS = loaded[4].PROPS; buildContext = loaded[5]; kitBuild = loaded[6]; itemMap = loaded[7]; surfaces = loaded[8]; tangents = loaded[9]; batching = loaded[10];mergeVertices=loaded[11].mergeVertices;compactModelGeometry=loaded[12].compactModelGeometry;homeModels=loaded[13];
    [sourceManifest, generatedManifest] = await Promise.all([json(new URL(modelRoot + "manifest.json", sourceRoot)), json(new URL(generatedPath, sourceRoot))]);
    if (sourceManifest.schemaVersion !== 1 || !Array.isArray(sourceManifest.models) || !["lakecabin", "mesamariposa"].every(h => sourceManifest.homes.includes(h))) throw Error("Invalid featured-home source manifest.");
    if (generatedManifest.schemaVersion !== 1 || !Array.isArray(generatedManifest.models)) throw Error("Invalid generated manifest.");
    const font = new FontFace("Manrope", `url(${new URL("assets/fonts/manrope-latin-var.woff2", site)})`, { weight: "200 800" });
    document.fonts.add(await font.load()); await document.fonts.ready;
    scene = new THREE.Scene(); scene.background = new THREE.Color("#e8eeec");
    const viewport=viewSize();camera = new THREE.PerspectiveCamera(34,viewport.width/viewport.height,.005,100);
    renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Number(query.get("dpr")) || devicePixelRatio || 1); renderer.setSize(viewport.width,viewport.height,false);
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true;
    renderer.domElement.setAttribute("aria-label", "Matched native and Sculta asset comparison. Drag to orbit."); document.body.prepend(renderer.domElement);
    controls = new loaded[1].OrbitControls(camera, renderer.domElement); controls.enableDamping = false; controls.addEventListener("change", requestRender);
    const room = new loaded[3].RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(room, .06); room.dispose(); pmrem.dispose();
    scene.environment = env.texture; scene.environmentIntensity = .65;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa6a6a6, .45));
    key = new THREE.DirectionalLight(0xffffff, 2.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0001; key.shadow.normalBias = .002;
    const fill = new THREE.DirectionalLight(0xffffff, .8); fill.position.set(3, 2, 4); scene.add(key, key.target, fill);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    window.addEventListener("resize", resize);
    await select({ home: query.get("home") || "lakecabin", type: query.get("type") || "trestle-table", version: query.get("version") || "native", instance: Number(query.get("instance") || 0) });
    return metrics();
  }
  function requestRender() { if (state.pending || state.selecting || disposed || document.hidden) return; state.pending = requestAnimationFrame(() => { state.pending = 0; renderAt(0); }); }
  function quiet() { if (state.pending) cancelAnimationFrame(state.pending); state.pending = 0; }
  // Deliberately render-only: no census, DOM, clock or per-frame authoring work.
  function renderAt(_frame = 0) { if (state.current && !disposed) renderer.render(scene, camera); }
  function resize() { if (!renderer) return;const size=viewSize();camera.aspect=size.width/size.height;camera.updateProjectionMatrix();renderer.setSize(size.width,size.height,false);if(state.pair)frameCamera(state.pair.bounds);requestRender(); }
  async function specFor(home) { if (!specs.has(home)) specs.set(home, await json(new URL(`__review-source/content/houses/${home}.json`, sourceRoot))); return specs.get(home); }
  function draftFor(type) { const m = sourceManifest.models.find(m => m.type === type); if (!m) throw Error("Unknown model type."); return m; }
  function effectiveParams(model, item) { return Object.fromEntries(Object.entries(model.params || {}).map(([k, value]) => [k, item[k] ?? value.default])); }
  function artifactFor(model, item, home) {
    const base = generatedManifest.models.find(m => m.type === model.type), params = effectiveParams(model, item);
    if (!base) throw Error(`${model.type}: generated geometry is pending.`);
    const isDefault = Object.entries(params).every(([k, v]) => same(v, model.params[k].default));
    const result = isDefault ? base : (base.variants || []).find(v => (!v.homes || v.homes.includes(home)) && Object.keys(params).every(k => same(params[k], v.params?.[k])));
    if (!result) throw Error(`${model.type}: exact-size variant is pending (${JSON.stringify(params)}). No GLB scaling is allowed.`);
    if (result.strict?.watertight !== true || result.strict?.nonManifoldEdges !== 0 || !/^[a-f0-9]{64}$/i.test(result.sourceSha || "")) throw Error("Generated geometry is missing its strict/source-hash proof.");
    return result;
  }
  function itemSeed(spec, item, type, homeModel) {
    let propIndex = 0; const dummy = buildContext.createBuildContext({ THREE, AssetFactory: {}, ProceduralArchitecture: {} });
    const { ITEMS } = itemMap.createItemMap(dummy);
    for (const level of spec.levels || []) for (const room of level.rooms || []) {
      const items = [...(room.items || []).filter(i => i.src !== "dress@1"), ...(room.items || []).filter(i => i.src === "dress@1")];
      for (const it of items) {
        if (!PROPS.has(it.type) || ITEMS[it.type]) continue;
        if (spec.hero?.level === level.id && itemMap.HERO_SET.has(it.type) && Math.hypot(it.at[0] - spec.hero.at[0], it.at[1] - spec.hero.at[1]) < 1.3) continue;
        const seed = it.artStyle ? `art:${it.artStyle}@${it.at}` : ["dress@1", "art-mounted@1"].includes(it.src) ? `dress:${it.dk ?? `${it.type}@${it.at}`}` : `${it.type}:${propIndex++}`;
        if (it.type === type && room.name === item.room && Math.hypot(it.at[0] - item.at[0], it.at[1] - item.at[1]) < .001) return { seed, H: level.height || 2.8 };
      }
    }
    throw Error(`${homeModel.type}: placement not found in frozen source; refusing an invented random seed.`);
  }
  async function pairFor(home, type, instance) {
    await homeModels.ensureHomeScultaData(home);
    const model = draftFor(type), item = model.instances?.[home]?.[instance];
    if (!item) throw Error("This placement is not in the selected home.");
    const spec = await specFor(home), ctx = buildContext.createBuildContext({ THREE, AssetFactory: {}, ProceduralArchitecture: {} });
    const kitb = kitBuild.createKitBuild(ctx), kit = kitb.houseKit(spec, kitb.housePalette(spec));
    const seeded = itemSeed(spec, item, type, model), native = PROPS.get(type)?.create({ ...item, type }, { ...ctx, colors: kit.colors, rng: kit.itemRng(seeded.seed), H: seeded.H });
    if (!native) throw Error("Native prop factory is unavailable in the frozen runtime.");
    native.userData.itemType = type; native.userData.role = "item"; native.userData.room = item.room;
    const prepared=homeModels.prepareHomeBindings({roots:[native],id:home}).get(native);
    if(!prepared||prepared.error)throw Error(prepared?.error||'Native binding preparation failed');
    const roles = prepared.roles; kitb.themeItem(kit, native, { ...item, type });
    scene.add(native);
    const surfaceReport = surfaces.applyFeaturedSurfaces({ THREE, scene, roots: [native], renderer, id: home, colors: kit.colors, search: "?surfaceAudit=1" });
    scene.remove(native);
    if (!surfaceReport.enabled) throw Error("Canonical featured surfaces did not run.");
    native.updateMatrixWorld(true);
    const materials = [...new Set(meshesOf(native).flatMap(matsOf))], signatures = new Map(materials.map(m => [m, { compile: m.onBeforeCompile, key: m.customProgramCacheKey(), textures: textureRefs(m) }]));
    const pair = { key: `${home}/${type}/${instance}`, home, type, instance, model, item, native, roles, prepared, materials, signatures, seed: seeded.seed, surfaceReport, bounds: arrayBounds(native), views: new Map(), owned: new Set(meshesOf(native).map(m => m.geometry)), candidateError: null };
    const view = native.clone(true); const batch = batchAsset(view); pair.views.set("native", { root: view, batch, retained: 0 });
    return pair;
  }
  function textureRefs(material) {
    const direct = Object.values(material).filter(value => value?.isTexture);
    const detail = surfaces?.surfaceDetailState(material);
    for (const uniform of Object.values(detail?.uniforms || {})) if (uniform?.value?.isTexture) direct.push(uniform.value);
    return [...new Set(direct)];
  }
  async function candidateFor(pair) {
    const entry=artifactFor(pair.model,pair.item,pair.home);
    const bytes=await fetchBytes(safeURL(pair.model.source,".sculta"),512*1024),digest=await crypto.subtle.digest("SHA-256",bytes);
    const sha=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
    if(sha!==entry.sourceSha)throw Error("Candidate source hash is stale.");
    const root=pair.native.clone(true),original=meshesOf(pair.native),copies=meshesOf(root),indices=new Map(original.map((m,i)=>[m,i]));
    const roles=new Map([...pair.roles].map(([role,meshes])=>[role,meshes.map(m=>copies[indices.get(m)])]));
    const replacing=new Set([...pair.roles.values()].flat()),retainedProof=[];
    for(let i=0;i<original.length;i++)if(!replacing.has(original[i]))retainedProof.push({role:original[i].userData.role||null,geometryIdentity:copies[i].geometry===original[i].geometry,materialIdentity:copies[i].material===original[i].material,transformIdentity:copies[i].matrix.equals(original[i].matrix)});
    const bindings=new Map([[root,{...pair.prepared,root,roles}]]);
    const report=homeModels.applyHomeSculta({THREE,scene,roots:[root],id:pair.home,review:true,bindings,itemFor:()=>pair.item,detailState:surfaces.surfaceDetailState,throwOnError:true});
    if(report.replaced.length!==1||report.replaced[0].artifact!==entry.id)throw Error("Canonical model integration did not match the selected exact-size export.");
    root.updateMatrixWorld(true);const preBatchBounds=arrayBounds(root),batch=batchAsset(root);
    const storage=homeModels.compactHomeSculta({THREE,roots:[root],detailState:surfaces.surfaceDetailState});
    for(const mesh of meshesOf(root))pair.owned.add(mesh.geometry);
    return {root,batch,retained:retainedProof.length,retainedProof,storage,artifact:entry.id,params:effectiveParams(pair.model,pair.item),preBatchBounds,sourceHashMatches:true,materialRoles:[...roles.keys()],canonicalReport:report};
  }
  function frameCamera(bounds) {
    const box=new THREE.Box3(new THREE.Vector3(...bounds.slice(0,3)),new THREE.Vector3(...bounds.slice(3))),target=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
    const direction=new THREE.Vector3(...(state.view==="front"?[0,.18,1]:state.view==="back"?[0,.18,-1]:[1.25,.85,1.65])).normalize();
    const right=new THREE.Vector3().crossVectors(camera.up,direction).normalize(),up=new THREE.Vector3().crossVectors(direction,right).normalize(),vertical=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),horizontal=vertical*camera.aspect;
    let distance=.1;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const d=new THREE.Vector3(x,y,z).sub(target);distance=Math.max(distance,d.dot(direction)+1.18*Math.abs(d.dot(right))/horizontal,d.dot(direction)+1.18*Math.abs(d.dot(up))/vertical);}
    controls.target.copy(target);camera.position.copy(target).addScaledVector(direction,distance);camera.near=Math.max(.001,distance/1000);camera.far=Math.max(50,distance*10);camera.updateProjectionMatrix();camera.lookAt(target);controls.update();camera.updateMatrixWorld(true);
    const span=Math.max(size.x,size.y,size.z,1);key.position.copy(target).add(new THREE.Vector3(-1,1.6,1.2).multiplyScalar(span*2));key.target.position.copy(target);
    Object.assign(key.shadow.camera,{left:-span*1.5,right:span*1.5,top:span*1.5,bottom:-span*1.5,near:.01,far:span*12});key.shadow.camera.updateProjectionMatrix();floor.position.y=box.min.y-.006;
  }
  async function select(options={}) {
    state.selecting=true;quiet();status.hidden=false;status.textContent="Preparing matched native materials and geometry…";
    try {
      const home=options.home??state.home,type=options.type??state.type,instance=options.instance??state.instance,version=options.version??state.version;
      if(!sourceManifest.homes.includes(home)||!["native","sculta"].includes(version)||!Number.isSafeInteger(instance)||instance<0)throw Error("Invalid studio selection.");
      const key=`${home}/${type}/${instance}`,changed=state.pair?.key!==key;
      if(changed){releasePair();state.pair=await pairFor(home,type,instance);}
      const pair=state.pair;
      if(!pair.views.has(version)){const candidate=await candidateFor(pair);pair.views.set(version,candidate);}
      state.current?.root.removeFromParent();state.current=pair.views.get(version);scene.add(state.current.root);
      Object.assign(state,{home,type,instance,version});if(changed||options.view){if(options.view)state.view=options.view;frameCamera(pair.bounds);}
      syncControls();await renderer.compileAsync(scene,camera);renderAt(0);quiet();status.hidden=true;
      delete document.documentElement.dataset.error;document.documentElement.dataset.ready="true";return metrics();
    }catch(error){status.textContent=error.message;document.documentElement.dataset.error=error.message;throw error;}
    finally{state.selecting=false;}
  }
  function census(root) {
    const geometries=new Set(),materials=new Set(),textures=new Set();let meshes=0,triangles=0,drawCalls=0,geometryBytes=0,nonfinite=0,missingSurfaceUv=0,missingSurfaceTangent=0;
    root.traverseVisible(o=>{if(!o.isMesh)return;meshes++;geometries.add(o.geometry);for(const m of matsOf(o)){materials.add(m);for(const t of textureRefs(m))textures.add(t);}
      triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;drawCalls+=Array.isArray(o.material)?o.geometry.groups.length:1;
      if(!o.geometry.attributes.surfaceUv)missingSurfaceUv++;if(!o.geometry.attributes.surfaceTangent)missingSurfaceTangent++;
    });
    for(const g of geometries){for(const a of Object.values(g.attributes)){geometryBytes+=a.array?.byteLength||0;if(a.array)for(const value of a.array)if(!Number.isFinite(value))nonfinite++;}geometryBytes+=g.index?.array.byteLength||0;}
    return {meshes,triangles,drawCalls,geometryBytes,uniqueGeometries:geometries.size,uniqueMaterials:materials.size,uniqueTextures:textures.size,nonfinite,missingSurfaceUv,missingSurfaceTangent,materialObjects:[...materials],textureObjects:[...textures]};
  }
  function metrics() {
    if(!state.current)return {ready:false,error:document.documentElement.dataset.error||null};
    const pair=state.pair,current=state.current,c=census(current.root),bound=arrayBounds(current.root),delta=bound.map((v,i)=>v-pair.bounds[i]);
    const materialContracts=c.materialObjects.map(m=>{const signature=pair.signatures.get(m);return {uuid:m.uuid,name:m.name,color:m.color?.getHexString(),roughness:m.roughness,metalness:m.metalness,normalScale:m.normalScale?.toArray(),shaderKey:m.customProgramCacheKey(),nativeIdentity:!!signature,shaderUnchanged:!!signature&&signature.compile===m.onBeforeCompile&&signature.key===m.customProgramCacheKey(),texturesUnchanged:!!signature&&signature.textures.every(t=>textureRefs(m).includes(t)),surfaceRecipe:m.userData.surfaceRecipe||null,surfaceNoise:m.userData.surfaceNoise||null};});
    const textures=c.textureObjects.map(t=>({uuid:t.uuid,name:t.name,width:t.image?.width||0,height:t.image?.height||0}));delete c.materialObjects;delete c.textureObjects;
    const buffer=renderer.getDrawingBufferSize(new THREE.Vector2());
    return {ready:true,bufferWidth:buffer.x,bufferHeight:buffer.y,pixelRatio:renderer.getPixelRatio(),home:state.home,type:state.type,instance:state.instance,version:state.version,artifact:current.artifact||null,params:effectiveParams(pair.model,pair.item),placement:pair.item,seed:pair.seed,
      ...c,geometry:{...c},bounds:{native:pair.bounds,current:bound,delta,maxDelta:Math.max(...delta.map(Math.abs))},camera:{position:camera.position.toArray(),target:controls.target.toArray(),projection:camera.projectionMatrix.toArray(),matrixWorld:camera.matrixWorld.toArray(),fov:camera.fov,aspect:camera.aspect},
      batch:current.batch,storage:current.storage||[],batchPolicy:{module:"assets/viewer-batch.js",scope:"isolated asset only; generated scope active",dedupe:true,hashed:false,identicalForBothVersions:true},materialContracts,textures,
      contracts:{nativeMaterialIdentities:materialContracts.every(m=>m.nativeIdentity),shaderIdentity:materialContracts.every(m=>m.shaderUnchanged),textureIdentity:materialContracts.every(m=>m.texturesUnchanged),surfaceEnrichmentPasses:1,sourceHashMatches:current.sourceHashMatches||null,noGlbStretch:true,fullHomeInteractionsTested:false,uvMapping:"Affine native face UV and physical-UV basis, identical shader texture transforms; native vertex colours; recalculated tangent frames"},
      retention:{retainedNativeMeshes:current.retained,expected:pair.model.retainedNative||[],beddingRebuilt:false,proof:current.retainedProof||[],unchanged:(current.retainedProof||[]).every(p=>p.geometryIdentity&&p.materialIdentity&&p.transformIdentity)},resources:{renderer:{...renderer.info.memory},programs:renderer.info.programs?.length||0,cachedPairs:1,cachedVersions:pair.views.size},render:{...renderer.info.render},performance:{status:"unmeasured",scope:"isolated studio; full-home gate deferred"}};
  }
  function releasePair(){const pair=state.pair;if(!pair)return;state.current?.root.removeFromParent();for(const view of pair.views.values())for(const mesh of meshesOf(view.root))pair.owned.add(mesh.geometry);for(const g of pair.owned)g.dispose();const textures=new Set(pair.materials.flatMap(textureRefs));for(const m of pair.materials)m.dispose();for(const texture of textures)texture.dispose();state.current=null;state.pair=null;}
  function dispose(){if(disposed)return;disposed=true;quiet();releasePair();controls?.dispose();scene?.environment?.dispose();floor?.geometry.dispose();floor?.material.dispose();renderer?.dispose();window.removeEventListener("resize",resize);}
  function syncControls(){byId("home").value=state.home;const models=sourceManifest.models.filter(m=>m.instances?.[state.home]?.length);byId("model").replaceChildren(...models.map(m=>new Option(m.type,m.type)));byId("model").value=state.type;
    byId("instance").replaceChildren(...draftFor(state.type).instances[state.home].map((it,i)=>new Option(`${i+1} · ${it.room}`,String(i))));byId("instance").value=String(state.instance);byId("native").setAttribute("aria-pressed",String(state.version==="native"));byId("sculta").setAttribute("aria-pressed",String(state.version==="sculta"));
    byId("review-link").href=new URL(`reference/design/featured-surfaces-2026-12-20/materials.html?home=${state.home}#models`,sourceRoot).href;description.textContent=`${state.type} · ${state.version==="native"?"Native":"Sculta"} · shared native materials · project batching · isolated timing only`;
  }
  function uiSelect(options){void api.select(options).catch(error=>{status.hidden=false;status.textContent=error.message;});}
  byId("home").addEventListener("change",()=>{const home=byId("home").value,type=sourceManifest.models.find(m=>m.instances?.[home]?.length)?.type;uiSelect({home,type,instance:0,version:"native"});});
  byId("model").addEventListener("change",()=>uiSelect({type:byId("model").value,instance:0,version:"native"}));byId("instance").addEventListener("change",()=>uiSelect({instance:Number(byId("instance").value)}));
  byId("native").addEventListener("click",()=>uiSelect({version:"native"}));byId("sculta").addEventListener("click",()=>uiSelect({version:"sculta"}));byId("view").addEventListener("change",()=>uiSelect({view:byId("view").value}));
  window.addEventListener("pagehide",dispose);
  api.ready=boot().catch(error=>{status.hidden=false;status.textContent=error.message;document.documentElement.dataset.error=error.message;throw error;});
})();
