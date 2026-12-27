import { describe, expect, it } from 'vitest'
import { seedCorpusEntries } from './corpus'

describe('seed corpus', () => {
  it('includes post-continental philosophy as a provisional context label', () => {
    const entry = seedCorpusEntries.find((item) => item.slug === 'post-continental-philosophy')

    expect(entry).toMatchObject({
      term: 'Post-continental philosophy',
      status: 'seed-candidate',
      origin_confidence: 'provisional',
    })
    expect(entry?.translation).toContain('loose, contested label')
    expect(entry?.land_dg_usage).toContain('Deleuze and Guattari')
  })
})
