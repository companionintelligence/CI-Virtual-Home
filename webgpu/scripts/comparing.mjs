/** Whether an app may be called an alternative to a service: not where the comparison is held back or where the claims forbid the words. `json` reads a file of this repository. */
export function comparing(json, appName, errorBans) {
  const services = json('content/story/services.json').services, named = new Map(services.flatMap((s) => [s.name, ...s.aliases].map((n) => [n.toLowerCase(), s.id]))), held = new Set(json('content/story/lander.json').hold);
  return (app, service) => !held.has(`${named.get(service.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase())}|${app}`) && !errorBans.some((ban) => ban.test(`${appName(app)}, alternative to ${service}`));
}
