/** Loads a design with a server of vite's. What the kit objects to while the file is read ends the program with the sentence and the line of the design, without the stack of the tools. */
export async function loadDesign(vite, file) {
  try { return await vite.ssrLoadModule(file); } catch (e) {
    vite.ssrFixStacktrace(e);
    const line = String(e.stack).split('\n').find((l) => l.includes(file.split('/').at(-1)) && /:\d+:\d+/.test(l)), at = /:(\d+):\d+\)?$/.exec(line ?? '')?.[1];
    console.error(`${file}${at ? `, line ${at}` : ''}: ${e.message}`);
    process.exit(1);
  }
}
