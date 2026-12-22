// Keep only presentation fields from the public feed. Never copy deployment configs or form fields.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './portal-lib.mts';
import { scenePath } from './scene-links.mts';

const file = process.argv[2];
if (!file) throw new Error('Pass the local JSON response from https://hub.ci.computer/api/store');
const source = 'https://hub.ci.computer/api/store';
const input = JSON.parse(fs.readFileSync(file, 'utf8'));
const checked = process.argv[3] || new Date().toISOString().slice(0, 10);
const ids = new Set<string>();
const apps = input.filter(r => r.status === 'published' && r.available).map(r => {
  scenePath(r.id);
  if (ids.has(r.id) || !r.name || typeof r.name !== 'string') throw new Error('Invalid app ' + r.id);
  if (r.priceModel !== 'free' || r.price !== 0 || (r.pricing && r.pricing.type !== 'free')) {
    throw new Error('Review changed pricing before updating ' + r.id);
  }
  ids.add(r.id);
  const privacy = r.privacy?.collects;
  return {
    id: r.id, name: r.name, alternatives: r.replaces || [], categories: r.categories || [],
    price: r.price, model: r.priceModel, currency: r.currency,
    data: privacy?.map(c => c.category) ?? null,
    tracking: privacy?.filter(c => c.used_for_tracking).map(c => c.category) || [],
    ...(r.pricing?.license ? { license: r.pricing.license } : {}),
    ...(r.deprecated ? { deprecated: true } : {}),
  };
}).sort((a,b) => a.id < b.id ? -1 : 1);
if (!apps.length || !/^\d{4}-\d{2}-\d{2}$/.test(checked)) throw new Error('Check feed and snapshot date');
fs.writeFileSync(path.join(ROOT, 'content/story/hub-listings.json'),
  JSON.stringify({ source, checked, apps }, null, 2) + '\n');
console.log(apps.length, 'published listings,', apps.filter(a => a.alternatives.length).length, 'with alternatives');
