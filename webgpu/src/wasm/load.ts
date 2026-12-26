const modules = new Map<string, WebAssembly.Module | null>();

/** A new instance of a compiled kernel, so its memory goes back when it is dropped. Null where the engine has no WebAssembly, or lacks its four-wide instructions. */
export function instance<Kernel>(code: string): Kernel | null {
  let module = modules.get(code);
  if (module === undefined) {
    try { module = new WebAssembly.Module(Uint8Array.from(atob(code), (c) => c.charCodeAt(0))); } catch { module = null; }
    modules.set(code, module);
  }
  try { return module && new WebAssembly.Instance(module).exports as Kernel; } catch { return null; }
}

/** What every kernel offers: its memory, and room in it. */
export interface Room { memory: WebAssembly.Memory; reserve(bytes: number): number }
/** Copies a list into a kernel and returns its address there. */
export function put({ memory, reserve }: Room, list: Float64Array | Float32Array | Int32Array | Uint32Array | Int16Array | Uint8Array): number {
  const at = reserve(list.byteLength);
  new Uint8Array(memory.buffer, at).set(new Uint8Array(list.buffer, list.byteOffset, list.byteLength));
  return at;
}
