"use strict";

const DEFAULTS = {
  object: "House_01",
  mode: "screen",
  resolution: 100,
  density: 100,
  characterSet: "mixed",
  seed: 1,
};

const settings = { ...DEFAULTS, art:originArt(), form:homeForms.mill };
let scenePalette = true;
const paletteButton = document.getElementById("palette");
paletteButton.onclick = () => {
  scenePalette = !scenePalette;
  paletteButton.textContent = scenePalette ? "Цвет сцены" : "Градации серого";
  paletteButton.setAttribute("aria-pressed", String(scenePalette));
  render();
};
const fontSize = 13;
const referenceHeight = 500;
const sceneFill = 0.84;
const surfaceGlyphFill = 0.88;
const partsState = createMaterialState(objects);
let selectedPart = null;

const fontMetrics = new Map();
function measureGrid(context) {
  const font = context.font;
  if (fontMetrics.has(font)) return fontMetrics.get(font);
  const metrics = context.measureText("M");
  const glyphs = new Set(
    Object.values(baseMaterials).map(material => material.glyphs).join("")
    + Object.values(characterSets).join(""),
  );
  const glyphMetrics = [...glyphs].map(glyph => context.measureText(glyph));

  const halfCellWidth = Math.max(metrics.width / 2, ...glyphMetrics.flatMap(
    glyph => [glyph.actualBoundingBoxLeft, glyph.actualBoundingBoxRight],
  ));
  const ascent = Math.max(...glyphMetrics.map(glyph => glyph.actualBoundingBoxAscent));
  const descent = Math.max(...glyphMetrics.map(glyph => glyph.actualBoundingBoxDescent));

  const grid = {
    cellWidth: Math.ceil(2 * halfCellWidth),
    cellHeight: Math.ceil(Math.max(fontSize * 1.15, ascent + descent)),
    baselineOffset: (ascent - descent) / 2,
  };
  fontMetrics.set(font,grid);
  return grid;
}

// Renderer — отрисовка
const canvas = document.getElementById("preview");
let context = canvas.getContext("2d");
const scenes = Object.fromEntries(objects.map(object => {
  const scene = prepareObject(object);
  return [scene.id, scene];
}));

// A painter owns its state. Rendering one snapshot cannot mutate another
// house, the editor, or an in-progress GIF.
const projectedGrids = new WeakMap();
// World snapshots are immutable. Reuse prepared face materials across
// frames and light changes. The editor always reads its editable draft.
const preparedStyles=new WeakMap();
function objectPainter(context, { settings, partsState, motion, version }, tint, pass = "full", ink = null) {
  let styles;
  if(version===2&&pass==="moving"){
    if(!preparedStyles.has(settings))preparedStyles.set(settings,new Map());
    styles=preparedStyles.get(settings);
  }
  let matrix, sheet, owner, stroke;
  function selectFace(face) {
    if (pass === "full") return true;
    const moving = motion.mode !== "material" || hasEffects(partsState[settings.object][face.part]);
    return moving === (pass === "moving");
  }
  function prepareStamps(face) {
    if (!ink && pass !== "moving") return;
    if (ink) {
      owner = face.order + 1;
      stroke = tint ? (face.part === "windows" ? .56 : .24) : 0;
      return;
    }
    matrix = context.getTransform();
    sheet = materialSheet(context.font, tint ? (face.part === "windows" ? .56 : .24) : 0);
  }
  function glyphStyle(objectId, face) {
    const ready=styles?.get(face.id);
    if(ready){
      Object.assign(ready,phaseOf(ready,motion.time));
      return ready;
    }
    const material = resolveMaterial(face, partsState[objectId][face.part], settings.characterSet, settings.density);
    if (objectId === "House_01") {
      const part = partsState[objectId][face.part];
      const set = part.characterSet === "inherit" ? settings.characterSet : part.characterSet;
      if (set === "mixed") {
        material.glyphs=strokes[face.part];
        material.engraved=true;
      }
    }
    const style = prepareGlyphs(objectId, face.id, settings.seed, material);
    style.tone = face.tone;
    style.part = face.part;style.name=face.id;style.house=objectId==="House_01";
    Object.assign(style,phaseOf(material,motion.time));
    style.art=settings.art;
    style.band=/frieze|sill|ledge|ridge|eaves|stair|rail/.test(style.name);
    style.fabric=/weft|canopy/.test(style.name);
    style.herbs=/bundle/.test(style.name);
    styles?.set(face.id,style);
    return style;
  }

  function drawCell(style, column, row, x, y, columnStep, rowStep, baselineOffset, worldX, worldY) {
    let glyph = computeGlyph(style, column, row, style.lab==="material"?style.clock:0);
    if(glyph)glyph=inscribe(glyph,style,column,row,worldX,worldY);
    if (glyph && style.lab!=="off" && style.clock) {
      const scene = settings.object==="House_01"?houseModel(settings.form):scenes[settings.object];
      const height = scene.bounds.bottom - scene.bounds.top;
      glyph = animateGlyph(glyph, style, column, row, (worldX - scene.centerX) / height,
        (worldY - scene.bounds.top) / height, {mode:style.lab,time:style.clock}, settings.seed);
    }
    if (!glyph) return 0;

    const centerX = x + glyph.dx * columnStep;
    const centerY = y + glyph.dy * rowStep;
    const color = tint ? tint(style.part, glyph.color, style.tone, column, row,glyph.ink) : glyph.color;
    if (ink) {
      plotInk(ink,owner,stroke,glyph.text,color,centerX,centerY,baselineOffset,glyph.rotation,glyph.scale);
      return 1;
    }
    if (sheet) {
      stampGlyph(context,sheet,matrix,glyph.text,color,centerX,centerY,baselineOffset,glyph.rotation,glyph.scale);
      return 1;
    }
    context.fillStyle = color;
    if (tint) {
      // Fine strokes must survive downsampling, especially the linear set.
      context.strokeStyle = context.fillStyle;
      context.lineWidth = style.part === "windows" ? 0.56 : 0.24;
    }
    if (glyph.rotation === 0 && glyph.scale === 1) {
      if (tint) context.strokeText(glyph.text, centerX, centerY + baselineOffset);
      context.fillText(glyph.text, centerX, centerY + baselineOffset);
    } else {
      context.save();
      context.translate(centerX, centerY);
      context.rotate(glyph.rotation);
      context.scale(glyph.scale, glyph.scale);
      if (tint) context.strokeText(glyph.text, 0, baselineOffset);
      context.fillText(glyph.text, 0, baselineOffset);
      context.restore();
    }
    return 1;
  }

  function clipToFace(face, scale) {
    context.beginPath();
    for (const region of face.regions) {
      const [[x, y], ...vertices] = region;
      context.moveTo(x * scale, y * scale);
      for (const [px, py] of vertices) context.lineTo(px * scale, py * scale);
      context.closePath();
    }
    context.clip();
  }

  function renderScreenGrid({ id, bounds, surfaces }, scale, { cellWidth, cellHeight, baselineOffset }) {
    // Grid pitch is identical to one terrain cell at 100% detail.
    if (id === "House_01") {
      const pitch = referenceHeight / (bounds.bottom - bounds.top) / (houseScale * U * Math.SQRT2);
      cellWidth = pitch;
      cellHeight = pitch / cell;
    }
    const key = [scale, cellWidth, cellHeight].join("/");
    let grids = projectedGrids.get(surfaces);
    if (!grids) projectedGrids.set(surfaces, grids = new Map());
    let grid = grids.get(key);
    if (!grid) {
      const cellsByFace = new Map();
      let potential = 0;

      // Сетка привязана к центру координат сцены, на ячейку приходится один символ.
      for (let row = Math.ceil(bounds.top * scale / cellHeight); row <= Math.floor(bounds.bottom * scale / cellHeight); row++) {
        const y = row * cellHeight;
        for (let column = Math.ceil(bounds.left * scale / cellWidth); column <= Math.floor(bounds.right * scale / cellWidth); column++) {
          const x = column * cellWidth;
          const face = nearestFace(surfaces, x / scale, y / scale);
          if (!face) continue;
          if (!cellsByFace.has(face)) cellsByFace.set(face, []);
          cellsByFace.get(face).push([column, row, x, y]);
          potential++;
        }
      }

      grid = { key, cellsByFace, potential };
      if (grids.size >= 8) grids.delete(grids.keys().next().value);
      grids.set(key, grid);
    }
    const { cellsByFace, potential } = grid;
    let drawn = 0;
    for (const [face, cells] of cellsByFace) {
      if (!selectFace(face)) continue;
      const style = glyphStyle(id, face);
      if (!ink) { context.save();clipToFace(face, scale); }
      prepareStamps(face);
      for (const [column, row, x, y] of cells) {
        drawn += drawCell(style, column, row, x, y, cellWidth, cellHeight, baselineOffset, x / scale, y / scale);
      }
      if (!ink) context.restore();
    }
    return { potential, drawn };
  }

  function renderSurfaceGrid({ id, surfaces }, scale, { cellWidth, cellHeight, baselineOffset }) {
    let potential = 0;
    let drawn = 0;

    for (const face of surfaces) {
      if (!selectFace(face)) continue;
      const style = glyphStyle(id, face);
      const [x, y] = face.grid.origin.map(value => value * scale);
      const [ux, uy] = face.grid.along.map(value => value * scale);
      const [vx, vy] = face.grid.down.map(value => value * scale);
      // Площадь сохраняет сопоставимую плотность сеток, отношение длин — пропорции прямоугольных граней.
      const area = Math.abs(ux * vy - uy * vx);
      const aspect = Math.hypot(ux, uy) / Math.hypot(vx, vy);
      const columns = Math.max(1, Math.round(Math.sqrt(area * aspect) / cellWidth));
      const rows = Math.max(1, Math.round(Math.sqrt(area / aspect) / cellHeight));
      const columnStep = cellWidth / surfaceGlyphFill;
      const rowStep = cellHeight / surfaceGlyphFill;
      const localWidth = columns * columnStep;
      const localHeight = rows * rowStep;

      context.save();
      clipToFace(face, scale);
      context.transform(ux / localWidth, uy / localWidth, vx / localHeight, vy / localHeight, x, y);
      prepareStamps(face);
      const positions = surfaceSamples(face,surfaces,scale,columns,rows,x,y,ux,uy,vx,vy);
      potential += positions.length;
      for (const [column,row,centerX,centerY] of positions) {
        drawn += drawCell(style, column, row, (column + 0.5) * columnStep, (row + 0.5) * rowStep,
          columnStep, rowStep, baselineOffset, centerX, centerY);
      }
      context.restore();
    }
    return { potential, drawn };
  }

  const renderers = { screen: renderScreenGrid, surface: renderSurfaceGrid };

  return renderers[settings.mode];
}

// A surface sample belongs to the nearest solid face, even when its glyph disappears.
const sampleCache = new WeakMap();
function surfaceSamples(face,surfaces,scale,columns,rows,x,y,ux,uy,vx,vy) {
  let cache = sampleCache.get(face);
  if (!cache) sampleCache.set(face,cache=new Map());
  const key = [scale,columns,rows].join("/");
  if (cache.has(key)) return cache.get(key);
  const positions = [];
  for (let row = 0; row < rows; row++) {
    const v = (row + .5)/rows;
    for (let column = 0; column < columns; column++) {
      const u = (column + .5)/columns;
      const a = (x + u*ux + v*vx)/scale, b = (y + u*uy + v*vy)/scale;
      if (nearestFace(surfaces,a,b) === face) positions.push([column,row,a,b]);
    }
  }
  if (cache.size >= 8) cache.delete(cache.keys().next().value);
  cache.set(key,positions);
  return positions;
}

// Preview, map and GIF use independent targets. Time is deliberately absent
// from the static key. Editing any part or changing illumination invalidates it.
const fixedSurfaces = new WeakMap();
function paintModel(ctx, asset, tint, scene, scale) {
  const metrics = measureGrid(ctx);
  const { motion, settings, partsState } = asset;
  if (motion.mode === "off" ||
      (motion.mode === "material" && !Object.values(partsState[scene.id]).some(hasEffects))) {
    const ink=settings.mode==='screen'&&scene.id==='House_01'?inkTarget(ctx,scene,scale):null;
    const counts=objectPainter(ctx,asset,tint,"full",ink)(scene,scale,metrics);
    if(ink)compositeInk(ctx,ink);
    return counts;
  }
  const parts = Object.values(partsState[scene.id]);
  let count = 0;
  if (motion.mode === "material" && parts.some(part=>!hasEffects(part))) {
    const {width,height} = ctx.canvas;
    const m = ctx.getTransform();
    const key = JSON.stringify([settings,parts,!!tint,daylight,width,height,scale,ctx.font,m.a,m.b,m.c,m.d,m.e,m.f]);
    let cache = fixedSurfaces.get(ctx);
    if (!cache || cache.key !== key) {
      const image = canvasFor(width,height), g = image.getContext('2d');
      g.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);
      g.font = ctx.font;
      g.textAlign = ctx.textAlign;
      g.textBaseline = ctx.textBaseline;
      const still=settings.mode==='screen'&&scene.id==='House_01'?inkTarget(g,scene,scale):null;
      const stats = objectPainter(g,asset,tint,"fixed",still)(scene,scale,metrics);
      if(still)compositeInk(g,still);
      cache = {key,image,stats};
      fixedSurfaces.set(ctx,cache);
    }
    ctx.save();ctx.resetTransform();ctx.drawImage(cache.image,0,0);ctx.restore();
    count = cache.stats.drawn;
    if (settings.mode === "surface") {
      const moving = objectPainter(ctx,asset,tint,"moving")(scene,scale,metrics);
      return {potential:moving.potential+cache.stats.potential,drawn:count+moving.drawn};
    }
  }
  const ink = settings.mode === "screen" ? inkTarget(ctx,scene,scale) : null;
  const result = objectPainter(ctx,asset,tint,"moving",ink)(scene,scale,metrics);
  if (ink) compositeInk(ctx,ink);
  result.drawn += count;
  return result;
}

function render() {
  const start = performance.now();
  const { width, height } = canvas.getBoundingClientRect();
  if (width === 0 || height === 0) return;

  const pixelRatio = window.devicePixelRatio || 1;
  const pixelWidth = Math.max(1, Math.round(width * pixelRatio));
  const pixelHeight = Math.max(1, Math.round(height * pixelRatio));
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.resetTransform();
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  context.translate(width / 2, height / 2);

  const { potential, drawn } = drawScene(width, height);
  const elapsed = performance.now() - start;
  stats.mode.textContent = controls.mode.selectedOptions[0].textContent;
  stats.cells.textContent = potential;
  stats.glyphs.textContent = drawn;
  stats.time.textContent = `${elapsed.toFixed(2)} ms`;
}

function drawScene(width, height) {
  const visual=displaySettings(settings);
  const scene = visual.object==="House_01"?houseModel(visual.form):scenes[visual.object];
  const sceneWidth = scene.bounds.right - scene.bounds.left;
  const sceneHeight = scene.bounds.bottom - scene.bounds.top;
  const planeScale = referenceHeight / sceneHeight;
  const fit = Math.min(1, width * sceneFill / (sceneWidth * planeScale), height * sceneFill / referenceHeight);
  const resolution = visual.resolution / 100;
  const scale = planeScale * resolution;
  context.scale(fit / resolution, fit / resolution);
  context.translate(-scene.centerX * scale, -scene.centerY * scale);
  context.font = modelFont(visual);
  context.textAlign = "center";
  context.textBaseline = "alphabetic";

  const tint = visual.object === "House_01" && scenePalette ? moonlight : null;
  return paintModel(context, { settings:visual, partsState, motion }, tint, scene, scale);
}

// Controls — управление
const controls = {
  object: document.getElementById("object"),
  mode: document.getElementById("rendering-mode"),
  resolution: document.getElementById("resolution"),
  density: document.getElementById("density"),
  characterSet: document.getElementById("character-set"),
  seed: document.getElementById("seed"),
};
const stats = {
  mode: document.getElementById("stat-mode"),
  cells: document.getElementById("stat-cells"),
  glyphs: document.getElementById("stat-glyphs"),
  time: document.getElementById("stat-time"),
};
const sliderValues = {
  resolution: document.getElementById("resolution-value"),
  density: document.getElementById("density-value"),
};

const partLabels = {
  roof: "Крыша", walls: "Стены", frame: "Каркас", foundation: "Основа",
  door: "Дверь", windows: "Окна", chimney: "Труба",
  top: "Top", left: "Left", right: "Right", bottom: "Bottom", west: "West", back: "Back",
};
const partsList = document.getElementById("parts");
const localSet = document.getElementById("material-character-set");
const materialTarget = document.getElementById("material-target");
const materialSliders = {};
function downloadFile(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
}

function currentMaterials() {
  return selectedMaterials(partsState, settings.object, selectedPart);
}

function syncMaterialControls() {
  const materials = currentMaterials();
  materialTarget.textContent = selectedPart === null ? "Все" : partLabels[selectedPart];
  localSet.value = commonMaterialValue(materials, "characterSet") ?? "";
  for (const [field, { input, output }] of Object.entries(materialSliders)) {
    const value = commonMaterialValue(materials, field);
    const mixed = value === null;
    const values = materials.map(m => m[field]);
    input.value = mixed ? Math.round(values.reduce((a,b) => a+b, 0) / values.length) : value;
    input.toggleAttribute("data-mixed", mixed);
    output.value = mixed ? `${Math.min(...values)}–${Math.max(...values)}%` : `${value}%`;
    input.setAttribute("aria-valuetext", output.value);
  }
  syncArtUI();
}

function syncParts() {
  const list = [[null, "Все"], ...Object.keys(partsState[settings.object]).map(part => [part, partLabels[part]])];
  const buttons = list.map(([part, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(part === selectedPart));
    button.onclick = () => {
      selectedPart = part;
      partsList.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      syncMaterialControls();
    };
    return button;
  });
  partsList.replaceChildren(...buttons);
}

const sliderTemplate = document.getElementById("material-slider");
const slidersContainer = document.getElementById("material-fields");
for (const [field, { label, max }] of Object.entries(materialFields)) {
  const slider = sliderTemplate.content.firstElementChild.cloneNode(true);
  const input = slider.querySelector("input");
  const output = slider.querySelector("output");
  input.id = `material-${field}`;
  input.max = max;
  output.htmlFor.value = input.id;
  const caption = slider.querySelector("label");
  caption.htmlFor = input.id;
  caption.textContent = label;
  materialSliders[field] = { input, output };
  const update = () => {
    setMaterialValue(currentMaterials(), field, input.valueAsNumber);
    if (field !== "density" && field !== "brightness") followEffects();
    syncMaterialControls();
    render();
  };
  input.addEventListener("input", update);
  // A click at the thumb's starting position also resolves a mixed range.
  input.addEventListener("pointerup", () => {
    if (input.hasAttribute("data-mixed")) update();
  });
  (["density", "brightness"].includes(field) ? document.getElementById("basic-fields") : slidersContainer).append(slider);
}

const presetsList = document.getElementById("presets");
localSet.addEventListener("change", () => {
  setMaterialValue(currentMaterials(), "characterSet", localSet.value);
  syncMaterialControls();
  render();
});
document.getElementById("random-material").onclick = () => {
  for (const [part, material] of Object.entries(partsState[settings.object])) {
    if (selectedPart === null || selectedPart === part) randomizeMaterial(part, material);
  }
  followEffects(true);
  syncMaterialControls();
  render();
};
document.getElementById("reset-material").addEventListener("click", () => {
  resetMaterials(currentMaterials());
  followEffects();
  syncMaterialControls();
  render();
});

function syncControls() {
  paletteButton.hidden = settings.object !== "House_01";
  document.getElementById("apply").disabled = settings.object !== "House_01";
  for(const key of ["undo","restore"])document.getElementById(key).hidden=settings.object!=="House_01";
  document.getElementById("cube-note").hidden = settings.object === "House_01";
  canvas.setAttribute("aria-label", `Isometric ASCII rendering of ${settings.object}`);
  for (const [name, control] of Object.entries(controls)) {
    control.value = settings[name];
  }
  for (const [name, output] of Object.entries(sliderValues)) {
    output.value = `${settings[name]}%`;
  }
  controls.seed.removeAttribute("aria-invalid");
}

function switchModel(name="object"){
    if(name==="object"){
      const next=controls.object.value;
      modelDrafts.set(settings.object,structuredClone({settings,motion,selectedPart}));
      const d=modelDrafts.get(next);
      Object.assign(settings,d?.settings||{...DEFAULTS,object:next});
      Object.assign(motion,d?.motion||{mode:"material",time:0,speed:1,playing:false});
      selectedPart=d?.selectedPart??null;
    }else settings[name] = controls[name].value;
    if (name === "object") {
      followEffects();
      syncControls();
      syncParts();
      syncMaterialControls();
    }
    render();
}
for(const name of ["object","mode","characterSet"]){
  controls[name].addEventListener("change",()=>switchModel(name));
}
for (const [name, output] of Object.entries(sliderValues)) {
  controls[name].addEventListener("input", () => {
    settings[name] = controls[name].valueAsNumber;
    output.value = `${settings[name]}%`;
    render();
  });
}

controls.seed.addEventListener("input", () => {
  if (!controls.seed.validity.valid) {
    controls.seed.setAttribute("aria-invalid", "true");
    return;
  }
  controls.seed.removeAttribute("aria-invalid");
  settings.seed = controls.seed.valueAsNumber;
  render();
});
controls.seed.addEventListener("blur", () => {
  controls.seed.value = settings.seed;
  controls.seed.removeAttribute("aria-invalid");
});
document.getElementById("random").addEventListener("click", () => {
  const [seed] = crypto.getRandomValues(new Uint32Array(1));
  settings.seed = seed === settings.seed ? (seed + 1) >>> 0 : seed;
  syncControls();
  render();
});
const ui=id=>document.getElementById(id);
const play=ui('play'),animation=ui('animation'),speed=ui('speed');
let pendingFrame,lastFrame=null;
const dials=['wealth','cut','lit','forest','trade','abyss'];
const recipeKeys=['role','variant','lineage',...dials];
function syncArtUI(){
  const materials=currentMaterials(),shared=k=>commonMaterialValue(materials,k);
  ui('architecture').hidden=settings.object!=='House_01';
  for(const name of recipeKeys){
    ui(name).value=settings.art[name];
    if(dials.includes(name))ui(name+'Value').value=settings.art[name]+'%';
  }
  const influences=dials.slice(1).filter(k=>settings.art[k]>0);
  ui('recipeName').textContent=influences.length?'Влияний · '+influences.length:'Базовый';
  for(const b of presetsList.children)b.setAttribute('aria-pressed',String(b.dataset.name===shared('state')&&shared('lab')==='off'));
  for(const key of ['stage','intensity','stateSeed']){
    const v=shared(key);
    ui(key).value=v??(key==='stateSeed'?'':50);
    if(key!=='stateSeed')ui(key+'Value').value=v===null?'≈':v+'%';
  }
  for(const k of ['loop','transition']){
    ui(k).checked=!!shared(k);ui(k).indeterminate=shared(k)===null;
  }
  const moving=materials.some(m=>active(m,motion.time));
  const still=!materials.some(hasEffects);
  play.disabled=ui('restart').disabled=speed.disabled=still;
  ui('transition').disabled=materials.every(m=>m.state==='Intact');
  play.textContent=moving?'Ⅱ Пауза':'▶ Пуск';
  ui('motion-state').textContent=still?'Статика':moving?'В движении':'Стоп-кадр';
  animation.value=shared('lab')??'';
  speed.value=shared('rate')??'';
}
function refresh(){
  followEffects();syncMaterialControls();render();
}
function architecture(patch){
  settings.art={...settings.art,...patch};
  settings.form=formKey(settings.art);
  syncArtUI();render();
}
for(const k of recipeKeys){
  const change=()=>{
    const v=ui(k).value;
    if(v===''||k!=='role'&&(!Number.isInteger(+v)||+v<0||+v>4294967295)){syncArtUI();return}
    architecture({[k]:k==='role'?v:+v});
  };
  if(dials.includes(k))ui(k).oninput=change;
  else ui(k).onchange=change;
}
ui('plain').onclick=()=>architecture({cut:0,lit:0,forest:0,trade:0,abyss:0});
ui('mix1').onclick=()=>architecture({cut:0,lit:60,forest:40,trade:0,abyss:0});
ui('mix2').onclick=()=>architecture({cut:0,lit:30,forest:0,trade:50,abyss:20});
for(const [name,title] of Object.entries(conditions)){
  const b=document.createElement('button');
  b.dataset.name=name;b.textContent=title;b.title=name;
  b.onclick=()=>{
    for(const m of currentMaterials())setCondition(m,name,motion.time);
    refresh();
  };
  presetsList.append(b);
}
for(const preset of Object.keys(effectPresets)){
  const b=document.createElement('button');b.textContent=preset==='Corrupted'?'Сбой Lab':preset;
  b.onclick=()=>{
    const parts=currentMaterials();
    for(const m of parts){
      setCondition(m,'Intact',motion.time);
      if(preset!=='Stable'){m.lab='material';m.playing=true}
    }
    applyEffectPreset(parts,preset);refresh();
  };
  ui('legacy').append(b);
}
for(const k of ['intensity','stage','stateSeed']){
  const update=()=>{
    const v=ui(k).value;
    if(v!==''&&Number.isInteger(+v)&&+v>=0&&+v<=(k==='stateSeed'?4294967295:100)){
      for(const m of currentMaterials())m[k]=+v;
    }
    refresh();
  };
  if(k==='stateSeed')ui(k).onchange=update;
  else ui(k).oninput=update;
}
function rebase(m){
  m.offset=partTime(m,motion.time);m.epoch=motion.time;
}
ui('transition').onchange=()=>{
  for(const m of currentMaterials())if(m.state!=='Intact'){
    m.transition=ui('transition').checked;m.offset=0;m.epoch=motion.time;
    m.playing=hasEffects(m);
  }
  refresh();
};
ui('loop').onchange=()=>{
  for(const m of currentMaterials()){
    rebase(m);m.loop=ui('loop').checked;
    if(!m.loop)m.offset%=6;
  }
  refresh();
};
animation.onchange=()=>{
  for(const m of currentMaterials()){
    const lab=animation.value;
    if(lab!=='off'){m.state='Intact';m.transition=false}
    m.lab=lab;m.epoch=motion.time;m.offset=0;m.playing=hasEffects(m);
  }
  refresh();
};
speed.onchange=()=>{
  for(const m of currentMaterials()){rebase(m);m.rate=Number(speed.value)}
  refresh();
};
function transport(restart){
  const selection=currentMaterials().filter(hasEffects);
  const pause=!restart&&selection.some(m=>active(m,motion.time));
  for(const m of selection){
    rebase(m);if(restart||!m.loop&&m.offset>=6)m.offset=0;
    m.playing=!pause;
  }
  refresh();
}
play.onclick=()=>transport(false);
ui('restart').onclick=()=>transport(true);
function followEffects(){
  setPlaying(Object.values(partsState[settings.object]).some(m=>active(m,motion.time)));
}
function tick(now){
  if(lastFrame===null)lastFrame=now;
  const elapsed=now-lastFrame;
  if(elapsed>=1000/30-1){
    const materials=Object.values(partsState[settings.object]);
    const before=materials.filter(m=>active(m,motion.time)).length;
    motion.time+=Math.min(elapsed,150)*.001;
    lastFrame=now;
    if(!ui('studio').hidden)render();
    const after=materials.filter(m=>active(m,motion.time)).length;
    if(after!==before)syncArtUI();
    if(!after){setPlaying(false);return}
  }
  pendingFrame=requestAnimationFrame(tick);
}
function setPlaying(value){
  cancelAnimationFrame(pendingFrame);motion.playing=value;lastFrame=null;
  if(value&&!document.hidden)pendingFrame=requestAnimationFrame(tick);
}
const drafts=new Map(),modelDrafts=new Map();
let draftId='mill';
function loadDraft(id,data){
  const d=structuredClone(data||stockHouse(homeForms[id]));
  draftId=id;
  Object.assign(settings,d.settings,{object:'House_01'});
  Object.assign(motion,d.motion,{mode:'material'});
  partsState.House_01=d.partsState.House_01;
  selectedPart=d.part??null;
  syncControls();syncParts();refresh();
}
function selectDraft(slot){
  if(settings.object==='Cube_01'){
    controls.object.value='House_01';
    switchModel();
  }
  if(slot.id===draftId)return;
  drafts.set(draftId,structuredClone({settings,motion,part:settings.object==='House_01'?selectedPart:null,
    partsState:{House_01:partsState.House_01}}));
  loadDraft(slot.id,drafts.get(slot.id)||map.buildings[slot.id].asset);
}
ui('reset').onclick=()=>{
  if(settings.object==='Cube_01'){
    Object.assign(settings,DEFAULTS,{object:'Cube_01'});
    resetMaterials(Object.values(partsState.Cube_01));
    selectedPart=null;syncParts();syncControls();refresh();
  }else loadDraft(draftId);
};
ui('writeJSON').onclick=()=>{
  try{downloadFile(new Blob([JSON.stringify(snapshotHouse(0),null,2)],{type:'application/json'}),'ART-002-'+draftId+'.json')}
  catch(e){toast(e.message)}
};
ui('readJSON').onclick=()=>ui('recipeFile').click();
ui('recipeFile').onchange=async()=>{
  const input=ui('recipeFile'),file=input.files[0],id=draftId;
  if(!file)return;
  try{
    if(file.size>65536)throw Error();
    const copy=validateRecipe(JSON.parse(await file.text()),0);
    if(id!==draftId||settings.object!=='House_01')return;
    loadDraft(id,copy);toast('Рецепт открыт в черновике');
  }catch{toast('Не удалось прочитать рецепт ART-002. Черновик сохранён.')}
  finally{input.value=''}
};
syncControls();syncParts();syncMaterialControls();
new ResizeObserver(render).observe(canvas);
document.addEventListener("visibilitychange",()=>followEffects());
