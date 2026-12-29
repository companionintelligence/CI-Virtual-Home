import type { Resident } from '@opencompanion/harbour';
import { withDeadline } from './deadline';
import { jobs } from './uncloud';

export const hubActions = [
  { tool: 'privacy', label: 'Check app privacy', title: 'App privacy', ask: 'read the Hub privacy label for' },
  { tool: 'alternatives', label: 'Find alternatives', title: 'Compare apps', ask: 'find alternatives to' },
  { tool: 'costs', label: 'Check Hub costs', title: 'App costs', ask: 'read the Hub price and possible extra costs for' },
  { tool: 'setup', label: 'Check app setup', title: 'App setup', ask: 'read the package tag, processor types and hardware notes for' },
] as const;
type Action = typeof hubActions[number];
type App = { id: string; name: string };
type Result = { summary: string; apps: App[] };
type Request = { resident: Resident; action: Action; ticket: string };
type Status = Request & (
  | { phase: 'confirm' | 'reading' | 'failed' }
  | { phase: 'done'; result: Result }
);

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function label(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max &&
    !/[\u0000-\u001f\u007f]/.test(value);
}
function app(value: unknown): value is App {
  return record(value) && typeof value.id === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(value.id)
    && label(value.name, 100);
}

// Parse only the requested projection. Destinations are constructed by the UI,
// never supplied by a model or by a URL in a listing.
function read(request: Request, data: unknown): Result {
  const job = jobs[request.resident];
  const { tool } = request.action;
  if (!record(data) || data.id !== job.slug || !label(data.checkedOn, 32)) throw new Error('Wrong snapshot');
  const source = '\n\nHub snapshot · ' + data.checkedOn;
  const single = (detail: string) => ({ summary: job.app + '\n' + detail + source, apps: [{ id: job.slug, name: job.app }] });
  if (tool === 'privacy' && label(data.privacy, 600)) return single(data.privacy);
  if (tool === 'costs' && label(data.priceLine, 64) && label(data.costNote, 200)) {
    return single(data.priceLine + '. ' + data.costNote);
  }
  if (tool === 'setup' && label(data.version, 64) && Array.isArray(data.archs) &&
    data.archs.length > 0 && data.archs.length <= 6 && data.archs.every(arch => label(arch, 24)) &&
    Array.isArray(data.hardware) && data.hardware.length <= 3 && data.hardware.every(note => label(note, 300))) {
    return single(['Hub package tag · ' + data.version, 'Server processors · ' + data.archs.join(', '),
      ...data.hardware, 'Check your Core before installing.'].join('\n'));
  }
  if (tool === 'alternatives' && data.service === job.service && Array.isArray(data.apps)
    && data.apps.length <= 6 && data.apps.every(app) && data.apps.every(item => item.id !== job.slug)) {
    const apps = data.apps.map(({ id, name }) => ({ id, name }));
    const names = [job.app, ...apps.map(item => item.name)];
    return {
      summary: 'Alternatives to ' + job.service + '\n' + names.join(' · ') +
        (apps.length ? '' : '\nThis snapshot has no other match.') + source,
      apps: [{ id: job.slug, name: job.app }, ...apps],
    };
  }
  throw new Error('Invalid snapshot');
}

/** Only the current prompt can authorize one read. There is no saved grant. */
export class HubTools {
  private sequence = 0;
  private active?: AbortController;
  private state?: Status;
  get current(): Readonly<Status> | undefined { return this.state; }

  request(resident: Resident, tool: string) {
    this.cancel();
    const action = hubActions.find(item => item.tool === tool);
    if (action) this.state = { resident, action, ticket: String(++this.sequence), phase: 'confirm' };
  }

  cancel() {
    this.state = undefined;
    this.active?.abort();
    this.active = undefined;
  }

  async allow(resident: Resident, ticket: string) {
    const request = this.state;
    if (request?.phase !== 'confirm' || request.ticket !== ticket || request.resident !== resident) return;
    this.state = { ...request, phase: 'reading' };
    const controller = this.active = new AbortController();
    const path = './quay-tools/' + jobs[resident].slug + '-' + request.action.tool + '.json';
    try {
      const result = await withDeadline(controller.signal, 6500, async signal => {
        const response = await fetch(path, {
          mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal,
        });
        if (!response.ok) throw new Error('Unavailable');
        return read(request, await response.json());
      });
      if (this.active === controller) this.state = { ...request, phase: 'done', result };
    } catch {
      if (this.active === controller) this.state = { ...request, phase: 'failed' };
    } finally {
      if (this.active === controller) this.active = undefined;
    }
  }
}
