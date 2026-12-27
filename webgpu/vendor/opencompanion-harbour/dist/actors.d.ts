import { Group, type Object3D } from 'three';
/** Asset names also select the biped clip bank. Preserve the case of the filenames. */
declare const models: {
    readonly rose: "Female_Adult_09.plum-02.glb";
    readonly liv: "Female_Party_02.low.glb";
    readonly felix: "Male_Adult_04.hd.glb";
    readonly nadia: "Business_Female_04.low.glb";
    readonly nell: "Female_Adult_11.low.glb";
    readonly hugo: "Gardener_Male_01.low.glb";
};
export type ActorName = keyof typeof models;
type Point = {
    x: number;
    y: number;
    z: number;
};
export type HarbourMark = Point & {
    yaw: number;
};
export type ActorPose = HarbourMark & {
    /** Total distance walked in metres. Used to lock the stride to the floor. */
    distance: number;
    /** Blend between the standing and walking clips, from 0 to 1. */
    walking?: number;
    speaking?: boolean;
    attention?: Point;
};
export declare const HANDOFF_SECONDS: number;
export type HandoffStatus = {
    ready: boolean;
    phase: 'open' | 'lift' | 'pass' | 'pair' | 'place' | 'close';
    holder: string;
    door: number;
};
export interface HarbourBench {
    readonly root: Group;
    marks(seconds: number): [ActorPose, ActorPose];
    pose(giver: ActorName, receiver: ActorName, seconds: number, speaker?: ActorName): HandoffStatus;
    reset(): void;
    dispose(): void;
}
export interface HarbourCast {
    load(name: ActorName): Promise<Group>;
    root(name: ActorName): Group | undefined;
    pose(name: ActorName, pose: ActorPose, seconds: number): boolean;
    bench(prop: 'reel' | 'tin', location: HarbourMark): HarbourBench;
    dispose(): void;
}
/**
 * One renderable cast per host scene. The host owns the clock, camera, motion
 * paths and renderer. All inputs use metres and radians in the parent's frame,
 * with zero yaw facing +Z. Calling dispose() only removes this cast's objects.
 */
export declare function createHarbourCast(parent: Object3D, assetBase: string): HarbourCast;
export {};
