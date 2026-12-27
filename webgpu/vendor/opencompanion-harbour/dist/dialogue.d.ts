import { type HarbourLife, type Resident, type Place } from './life.js';
export type DialogueOptions = {
    /** After the visitor opts into OpenCompanion on a supported site. */
    hosted?: boolean;
    hour: number;
    place?: Place;
    signal?: AbortSignal;
    /** Explicit opt-in. Only a URL on the embedding application's origin is eligible. */
    endpoint?: string;
    model?: string;
};
export type Reply = {
    text: string;
    source: 'browser' | 'server' | 'local' | 'hosted';
};
/** One turn per resident. Leaving, replacing a turn or editing a memory invalidates its pending reply. */
export declare function converse(life: HarbourLife, id: Resident, text: string, options: DialogueOptions): Promise<Reply>;
