import { describe, expect, it } from 'vitest';
import { nameOf } from '../scripts/lives/tell';
import { once, type Form } from '../src/ui/labels';

describe('the name of a thing in a home', () => {
  it.each([
    ['parish-urn', 'A dented tea urn with a brass tap and the stencilled word EPIPHANY, big enough for a funeral.', 'Dented tea urn'],
    ['nine-clocks', 'Nine clocks in three rows on a white wall: a kitchen clock, a station clock.', 'Nine clocks'],
    ['fridge-rota', 'A rota the size of a newspaper in five colours of felt pen.', 'Rota'],
    ['companion-core', 'The Companion Core, dark and flat.', 'Companion Core'],
  ])('is said in the words of its life: %s', (id, thing, name) => { expect(nameOf({ id, thing })).toBe(name); });
  it('is what we call it when its description begins too long for a small sign', () => {
    expect(nameOf({ id: 'wet-sign', thing: 'Seventeen differently coloured hand-painted enamelled plates.' })).toBe('Wet sign');
  });
});

describe('the names of people on an opened home', () => {
  it('stand there once each, where most is told, and leave a dot elsewhere', () => {
    const forms = new Map<string, Form>([['a', 'words'], ['b', 'words'], ['c', 'words'], ['d', 'off'], ['kitchen', 'words']]);
    expect([...once([{ id: 'a', name: 'Samir', rank: 0.4 }, { id: 'b', name: 'Samir', rank: 0.7 }, { id: 'c', name: 'Dalia', rank: 0.1 }, { id: 'd', name: 'Dalia', rank: 0.9 }], forms)])
      .toEqual([['a', 'dot'], ['b', 'words'], ['c', 'words'], ['d', 'off'], ['kitchen', 'words']]);
  });
  it('count the one in front as said, though it has no room', () => {
    expect([...once([{ id: 'a', name: 'Samir', rank: 0.9 }, { id: 'b', name: 'Samir', rank: 0.2 }], new Map<string, Form>([['a', 'words'], ['b', 'dot']]), 'b')]).toEqual([['a', 'dot'], ['b', 'dot']]);
  });
});
