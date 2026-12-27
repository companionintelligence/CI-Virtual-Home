// Find somebody like you: everybody grown is there, is described by the sentence, and leads to a page that is there.
import { describe, expect, it } from 'vitest';

process.env.LIVES = 'all';
const { DOES, THIRD, WHEN, WITH, doesOf, somebodies, withOf } = await import('../data/people.ts');
const { homes } = await import('../data/homes.ts');
const { mayCompare } = await import('../data/held.ts');
const { renderPage, routes } = await import('../render.ts');
const { lifeAt } = await import('../data/lives.ts');
const asset = (s: string, root: string): string => root + s;

describe('find somebody like you', () => {
  it('has every grown-up of every home once', () => {
    const wanted = homes.flatMap(h => (lifeAt(h.id)?.people ?? h.family.people).filter(p => p.age >= 18).map(p => `family/${lifeAt(h.id)?.slug ?? h.family.slug}#${p.id}`));
    expect(somebodies.filter(s => !s.company).map(s => s.path).filter(p => wanted.includes(p)).sort()).toEqual(wanted.sort());
    expect(new Set(somebodies.map(s => s.path)).size).toBe(somebodies.length);
  });
  it('says of everybody what they do and with whom they live, in words for both sides', () => {
    for (const s of somebodies) { expect(s.does.length, s.name).toBeGreaterThan(0); if (!s.company) expect(s.with.length, s.name).toBeGreaterThan(0); }
    for (const id of [...Object.keys(DOES), ...Object.keys(WHEN), ...Object.keys(WITH)]) expect(THIRD, id).toHaveProperty(id);
    const keys = [...Object.keys(DOES), ...Object.keys(WHEN), ...Object.keys(WITH)];
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('reads a job from its title', () => {
    expect(doesOf('Tram driver on line three', 'shift-worker')).toEqual(['drives']);
    expect(doesOf('Driving examiner', 'money-keeper')).toEqual(['teaches']);
    expect(doesOf('Freelance reporter', 'journalist')).toEqual(['words']);
    expect(doesOf('Something nobody has heard of', 'carer')).toEqual(['cares']);
    const one = { age: 40 };
    expect(withOf([one], one)).toEqual(['alone']);
    expect(withOf([one, { age: 41 }, { age: 5 }], one)).toEqual(['small']);
  });
  it('finds whoever works at night, not whoever says the word', () => {
    const at = (name: string): string[] => somebodies.filter(s => s.name === name).map(s => s.when[0] ?? '');
    for (const name of ['Matthias', 'Chike', 'Ravi', 'Ximena']) expect(at(name), name).toContain('night');
    for (const s of somebodies.filter(s => /Lift engineer|Funeral director|Vet for|clocks/.test(s.job))) expect(s.when[0], s.name).not.toBe('night');
    const near = somebodies.filter(s => s.does[0] === 'cares' && s.when[0] === 'night').map(s => s.name);
    expect(near).toEqual(expect.arrayContaining(['Matthias', 'Chike']));
  });
  it('offers to live by oneself, and says so where nobody does', () => {
    const page = renderPage('people', asset)!;
    expect(page).toContain('<option value="alone"');
    expect(page).toContain('id="alone" hidden');
  });
  it('leads to people and scenes that are there, and names no service a page may not', () => {
    const pages = new Map<string, string>();
    const page = (path: string): string => { if (!pages.has(path)) pages.set(path, renderPage(path, asset)!); return pages.get(path)!; };
    for (const s of somebodies) for (const to of [s.path, ...s.rents.map(r => r.path)]) { const [path, id] = to.split('#'); expect(routes).toContain(path); expect(page(path), to).toContain(`id="${id}"`); }
    for (const s of somebodies) for (const r of s.rents) expect(r.service).not.toMatch(/[|;"]/);
    expect(mayCompare).toBeTypeOf('function');
    expect(renderPage('people', asset)!.match(/data-fine="names-logos-owners"/g)?.length).toBe(1);
  });
});
