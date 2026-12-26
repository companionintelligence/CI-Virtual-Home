// What a page needs to know about where it is served: how to reach the root, and the built address of a style or a script.
export interface Ctx {
  /** './' at the root, '../' one folder down, '/' on the 404 page, which answers at any address. */ readonly root: string;
  /** The address of one of the site's own styles or scripts, by its source path under webgpu/. */ asset(source: string): string;
}
export const at = (ctx: Ctx, path: string): string => {
  const bare = path.replace(/^\//, '');
  return bare === '' || bare.startsWith('#') || bare.startsWith('?') ? `${ctx.root}${bare}` : ctx.root + bare;
};
export interface TourTarget { /** An acted scene of the place. */ scene?: string; home?: string; family?: string; beat?: string; member?: string; app?: string; office?: string; /** An hour of the day, 16.5 for half past four. */ tod?: number; entry?: string; /** The home as a visitor finds it: opened, with one of its storeys on top, and one of its rooms in view. */ view?: 'dollhouse' | 'floors'; storey?: number; room?: string }
/** The 3D player: tour?home=…&family=…&beat=… for a home, tour?office=… for an office. */
export function tour(ctx: Ctx, target: TourTarget): string {
  const query = new URLSearchParams();
  for (const key of ['home', 'office', 'family', 'beat', 'member', 'scene', 'app', 'tod', 'entry', 'view', 'storey', 'room'] as const) if (target[key] !== undefined && target[key] !== '') query.set(key, String(target[key]));
  return at(ctx, `tour${query.size ? `?${query}` : ''}`);
}
