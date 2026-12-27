// What stands at the head of a script is its help. Every script here imports this file before anything else: asked with --help or -h it prints that comment and ends, before
// anything is loaded, built, drawn or written.
import { readFileSync } from 'node:fs';

/** The comment that a script begins with, without its slashes. */
export function helpOf(file) {
  const lines = readFileSync(file, 'utf8').split('\n'), end = lines.findIndex((l) => !l.startsWith('//'));
  return lines.slice(0, end < 0 ? lines.length : end).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
}

if (process.argv.slice(2).some((a) => a === '--help' || a === '-h')) {
  console.log(helpOf(process.argv[1]));
  process.exit(0);
}
