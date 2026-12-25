// What the site shows the public, and what it does not yet.
/**
 * The offices are a draft until the owner and counsel say otherwise (CLAUDE.md, "The office"). While this is false, /workplace only answers the addresses that are already shared
 * (/s/<app> and workplace?space=…&app=…): no page leads to it or names an office, no search may list it, and it says that the offices are a work in progress, after the app that the link was about.
 * True shows them: the Offices link in the header and footer, the offices on the front page, the rooms of the work stories in the list of apps, and /workplace in the sitemap.
 */
export const OFFICES_PUBLIC: boolean = false;
