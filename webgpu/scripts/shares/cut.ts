import { parseSync } from 'vite';
import { EVERYTHING } from '../../src/scene/shares.ts';

/**
 * Takes the bundle of a worker apart, so that a place fetches the code it runs and not that of every other place (plugin.ts).
 *
 * A bundle is one long list of declarations that know each other by their names. The larger functions among them, and those in tables such as the furniture's, can be taken out: a stand-in of the same
 * name stays, and passes every call on to the function once its file is there. What stays behind is not touched.
 */

/** As the parser hands it over. */
interface Node { type: string; start: number; end: number; [key: string]: any }
/** Somebody says the name of a declaration. */
interface Use { of: Piece; name: string; start: number; end: number; how: 'call' | 'value' | 'member' | 'write'; /** `{ name }`, which is short for `{ name: name }`. */ short: boolean }
/** A declaration of the bundle, a function in one of its tables, or whatever else it does. */
interface Piece {
  /** The file it comes from and its name there, which another bundle of the same sources gives it as well. */ id: string;
  names: string[]; start: number; end: number; uses: Use[]; /** Null for whatever is no function. */ fn: Node | null; /** The statement, where it declares several things at once. */ among: Node | null;
  /** The functions in this table that could be taken out. */ inner: Piece[]; /** Set for these: where to put a stand-in, and the name of a method. */ at: { start: number; method: string | null } | null;
  /** It has to stay where it is: it loads other files, or knows what it was called on. */ bound: boolean;
}

/** Characters from which on a function is worth a stand-in. */
const LEAST = 200;
/** How large a share of the places has to run a function for it to stay in the file that all of them fetch. With less, the first home is a little lighter and every further one heavier. */
const COMMON = 2 / 3;

const isFunction = (n: Node): boolean => n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression';
const isNode = (v: unknown): v is Node => typeof v === 'object' && v !== null && typeof (v as Node).type === 'string';
function* childrenOf(n: Node): Iterable<Node> { for (const key in n) { const v: unknown = n[key]; if (isNode(v)) yield v; else if (Array.isArray(v)) for (const c of v) if (isNode(c)) yield c; } }

/** The names that a pattern declares. */
function namesIn(p: Node | null, out: string[] = []): string[] {
  if (p?.type === 'Identifier') out.push(p.name as string);
  else if (p?.type === 'ObjectPattern') for (const q of p.properties as Node[]) namesIn(q.type === 'RestElement' ? q.argument : q.value, out);
  else if (p?.type === 'ArrayPattern') for (const q of p.elements as (Node | null)[]) namesIn(q, out);
  else if (p?.type === 'AssignmentPattern') namesIn(p.left, out);
  else if (p?.type === 'RestElement') namesIn(p.argument, out);
  return out;
}
/** The names that `var` declares for a whole function, however deep inside of it. */
function varsIn(n: Node, out: string[] = []): string[] {
  if (n.type === 'VariableDeclaration' && n.kind === 'var') for (const d of n.declarations as Node[]) namesIn(d.id, out);
  for (const c of childrenOf(n)) if (!isFunction(c) && c.type !== 'ClassBody') varsIn(c, out);
  return out;
}
/** The names that statements declare for the block they stand in. */
const declaredBy = (statements: readonly Node[]): string[] => statements.flatMap((s) => (s.type === 'VariableDeclaration' && s.kind !== 'var' ? (s.declarations as Node[]).flatMap((d) => namesIn(d.id)) : (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') && s.id ? [s.id.name as string] : []));
/** Whether a function speaks of `this`, its own or, as an arrow, that of what is around it. */
function knowsThis(fn: Node): boolean {
  const go = (n: Node): boolean => n.type === 'ThisExpression' || n.type === 'Super' || (n.type !== 'FunctionDeclaration' && n.type !== 'FunctionExpression' && n.type !== 'ClassBody' && [...childrenOf(n)].some(go));
  return [...childrenOf(fn)].some(go);
}

/** Reads a bundle: its pieces, and what each of them says of the others. */
function read(code: string): Piece[] {
  const { program, comments, errors } = parseSync('bundle.js', code, { preserveParens: false });
  if (errors[0]) throw new Error(`A worker's bundle cannot be read: ${errors[0].message}`);
  // The bundler writes the name of every module over what comes from it.
  const files = comments.filter((c) => c.type === 'Line' && /^ \S+\.\w+$/.test(c.value) && (c.start === 0 || code[c.start - 1] === '\n')).map((c) => ({ from: c.start, name: c.value.trim() }));
  if (files.length === 0) throw new Error('A worker\'s bundle does not say which files it is made of (experimental.attachDebugInfo).');
  let file = -1;
  const pieces: Piece[] = [], byName = new Map<string, Piece>();
  const add = (names: string[], node: Node, fn: Node | null, among: Node | null): Piece => {
    while (files[file + 1] && files[file + 1]!.from <= node.start) file++;
    const piece: Piece = { id: `${files[file]?.name ?? ''}|${names.map(plain).join('+')}`, names, start: node.start, end: node.end, uses: [], fn, among, inner: [], at: null, bound: !!fn && knowsThis(fn) };
    pieces.push(piece);
    for (const name of names) byName.set(name, piece);
    return piece;
  };
  const roots: [Piece, Node][] = [];
  for (const s of program.body as Node[]) {
    if (s.type === 'FunctionDeclaration') roots.push([add([s.id.name], s, s, null), s]);
    else if (s.type === 'VariableDeclaration') for (const d of s.declarations as Node[]) roots.push([add(namesIn(d.id), d, d.init && isFunction(d.init) ? d.init : null, s), d]);
    else roots.push([add([], s, null, null), s]);
  }

  let piece: Piece, /** The names that hide those at the top, from the outside in. */ hidden: Set<string>[] = [], /** The way to where we are in a table, or null inside of whatever is no table. */ path: string[] | null = null;
  const within = (names: readonly string[], work: () => void): void => { hidden.push(new Set(names)); work(); hidden.pop(); };
  const say = (n: Node, how: Use['how'], short = false): void => { const of = byName.get(n.name); if (of && !hidden.some((names) => names.has(n.name))) piece.uses.push({ of, name: n.name, start: n.start, end: n.end, how, short }); };
  /** What a pattern works out, and what it writes to if it declares nothing. */
  const pattern = (p: Node | null, writes: boolean): void => {
    if (!p) return;
    if (p.type === 'Identifier') { if (writes) say(p, 'write'); }
    else if (p.type === 'ObjectPattern') for (const q of p.properties as Node[]) { if (q.type === 'RestElement') pattern(q.argument, writes); else { if (q.computed) visit(q.key); pattern(q.value, writes); } }
    else if (p.type === 'ArrayPattern') for (const q of p.elements as (Node | null)[]) pattern(q, writes);
    else if (p.type === 'AssignmentPattern') { pattern(p.left, writes); visit(p.right); }
    else if (p.type === 'RestElement') pattern(p.argument, writes);
    else visit(p);
  };
  const body = (fn: Node): void => {
    const was = path;
    path = null;
    within([...(fn.type === 'FunctionExpression' && fn.id ? [fn.id.name as string] : []), ...(fn.params as Node[]).flatMap((p) => namesIn(p)), 'arguments'], () => {
      for (const p of fn.params as Node[]) pattern(p, false);
      if (fn.body.type === 'BlockStatement') within([...varsIn(fn.body), ...declaredBy(fn.body.body)], () => { for (const s of fn.body.body as Node[]) visit(s); }); else visit(fn.body);
    });
    path = was;
  };
  /** A function in a table is a piece of its own if it is large enough. */
  const own = (fn: Node, at: { start: number; method: string | null }): void => {
    if (!path || fn.end - fn.start < LEAST || fn.generator || knowsThis(fn)) { body(fn); return; }
    const table = piece, one: Piece = { id: `${table.id}.${path.join('.')}`, names: [], start: fn.start, end: fn.end, uses: [], fn, among: null, inner: [], at, bound: false };
    table.inner.push(one);
    piece = one; body(fn); piece = table;
  };
  const step = (name: string, work: () => void): void => { path?.push(name); work(); path?.pop(); };
  const visit = (n: Node): void => {
    switch (n.type) {
      case 'Identifier': say(n, 'value'); return;
      case 'MemberExpression': if (n.object.type === 'Identifier') say(n.object, 'member'); else visit(n.object); if (n.computed) visit(n.property); return;
      case 'CallExpression': {
        const { callee } = n;
        // What is called at once is not worth taking out, and what a function is given may be called by it.
        if (callee.type === 'Identifier') say(callee, 'call'); else if (isFunction(callee)) body(callee); else visit(callee);
        (n.arguments as Node[]).forEach((a, i) => { step(String(i), () => { visit(a); }); });
        return;
      }
      case 'ObjectExpression': for (const p of n.properties as Node[]) {
        if (p.type === 'SpreadElement') { visit(p.argument); continue; }
        if (p.computed) visit(p.key);
        const { key, value } = p, name = p.computed ? '?' : String(key.name ?? key.value);
        step(name, () => { if (p.shorthand) say(value, 'value', true); else if (p.kind !== 'init') body(value); else if (p.method) own(value, { start: p.start, method: p.computed ? null : code.slice(key.start, key.end) }); else visit(value); });
      } return;
      case 'ArrayExpression': (n.elements as (Node | null)[]).forEach((e, i) => { if (e) step(String(i), () => { visit(e); }); }); return;
      case 'FunctionDeclaration': body(n); return;
      case 'FunctionExpression': case 'ArrowFunctionExpression': own(n, { start: n.start, method: null }); return;
      case 'ClassDeclaration': case 'ClassExpression': {
        const was = path;
        path = null;
        if (n.superClass) visit(n.superClass);
        within(n.id ? [n.id.name] : [], () => { for (const m of n.body.body as Node[]) { if (m.type === 'StaticBlock') { within([...varsIn(m), ...declaredBy(m.body)], () => { for (const s of m.body as Node[]) visit(s); }); continue; } if (m.computed) visit(m.key); if (m.value) visit(m.value); } });
        path = was;
        return;
      }
      case 'BlockStatement': within(declaredBy(n.body), () => { for (const s of n.body as Node[]) visit(s); }); return;
      case 'ForStatement': within(n.init?.type === 'VariableDeclaration' ? declaredBy([n.init]) : [], () => { for (const c of [n.init, n.test, n.update, n.body]) if (c) visit(c); }); return;
      case 'ForInStatement': case 'ForOfStatement': within(n.left.type === 'VariableDeclaration' ? declaredBy([n.left]) : [], () => { if (n.left.type === 'VariableDeclaration') visit(n.left); else pattern(n.left, true); visit(n.right); visit(n.body); }); return;
      case 'SwitchStatement': visit(n.discriminant); within(declaredBy((n.cases as Node[]).flatMap((c) => c.consequent as Node[])), () => { for (const c of n.cases as Node[]) { if (c.test) visit(c.test); for (const s of c.consequent as Node[]) visit(s); } }); return;
      case 'CatchClause': within(namesIn(n.param), () => { pattern(n.param, false); visit(n.body); }); return;
      case 'VariableDeclaration': for (const d of n.declarations as Node[]) { pattern(d.id, false); if (d.init) visit(d.init); } return;
      case 'AssignmentExpression': pattern(n.left, true); visit(n.right); return;
      case 'UpdateExpression': pattern(n.argument, true); return;
      case 'LabeledStatement': visit(n.body); return;
      case 'BreakStatement': case 'ContinueStatement': return;
      case 'ImportExpression': case 'MetaProperty': piece.bound = true; if (n.source) visit(n.source); return;
      case 'ImportDeclaration': return;
      case 'ExportNamedDeclaration': for (const s of n.specifiers as Node[]) if (s.local.type === 'Identifier') say(s.local, 'value'); return;
      default: for (const c of childrenOf(n)) visit(c);
    }
  };
  for (const [one, node] of roots) {
    piece = one; hidden = []; path = null;
    if (one.fn) body(one.fn);
    else if (one.among) { pattern(node.id, false); path = []; if (node.init) visit(node.init); }
    else visit(node);
  }
  return pieces;
}
/** Where a name is taken twice, the bundler adds a number. */
const plain = (name: string): string => name.replace(/\$\d+$/, '');

/** Fetches the shares, so none of it can be in one. */
const FETCHES = 'src/scene/shares.ts|';
/** The functions that could be taken out. */
function loose(pieces: readonly Piece[]): Piece[] {
  const all = [...pieces, ...pieces.flatMap((p) => p.inner)], bound = new Set<Piece>();
  // Written to, or asked for what it is besides a function: a stand-in would not do.
  for (const p of all) for (const { of, how } of p.uses) { if (how === 'write') { bound.add(p); bound.add(of); } else if (how === 'member') bound.add(of); }
  return all.filter((p) => p.fn && !p.id.startsWith(FETCHES) && !p.bound && !bound.has(p) && !p.fn.generator && p.end - p.start >= LEAST);
}

/** Puts texts into a text, each in place of what stands between two characters of it. */
function edited(text: string, edits: { start: number; end: number; put: string }[], from = 0, to = text.length): string {
  let out = '', at = from;
  for (const { start, end, put } of [...edits].sort((a, b) => a.start - b.start || a.end - b.end)) { out += text.slice(at, start) + put; at = end; }
  return out + text.slice(at, to);
}

/** The bundle with a mark in every function that could be taken out: once called, it sets its own of `$marks`. The functions, by the numbers of their marks. */
export function marked(code: string): { code: string; ids: string[] } {
  const functions = loose(read(code)), edits = functions.flatMap(({ fn }, i) => {
    const { start, end, type } = fn!.body as Node;
    return type === 'BlockStatement' ? [{ start: start + 1, end: start + 1, put: `$marks[${i}]=1;` }] : [{ start, end: start, put: `($marks[${i}]=1,(` }, { start: end, end, put: '))' }];
  });
  return { code: `const $marks = globalThis.$marks = new Uint8Array(${functions.length});\n${edited(code, edits)}`, ids: functions.map((p) => p.id) };
}

export interface Cut {
  /** What all places fetch. `files` says where the share of each place is. */ base(files: Readonly<Record<string, string>>): string;
  /** What each place fetches besides, and what has all of it. */ shares: Map<string, string>;
}
/** Takes out of a bundle what few places run. `runs`: the places that run a function, by its id; one that is not there stays. */
export function cut(code: string, runs: ReadonlyMap<string, ReadonlySet<string>>, places: readonly string[]): Cut {
  const pieces = read(code), taken = loose(pieces).filter(({ id }) => { const by = runs.get(id); return by !== undefined && by.size < places.length * COMMON; });
  // Those with a name first: their stand-ins are made in one go.
  taken.sort((a, b) => Number(a.names.length === 0) - Number(b.names.length === 0));
  const number = new Map(taken.map((p, i) => [p, i])), named = taken.filter((p) => p.names.length > 0);

  // Small functions that only these call go with them. There may be several copies then, so nobody may hold on to one.
  const users = new Map<Piece, Use[]>(), from = new Map<Use, Piece>(), small = new Set<Piece>();
  for (const p of [...pieces, ...pieces.flatMap((q) => q.inner)]) for (const use of p.uses) { from.set(use, p); const list = users.get(use.of); if (list) list.push(use); else users.set(use.of, [use]); }
  for (let more = true; more;) {
    more = false;
    for (const p of pieces) if (p.fn && !p.bound && !small.has(p) && !number.has(p) && p.end - p.start < LEAST && users.has(p) && !p.uses.some((u) => u.how === 'write')
      && users.get(p)!.every((u) => u.how === 'call' && (from.get(u) === p || number.has(from.get(u)!) || small.has(from.get(u)!)))) { small.add(p); more = true; }
  }

  /** What the shares are given by the base, and where each of it is in the list. */
  const lent = new Map<string, number>(), place = (what: string): number => { let at = lent.get(what); if (at === undefined) lent.set(what, at = lent.size); return at; };
  /** Declarations that get another value later on: these have to be asked for it every time. */
  const changing = new Set([...from.keys()].filter((use) => use.how === 'write').map((use) => use.of));
  const share = (own: readonly Piece[]): string => {
    const here = new Set(own), needs = new Map<string, number>();
    for (const p of here) for (const { of } of p.uses) if (small.has(of)) here.add(of);
    const text = [...here].sort((a, b) => a.start - b.start).map((p) => {
      const edits = p.uses.flatMap(({ of, name, start, end, how, short: brief }) => {
        const instead = (text: string): { start: number; end: number; put: string }[] => [{ start, end, put: brief ? `${name}: ${text}` : text }];
        if (changing.has(of)) { needs.set(`now$${name}`, place(`() => ${name}`)); return instead(`now$${name}()`); }
        if (here.has(of) && (how === 'call' || !number.has(of))) return [];
        if (!here.has(of)) { needs.set(name, place(name)); return []; }
        // A function that is passed on is known to everybody else by its stand-in.
        needs.set(`its$${name}`, place(name));
        return instead(`its$${name}`);
      }), written = edited(code, edits, p.start, p.end);
      if (p.at) return `const at$${number.get(p)} = ${p.at.method === null ? '' : p.fn!.async ? 'async function' : 'function'}${written};`;
      return p.among ? `const ${written};` : written;
    });
    return `export default ({ ${[...needs].map(([name, at]) => `${at}: ${name}`).join(', ')} }) => {\n${text.join('\n')}\nreturn { ${own.map((p) => `${number.get(p)}: ${p.at ? `at$${number.get(p)}` : p.names[0]}`).join(', ')} };\n};\n`;
  };
  const shares = new Map([...places.map((home): [string, string] => [home, share(taken.filter((p) => runs.get(p.id)!.has(home)))]), [EVERYTHING, share(taken)]]);

  const gone = (p: Piece): boolean => number.has(p) || small.has(p), edits: { start: number; end: number; put: string }[] = [], statements = new Map<Node, Piece[]>();
  for (const p of pieces) {
    if (p.among) { const list = statements.get(p.among); if (list) list.push(p); else statements.set(p.among, [p]); } else if (gone(p)) edits.push({ start: p.start, end: p.end, put: '' });
    for (const i of p.inner) if (number.has(i)) edits.push({ start: i.at!.start, end: i.end, put: `${i.at!.method === null ? '' : `${i.at!.method}: `}$standIn(${number.get(i)})` });
  }
  for (const [statement, list] of statements) {
    if (list.every(gone)) edits.push({ start: statement.start, end: statement.end, put: '' });
    // From the end of the one before to its own, with the comma; the first one goes with the comma after it.
    else list.forEach((p, i) => { if (gone(p)) edits.push(list.slice(0, i).every(gone) ? { start: p.start, end: list[i + 1]!.start, put: '' } : { start: list[i - 1]!.end, end: p.end, put: '' }); });
  }
  const rest = edited(code, edits);
  return {
    shares,
    base: (files) => `const $shares = globalThis.$shares = { files: ${JSON.stringify(files)}, code: [], missed: false, load: (file) => import('./' + file) };
const $standIn = (i) => (...given) => { const own = $shares.code[i]; if (!own) { $shares.missed = true; throw new Error('This part of the program has not been fetched.'); } return own(...given); };
const [${named.map((p) => p.names[0]).join(', ')}] = Array.from({ length: ${named.length} }, (_, i) => $standIn(i));
${rest}
$shares.take = ({ default: part }) => { Object.assign($shares.code, part([${[...lent.keys()].join(', ')}])); };
`,
  };
}
