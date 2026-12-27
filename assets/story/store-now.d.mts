type AppRef = string | { id: string } | null | undefined;
/** Whatever shows apps: a scene, a user story, an act, a stop. */
export interface ShowsApps { app?: AppRef; apps?: readonly AppRef[]; xr?: { product: string } | null }
export declare const XR_APPS: Readonly<Record<'Companion Scan' | 'Compass' | 'Atlas' | 'Photo Time Machine' | 'Avatar', string>>;
export declare const storeDay: string;
export declare function appsOf(what: string | ShowsApps): string[];
export declare function mayShow(what: string | ShowsApps): boolean;
export declare function asOffered<T extends { scenes?: readonly ShowsApps[]; userStories?: readonly ShowsApps[] }>(life: T): T;
