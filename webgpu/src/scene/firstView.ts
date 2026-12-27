import type { HomePlan } from './plan';

/** From where a closed home is seen first: from its best side where a design names one, from the street otherwise. A file of its own, so that a page with a little house loads nothing of the planning. */
export const firstView = ({ viewpoint, shown }: Pick<HomePlan, 'viewpoint' | 'shown'>): HomePlan['viewpoint'] => shown ?? viewpoint;
