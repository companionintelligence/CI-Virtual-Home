// The kit for the homes: everything a design needs, from one place. docs/DESIGN.md explains it with examples.
export * from './home';
export { along, at, end, mid, type Corners, type P, type Where } from './measure';
export type { StairLook } from './stairs';
export { kitchen, type KitchenLook, type Kitchen } from './kitchen';
export { arrange, bath, laundry, type BathLook, type Wanted } from './bath';
export { bed, coats, companionCore, curtains, desk, dining, fireplace, lounge, pictures, shelves, television, wardrobe, windowSeat, type Desk, type DiningLook, type Lounge, type LoungeLook } from './furnish';
export * from './garden';
export { coreRack, deskFor, desks, meeting, reception, toolBench, type OfficeLook } from './office';
export { balcony, pantry, playground, porch, stairLift, underStairs } from './built';
