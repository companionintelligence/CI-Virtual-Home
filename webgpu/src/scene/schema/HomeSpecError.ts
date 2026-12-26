export class HomeSpecError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(`This home cannot be built:\n${problems.map((p) => `- ${p}`).join('\n')}`);
    this.name = 'HomeSpecError';
  }
}
