"""Supplementary copy-book sources. Read source files only, never execute a page or renderer."""

from __future__ import annotations

import ast
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess

_ROOT = Path(__file__).resolve().parents[1]

# Prefer authored sources over their compiled siblings. Leave generated pages and
# story/catalog data to the main book. Only parse inline JS in the HTML shells.
_SOURCES = {
    "Interactive demos": ("assets/story/demo*.ts", "assets/story/uncloud.ts"),
    "App stories and episodes": ("assets/story/app-stories.ts", "assets/story/episode.ts",
                                 "assets/story/library.ts"),
    "Film cards and captions": ("assets/story/film/**/*.ts", "scripts/film/*.mts",
                                "scripts/render-core-reveal.mts", "scripts/render-uncloud*.mts"),
    "Tour player": ("assets/story/*.ts",),
    "Home viewer": ("assets/viewer*.ts", "assets/immersive.ts", "assets/showcase.ts"),
    "Editor and shot controls": ("assets/ui/*.ts", "room-creator.html"),
    "Workplaces": ("assets/workplace.ts", "assets/workplace-rooms.ts", "scripts/office/assets/*.js"),
    "Gallery and directory": ("portal/**/*.js", "index.html"),
    "Site templates": ("scripts/portal-front.mts", "scripts/portal-gallery.mts",
                       "scripts/portal-pages.mts", "scripts/directory-pages.mts",
                       "scripts/story/pages.mts", "scripts/story/site-lib.mts",
                       "scripts/office/pages.mts", "scripts/office/data.mts", "scripts/store-scenes.mts"),
    "Social and promotional copy": ("scripts/*brand-studio.mts", "scripts/story/build-og.mts"),
}

# Same local TypeScript parser as story/lib/ts-strings.mts. We need raw markup,
# short labels, interpolation positions and context, before its prose filter.
_JS = r"""
import ts from 'typescript';
import fs from 'node:fs';
const out = [];
const fields = /^(?:alt|altText|ariaLabel|aria-label|title|heading|text|textContent|innerText|innerHTML|label|cta|tagline|description|caption|placeholder|message|tip|kicker|detail|action|payoff|question|signoff|hook|subtitle|hint|summary|copy|body|status|tooltip|help|noteText|buttonText|name)$/i;
const ignore = /^(?:className|classList|class|id|href|src|selector|type|rel|target|role|method|cursor|font|fontFamily|style|transition|animation|background|color|display|position|border|boxShadow|codec|path|url|notes|source|note|key|kind|slug|value|event|testId)$/;
function parse(file, source, offset) {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    /.(?:js|html)$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS);
  const line = n => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 + offset;
  function walk(n, ui=false) {
    if (!n || ts.isTypeNode(n) || ts.isImportDeclaration(n) || ts.isExportDeclaration(n) ||
        ts.isThrowStatement(n) || ts.isInterfaceDeclaration(n)) return;
    if (ts.isFunctionDeclaration(n) && /(?:Problems|Checks|Drift|^gateOutput$|^overCap$)/.test(n.name?.text)) return;
    if (ts.isPropertyAssignment(n) || ts.isVariableDeclaration(n)) {
      const k = n.name.text || '';
      if (ts.isPropertyAssignment(n) && ignore.test(k)) return;
      if (n.initializer) walk(n.initializer, fields.test(k) || /(?:Label|Title|Message|_LABELS|_TITLES|^labels$|^stations$|^rooms$)/.test(k) || ui);
      return;
    }
    if (ts.isBinaryExpression(n)) {
      const op = n.operatorToken.kind;
      if (op===ts.SyntaxKind.EqualsToken || op===ts.SyntaxKind.PlusEqualsToken) {
        const k = n.left.name?.text || n.left.text || '';
        if (k!=='name' && !ignore.test(k)) walk(n.right, fields.test(k));
        return;
      }
      if (/^(?:===?|!==?|[<>]=?)$/.test(n.operatorToken.getText(sf))) return;
      if (ui && op===ts.SyntaxKind.PlusToken && !n.getText(sf).includes('<')) {
        const parts=[];
        function flatten(x) {
          if (ts.isBinaryExpression(x) && x.operatorToken.kind===ts.SyntaxKind.PlusToken) {
            flatten(x.left); flatten(x.right);
          } else if (ts.isStringLiteralLike(x)) parts.push(x.text);
          else { parts.push('…'); walk(x,true); }
        }
        flatten(n);
        if (parts.length>1) out.push([file,line(n),parts.join(''),true]);
        return;
      }
      walk(n.left, ui); walk(n.right, ui); return;
    }
    if (ts.isConditionalExpression(n)) { walk(n.whenTrue,ui); walk(n.whenFalse,ui); return; }
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) {
      const name = n.expression.name?.text || n.expression.text || '';
      if (/^(?:log|warn|error|info|debug|assert|require|import|\w*Error|RegExp|URL|fetch|querySelectorAll|querySelector|closest|matches|createElement|createElementNS|getElementById|getObjectByName|getAttribute|setProperty|measureText|matchMedia|failTest|reject|bad|die|check|issue)$/.test(name)) return;
      if (name==='push' && /^(?:errors|warnings|why|problems|issues|notes)\./.test(n.expression.getText(sf))) return;
      if (name==='setAttribute') {
        if (/^(aria-label|aria-description|aria-valuetext|title|alt|placeholder)$/.test(n.arguments[0]?.text)) walk(n.arguments[1],true);
        return;
      }
      if (!ts.isIdentifier(n.expression)) walk(n.expression,ui);
      (n.arguments || []).forEach((a,i) => {
        if (i===0 && /^(?:insertAdjacentHTML|addEventListener|removeEventListener|on|emit|setItem|removeItem|hasAttribute)$/.test(name)) return;
        const visible = /^(?:alert|prompt|confirm|toast|status|notify|announce|fillText|strokeText|label|phrase|line|button|text|append|prepend|createTextNode|insertAdjacentHTML|showError|setStatus|message)$/.test(name)
          || ((name==='el' || name==='element') && i===2) || (name==='mk' && i===1);
        walk(a,visible);
      });
      return;
    }
    if (ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)) {
      let raw = n.text;
      if (ts.isTemplateExpression(n)) {
        raw=n.head.text;
        let previous=n.head;
        for (const s of n.templateSpans) {
          // A placeholder, never the JS expression. Retain source newlines.
          const lines = source.slice(previous.end,s.literal.getStart(sf)).split('\n').length-1;
          raw += (/^(?:icon|svg)\(/.test(s.expression.getText(sf)) ? '' : '…') + '\n'.repeat(lines) + s.literal.text;
          previous=s.literal;
          walk(s.expression,ui);
        }
      }
      if (/[a-z]{2}/i.test(raw)) out.push([file,line(n),raw,ui]);
      return;
    }
    ts.forEachChild(n, child => walk(child,ui));
  }
  walk(sf);
}
for (const file of JSON.parse(fs.readFileSync(0,'utf8'))) {
  const src=fs.readFileSync(file,'utf8');
  if (!file.endsWith('.html')) parse(file,src,0);
  else for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=|importmap|json/i.test(m[1])) continue;
    parse(file,m[2],src.slice(0,m.index+m[0].indexOf('>')+1).split('\n').length-1);
  }
}
process.stdout.write(JSON.stringify(out));
"""


class _Markup(HTMLParser):
    """Split controls and blocks, keeping inline emphasis inside a sentence."""

    inline = {'a', 'em', 'b', 'strong', 'i', 'u', 'small', 'sup', 'sub', 'code'}

    def __init__(self, source):
        super().__init__()
        self.rows = []
        self.parts = []
        self.skip = None
        self.feed(source)
        self.close()
        self.flush()

    def flush(self):
        if self.parts:
            self.rows.append((self.parts[0][0], ''.join(t for _, t in self.parts)))
            self.parts.clear()

    def handle_starttag(self, tag, attrs):
        if self.skip:
            return
        if tag not in self.inline or (tag == 'a' and self.parts and '\n' in self.parts[-1][1]):
            self.flush()
        for key, val in attrs:
            if val and key in {'title', 'alt', 'aria-label', 'aria-description', 'placeholder', 'aria-valuetext'}:
                raw = self.get_starttag_text()
                pos = re.search(r'\s' + key + r'\s*=', raw, re.I)
                offset = raw[:pos.end()].count('\n') if pos else 0
                self.rows.append((self.getpos()[0] + offset, val))
        if tag in {'style', 'script', 'svg'}:
            self.skip = tag

    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip:
                self.skip = None
        elif tag not in self.inline:
            self.flush()

    def handle_data(self, data):
        if self.parts and data.startswith('\n'):
            self.flush()
        if not self.skip and (self.parts or data.strip()):
            first = self.getpos()[0] + data[:len(data)-len(data.lstrip())].count('\n')
            self.parts.append((first, data))


def _inserts(path):
    """Read only the text argument of paint calls and their local label tables."""
    tree = ast.parse(path.read_text(encoding='utf-8'))
    for fn in ast.walk(tree):
        if not isinstance(fn, ast.FunctionDef):
            continue
        sources = {}
        labels = []
        for node in ast.walk(fn):
            if isinstance(node, ast.Assign):
                for target in node.targets:
                    for var in ast.walk(target):
                        if isinstance(var, ast.Name):
                            sources.setdefault(var.id, []).append(node.value)
            elif isinstance(node, ast.For):
                for var in ast.walk(node.target):
                    if isinstance(var, ast.Name):
                        sources.setdefault(var.id, []).append(node.iter)
            elif isinstance(node, ast.Call):
                name = getattr(node.func, 'id', None) or getattr(node.func, 'attr', '')
                if name in {'label', 'text', 'show_text', '_type', '_label'}:
                    index = 1 if name in {'_type', '_label'} else 0
                    if len(node.args) > index:
                        labels.append(node.args[index])
        seen = set()
        while labels:
            node = labels.pop()
            if node in seen:
                continue
            seen.add(node)
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                yield node.lineno, node.value
            elif isinstance(node, ast.Name):
                labels.extend(sources.get(node.id, []))
            elif isinstance(node, ast.IfExp):
                labels.extend((node.body, node.orelse))
            elif isinstance(node, ast.Subscript):
                labels.append(node.value)
            elif isinstance(node, (ast.Tuple, ast.List, ast.BinOp, ast.JoinedStr)):
                labels.extend(ast.iter_child_nodes(node))
            elif isinstance(node, ast.Call) and getattr(node.func, 'id', '') in {'enumerate', 'zip', 'reversed'}:
                labels.extend(node.args)


_NON_COPY = re.compile(
    r'[{}<>_=\\]|https?://|(?:^|\s)(?:[/#.][\w-]+|--\w)|'
    r'\.(?:json|html|tsx?|js|png|jpg|webp|mp4|vtt|svg)\b|'
    r'(?:rgba?|url|calc|var|translate|scale)\(|(?:\d+|…)px\b|'
    r'\b(?:undefined|null|function|const|document|window)\.|'
    r'\b(?:sans-serif|monospace|system-ui|OG Manrope|OG Archivo|MiB)\b|'
    r'^(?:Aa Hh 0123|Hero (?:Display Lead|Power Cord)|Companion Core \(Hero\)|'
    r'Integrated loudness|Audited 3D home marketing|Social video:|Draft for review\.|'
    r'planner v\d|Core centre projects|Core spans |Piano fittings$)', re.I)


def _clean(raw, visible):
    text = ' '.join(html.unescape(raw).split())
    text = re.sub(r'…{2,}', '…', text).replace('….', '…')
    text = re.sub(r'^…(?=[A-Z])|^… … (?=[A-Z])', '', text)
    if not 2 <= len(text) <= 600 or not re.search(r'[A-Za-z]{2}', text):
        return ''
    if _NON_COPY.search(text):
        return ''
    if text in {'left', 'right', 'minus', 'plus', 'reset', 'planned', 'top', 'short',
                'blocked', 'ready', 'error', 'home', 'wall', 'with', 'with …', 'PM',
                '… scene …', '… name', '… and …', '… at …', '… … at …: …', '… of …'}:
        return ''
    if re.fullmatch(r'(?:[a-f\d]{6,8}|[a-z]+(?:[-.:][a-z\d]+)+|[A-Za-z]*[a-z][A-Z]\w*|use strict)', text) and text != 'ci.computer':
        return ''
    if not visible and (not re.match(r'[A-Z0-9“‘(…]', text) or ' ' not in text):
        return ''
    return text


def ui_strings() -> dict[str, list[tuple[str, int, str]]]:
    """Return stable module groups of (repository path, source line, display copy)."""
    files = {}
    for group, patterns in _SOURCES.items():
        for pattern in patterns:
            for path in sorted(_ROOT.glob(pattern)):
                if 'vendor' in path.parts or path.name.endswith('.min.js'):
                    continue
                if path.stem in {'ads-qa', 'canvas-fit', 'mp4-mux', 'webm-mux', 'track',
                                 'poses', 'anchors', 'lake-swan', 'lake-water', 'demo-aurora-props',
                                 'demo-aurora-stage', 'demo-aurora-curtains', 'viewer-sky', 'viewer-daylight'}:
                    continue
                if path.parent.name == 'film' and path.name == 'qa.mts':
                    continue
                files.setdefault(path.relative_to(_ROOT).as_posix(), group)
    result = subprocess.run(
        ['node', '--input-type=module', '-e', _JS], cwd=_ROOT,
        input=json.dumps(list(files)), text=True, encoding='utf-8',
        stdout=subprocess.PIPE, check=True)
    groups = {}
    seen = set()

    def add(group, file, line, raw, visible):
        text = _clean(raw, visible)
        # The main book already contains static page furniture. Retain variable
        # templates, fallbacks and substantive prose from the page generators.
        if group == 'Site templates' and '…' not in text and len(text.split()) < 5:
            return
        if text and (file, line, text) not in seen:
            groups.setdefault(group, []).append((file, line, text))
            seen.add((file, line, text))

    for file, line, raw, visible in json.loads(result.stdout):
        group = files[file]
        if re.search(r'</?[a-z][^>]*>', raw, re.I):
            for offset, value in _Markup(raw).rows:
                add(group, file, line + offset - 1, value, True)
        else:
            add(group, file, line, raw, visible)
    for path in [*_ROOT.glob('scripts/film/*_inserts.py'), _ROOT/'scripts/compose-uncloud.py']:
        for line, value in _inserts(path):
            add("Video inserts and credits", path.relative_to(_ROOT).as_posix(), line, value, True)
    return {name: sorted(rows) for name, rows in groups.items()}
