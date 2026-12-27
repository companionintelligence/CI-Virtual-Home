import type { HarbourLife, Resident, Place } from './life.js';
export declare const service = "https://opencompanion.org/api/harbour-turn";
export declare const supportsHostedCast: (origin: string) => boolean;
export declare function visitorTurn(life: HarbourLife, id: Resident, question: string, hour: number, place?: Place): {
    id: "nell" | "felix" | "liv" | "rose" | "nadia" | "hugo";
    question: string;
    hour: number;
    place: Place;
    step: number;
    bond: string;
    memories: {
        kind: "choice" | "note" | "conversation" | "private" | "witness" | "gossip";
        text: string;
    }[];
    history: string[];
};
export type VisitorTurn = ReturnType<typeof visitorTurn>;
