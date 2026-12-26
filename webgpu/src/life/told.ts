// What the player knows of a life of content/lives: written into public/stories/<slug>.json by scripts/lives/tell.ts, for homes whose design has a place for it.

/** The Weather of scene/SkyAndLightingSystem, which planning a home must not come upon. */
export interface Sky { hour: number; overcast: number; cloudCover: number; cirrus: number; haze: number; compensation: number }
/** Words that are shown together, a few seconds long. */
export interface Caption { text: string; /** Who says it, in a conversation. */ by?: string; /** The one who speaks is a companion. */ companion?: true }
/** One stop: the thing a household calls its own, a scene of its year, or a person talking with their companion. */
export interface Told {
  kind: 'object' | 'scene' | 'talk'; captions: Caption[]; /** The light of its hour in its month. */ sky?: Sky;
  /** "07:20 on the first Monday in January". */ when?: string; /** The room as the household calls it. */ room?: string; /** Who is there, by name. */ people?: string[];
  /** The companion that prepared it, and whose it is. */ agent?: { name: string; whose: string }; /** Who said yes to it, by name. */ approval?: string;
  /** What the app is good for here. */ why?: string; /** What one of them sees through a headset or a telephone. */ xr?: { product: string; sees: string };
  /** The fine print that belongs beside it. */ print?: string[];
}

/** Something in the home that one can go up to. */
export interface ThingToFind { id: string; name: string; /** What it is, why it is here, and what one could do with it. */ what: string; why: string; use: string; room: string; /** `type@x,z,storey`, see directedPlaces. */ place: string; at?: readonly [number, number, number]; /** Somebody carries it about. */ carried?: true }

/** Hours of the clock: 7.33 for 07:20. */
export interface LivedHour { from: number; to: number; who: string[]; /** A room of the life, "garden", or "away". */ room: string; /** The thing they are at, when it has a place here. */ thing?: string; /** Or where, in words. */ at?: string; doing: string; /** Said by the first of them. */ says?: string }
export interface LivedDay { id: 'weekday' | 'weekend' | 'friday'; name: string; hours: LivedHour[] }
/** What stands for a room of the life in this home: a room of the plan, or a point outdoors. */
export interface LivedRoom { name: string; zone?: string; /** Where a sign for it can hang, when the plan does not say. */ at?: readonly [number, number, number] }

export interface LifeStory { /** What the household has not settled yet. */ question: string; things: ThingToFind[]; days: LivedDay[]; rooms: Record<string, LivedRoom> }
