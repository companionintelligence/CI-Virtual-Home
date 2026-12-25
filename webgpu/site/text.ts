// Sentences about an app story that both the generator and the scripts in the page write.
import type { AppStory } from '../../assets/story/app-stories.ts';

const joined = (names: readonly string[], last: string): string =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} ${last} ${names[names.length - 1]}` : names[0] ?? '';
/** "Sally, John, Steve and Jean" */
export const list = (names: readonly string[]): string => joined(names, 'and');
/** "Google Drive, Dropbox or iCloud" */
export const either = (names: readonly string[]): string => joined(names, 'or');

/** What a story's app stands beside. */
export const against = (s: Pick<AppStory, 'alternatives' | 'deprecated'>): string =>
  (s.deprecated ? 'Legacy listing. See OpenCode for new installs.' : s.alternatives.length ? `Alternative to ${either(s.alternatives)}` : '');
/** What a story's app is for. */
export const useFor = (s: Pick<AppStory, 'action'>): string =>
  `You could use it to ${s.action.charAt(0).toLowerCase()}${s.action.slice(1).replace(/\.$/, '')}.`;
