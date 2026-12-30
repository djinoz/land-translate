import type { PluginManifest } from '@fairground/runtime';

export const manifest: PluginManifest = {
  id: 'dg-land-lexicon',
  version: '1.0.1',
  apiVersion: '1',
  title: 'D&G / Land Lexicon',
  shortDescription: 'A readable field guide to Deleuze, Guattari, and Nick Land — terms, tensions, and conceptual lineages.',
  category: 'focus',
  icon: '⌁',
  accent: '#e06b3c',
  maturity: 'pilot',
  entry: 'native',
  capabilities: {
    persistence: 'cloud',
    authentication: 'optional',
    sharing: 'none',
    leaderboard: 'none',
    network: 'trusted-write',
    notifications: false,
    export: false,
  },
  progress: {
    schemaVersion: 1,
    unit: 'items',
    completionModel: 'percentage',
    streakEnabledByDefault: false,
    supportsResume: true,
    supportsReset: true,
  },
  stateSchemaVersion: 1,
  privacy: { sensitivity: 'low', cloudSyncDefault: 'on' },
  backend: {
    storage: 'trusted-collections',
    callables: [
      { name: 'submitSuggestion', auth: 'email' },
      { name: 'listSuggestions', auth: 'optional' },
      { name: 'reviewSuggestion', auth: 'moderator' },
    ],
    collections: [{ name: 'dgLandSuggestions', access: 'trusted-function-only' }],
    secrets: [],
  },
  routes: ['/term/:slug'],
};
