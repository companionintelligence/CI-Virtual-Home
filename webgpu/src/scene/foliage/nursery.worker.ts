import { drawn, pictureLayer, pictureTexels, surfaceTexels, type Picture } from './detail';
import { grown, growModel, keyOf, type Seed } from './models';
import type { Crop, Needs } from './nursery';

const scope = self as unknown as { onmessage: ((event: MessageEvent<Needs>) => void) | null; postMessage(crop: Crop, transfer: Transferable[]): void };
/** What is still to be made, the next one first, and what the page has been given. */
let seeds: Seed[] = [], pictures: Picture[] = [];
const given = new Set<number | string>();

/** Layers that the page has not been given yet. They are drawn once and handed over. */
function layers(wanted: Iterable<Picture>): Crop['texels'] {
  const out: Crop['texels'] = [];
  for (const picture of wanted) for (const far of [false, true]) { const layer = pictureLayer(picture, far); if (!given.has(layer)) { given.add(layer); out.push([layer, pictureTexels(picture, far)]); drawn.delete(layer); } }
  return out;
}
function give(crop: Crop): void {
  const { texels, model } = crop, lists = [...texels.map(([, own]) => own), ...(model ? [...model.model.levels, ...(model.model.shade ? [model.model.shade] : [])].flatMap(({ words, spheres }) => [words, spheres]) : [])];
  scope.postMessage(crop, [...new Set(lists.map((list) => list.buffer as ArrayBuffer))]);
}

/** One thing at a time, so that another home's plants can come first. */
const step = new MessageChannel(), next = (): void => { step.port2.postMessage(null); };
step.port1.onmessage = () => {
  const seed = seeds.shift();
  if (!seed) { const texels = layers(pictures.splice(0)); if (texels.length > 0) give({ texels }); return; }
  const key = keyOf(seed);
  if (!given.has(key)) { given.add(key); const model = growModel(...seed); grown.delete(key); give({ texels: layers(model.pictures), model: { key, model } }); }
  next();
};
scope.onmessage = ({ data }) => { seeds = [...data.seeds, ...seeds]; pictures = [...data.pictures, ...pictures]; next(); };

const surfaces = surfaceTexels();
drawn.delete(0);
give({ texels: [[0, surfaces]] });
