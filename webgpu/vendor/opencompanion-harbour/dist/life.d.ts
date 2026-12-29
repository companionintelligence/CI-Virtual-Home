/** Renderer-independent harbour residents. All positions, meetings and physical confirmations come from the host. */
export declare const residents: readonly ["rose", "liv", "felix", "nadia", "nell", "hugo"];
export type Resident = (typeof residents)[number];
export type Place = 'home' | 'studio' | 'yard' | 'screen' | 'shop' | 'market';
export declare const placeNames: Record<Place, string>;
export declare const profiles: Record<Resident, {
    name: string;
    role: string;
    persona: string;
}>;
export type Routine = {
    place: Place;
    activity: string;
};
export type Memory = {
    id: string;
    text: string;
    kind: 'note' | 'conversation' | 'choice' | 'private' | 'witness' | 'gossip';
    from?: Resident;
};
type Answer = 0 | 1;
export type Story = {
    step: number;
    host: Resident;
    place: Place;
    title: string;
    line: string;
    choices: [string, string] | [];
    bond: string;
};
export declare class HarbourLife {
    private state;
    private readonly storage;
    private readonly offset;
    private generation;
    constructor(storage?: Storage | null, now?: number);
    private now;
    private morning;
    private opening;
    private save;
    private add;
    routine(id: Resident, hour: number): Routine;
    story(): Story;
    /** Called after a verified local action. Only the participants and explicit nearby witnesses learn the result. */
    choose(choice: Answer, witnesses?: readonly Resident[]): string;
    /** A physical meeting can transfer one public fact. Notes and conversation text never become news. */
    meet(a: Resident, b: Resident): string | undefined;
    greet(id: Resident, hour: number, place?: Place): string;
    memories(id: Resident): Memory[];
    remember(id: Resident, text: string): void;
    /** Host-authored progress after a verified action. Never pass visitor input. */
    recordMilestone(id: Resident, text: string, previous?: string): boolean;
    /** An edit supersedes any pending inference and becomes a private note. */
    correct(id: Resident, memoryId: string, replacement: string): void;
    forget(id: Resident, memoryId: string): void;
    get revision(): number;
    recordTurn(id: Resident, question: string, reply: string): void;
    restartStory(): void;
    reset(): void;
}
export {};
