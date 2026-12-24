import type { FairgroundPlugin, PluginSnapshot } from '@fairground/runtime';
import { mountLexicon } from './app/App';
import { manifest } from './manifest';
import css from './styles.css?inline';
import { entries } from './app/data';

export { manifest };

export const plugin: FairgroundPlugin = {
  manifest,
  create(ctx, initialSnapshot) {
    let mounted: ReturnType<typeof mountLexicon> | undefined;
    let state = initialSnapshot;
    return {
      mount(container) {
        mounted = mountLexicon(ctx, state, container, css);
        return () => mounted?.unmount();
      },
      getSnapshot(): PluginSnapshot {
        const next = mounted?.getState() ?? { selectedSlug: entries[0]!.slug, explored: [] };
        return {
          schemaVersion: manifest.stateSchemaVersion,
          savedAt: new Date().toISOString(),
          state: structuredClone(next),
          progress: { status: next.explored.length ? 'in-progress' : 'not-started', percent: Math.round(next.explored.length / entries.length * 100), label: `${next.explored.length} of ${entries.length} terms explored`, completedUnits: next.explored.length, totalUnits: entries.length },
        };
      },
      restore(snapshot) {
        state = snapshot;
        // Restores normally happen before mount; a mounted ride will be refreshed on next open.
      },
    };
  },
};

export default plugin;
