import type { Resident } from '@opencompanion/harbour';
import { withDeadline } from './deadline';
import { jobs } from './uncloud';

type Tool = 'privacy' | 'alternatives';
type App = { id: string; name: string };
type Result = { summary: string; apps: App[] };
type Request = { resident: Resident; tool: Tool; ticket: string };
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
  if (!record(data) || data.id !== job.slug || !label(data.checkedOn, 32)) throw new Error('Wrong snapshot');
  const source = '\n\nHub snapshot · ' + data.checkedOn;
  if (request.tool === 'privacy' && label(data.privacy, 600)) {
    return { summary: job.app + '\n' + data.privacy + source, apps: [{ id: job.slug, name: job.app }] };
  }
  if (request.tool === 'alternatives' && data.service === job.service && Array.isArray(data.apps)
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
    if (tool !== 'privacy' && tool !== 'alternatives') return;
    this.state = { resident, tool, ticket: String(++this.sequence), phase: 'confirm' };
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
    const path = './quay-tools/' + jobs[resident].slug + '-' + request.tool + '.json';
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
