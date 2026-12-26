// What the site shows the public, and what it does not yet.
/**
 * The offices are public, as they were on the site before: the owner decided so on 25 December 2026. They have the Offices link in the header and footer, a place on the front page and in the list of apps,
 * and /workplace is in the sitemap.
 * False takes them back to a draft. Then /workplace only answers the addresses that are already shared (/s/<app> and workplace?space=…&app=…): no page leads to it or names an office, no search may list it,
 * and it says that the offices are a work in progress, after the app that the link was about.
 */
export const OFFICES_PUBLIC: boolean = true;
