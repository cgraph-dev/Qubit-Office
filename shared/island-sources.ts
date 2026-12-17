/** "ready" means a mapping exists. Only an explicit search probes a service. */
export type IslandSourceState = 'off' | 'ready' | 'ok' | 'unavailable';

export type IslandSources = {
  paperclip: {
    state: IslandSourceState;
    issues: { identifier: string; title: string; status: string }[];
  };
  openviking: {
    state: IslandSourceState;
    memories: { uri: string; abstract: string }[];
  };
};
