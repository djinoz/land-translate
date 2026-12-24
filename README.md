# Land Translate

A standalone glossary and translation surface for Deleuze, Guattari, and Nick Land terminology.

## Fairground deployment

The canonical deployed version is [D&G / Land Lexicon in Fairground](https://fg.prismism.com/x/dg-land-lexicon). This repository is also the external ride source loaded by Fairground, so its package contract and `ride/` implementation should be kept in sync with that path.

## Modes

### Standalone app

```sh
npm install
npm run dev
npm test
npm run build
```

It uses the seed corpus in `data/seed/` and the UI under `src/`.

### Fairground ride

This repository also exports the D&G / Land Lexicon as a Fairground external ride. The ride source lives under `ride/` and follows the Fairground package contract:

- package export `.` → `ride/src/index.tsx`
- package export `./manifest` → `ride/src/manifest.ts`
- Fairground runtime state is validated and persisted through the host context
- no Fairground shell code or plugin registration is required in this repository

A Fairground deployment can list this repository in its uncommitted `fairground.rides.json`:

```json
{
  "rides": [
    { "git": "git@github.com:OWNER/land-translate.git", "ref": "main" }
  ]
}
```

From the Fairground repository, `pnpm rides sync` checks it out under `external/`, and the normal Fairground build discovers the two exports above.

For external-ride typechecking, the repository is expected to be checked out at `fairground/external/land-translate`, matching the runtime link in `package.json`:

```sh
pnpm --dir external/land-translate exec tsc -p ride/tsconfig.json
```

The `ride/` implementation is deliberately separate from the standalone app so the corpus and product can evolve independently while the Fairground contract remains explicit.
