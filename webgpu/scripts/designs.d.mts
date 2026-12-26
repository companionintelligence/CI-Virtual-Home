import type { Design } from '../src/scene/homes/kit';
export function withModules<T>(use: (load: (file: string) => Promise<Record<string, unknown>>) => Promise<T>): Promise<T>;
export function readDesigns(only?: string, use?: 'home' | 'office'): Promise<Map<string, Design>>;
export function factsOf(design: Design): unknown;
export function hasPlace(spec: object, at: string): boolean;
export function stopsOf(id: string, spec: object): { kept: [string, { at: string }][]; lost: string[] };
