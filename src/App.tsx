import { useMemo, useState } from 'react'

import './App.css'
import { seedCorpusEntries, seedCorpusStats, targetLanguageOptions } from './lib/corpus'
import { searchCorpus } from './lib/search'
import type { SeedCorpusEntry } from './types/corpus'

const INITIAL_ENTRY =
  seedCorpusEntries.find((entry) => entry.slug === 'deterritorialization') ?? seedCorpusEntries[0]!
const TYPEAHEAD_LIMIT = 8

function App() {
  const [query, setQuery] = useState(INITIAL_ENTRY?.term ?? '')
  const [selectedTargetLanguage, setSelectedTargetLanguage] = useState('plain-english')
  const [selectedSlug, setSelectedSlug] = useState(INITIAL_ENTRY?.slug ?? '')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const filteredEntries = useMemo(() => searchCorpus(seedCorpusEntries, query), [query])
  const dropdownEntries = filteredEntries.slice(0, TYPEAHEAD_LIMIT)

  const selectedEntry: SeedCorpusEntry | null =
    filteredEntries.find((entry) => entry.slug === selectedSlug) ?? filteredEntries[0] ?? null

  const handleEntrySelect = (entry: SeedCorpusEntry) => {
    setSelectedSlug(entry.slug)
    setQuery(entry.term)
    setIsDropdownOpen(false)
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Land &amp; Deleuze-Guattari Translate</h1>
          <div className="header-subtitle-row">
            <p className="header-subtitle">
              Translate theory-speak into words a normal human can parse.
            </p>
          </div>
        </div>

        <div className="header-stats" aria-label="Corpus summary">
          <span>{seedCorpusStats.totalEntries} terms</span>
          <span>{seedCorpusStats.entriesWithOrigin} with origin/background</span>
        </div>
      </header>

      <section className="translate-card">
        <div className="translate-toolbar">
          <label className="toolbar-field toolbar-search">
            <span>Search terms</span>
            <div className="typeahead-shell">
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setIsDropdownOpen(true)
                }}
                onFocus={() => setIsDropdownOpen(true)}
                onBlur={() => {
                  window.setTimeout(() => setIsDropdownOpen(false), 120)
                }}
                placeholder="Try deterritorialization, rhizome, hyperstition, body without organs…"
              />

              {isDropdownOpen && dropdownEntries.length > 0 ? (
                <div className="typeahead-dropdown" role="listbox" aria-label="Matching terms">
                  {dropdownEntries.map((entry) => (
                    <button
                      key={entry.slug}
                      className={entry.slug === selectedEntry?.slug ? 'typeahead-option active' : 'typeahead-option'}
                      onMouseDown={(event) => {
                        event.preventDefault()
                        handleEntrySelect(entry)
                      }}
                      type="button"
                    >
                      <span className="typeahead-option-head">
                        <strong>{entry.term}</strong>
                        <span className={entry.status === 'seed-current' ? 'badge current' : 'badge candidate'}>
                          {entry.status === 'seed-current' ? 'current' : 'candidate'}
                        </span>
                      </span>
                    </button>
                  ))}
                  {filteredEntries.length > TYPEAHEAD_LIMIT ? (
                    <p className="typeahead-footer">Showing {TYPEAHEAD_LIMIT} of {filteredEntries.length} matches</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </label>

          <label className="toolbar-field toolbar-target">
            <span>Translate to</span>
            <select
              value={selectedTargetLanguage}
              onChange={(event) => setSelectedTargetLanguage(event.target.value)}
            >
              {targetLanguageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <section className="translate-window result-window" aria-label="Translation result">
          <div className="window-header">
            <span className="window-label">
              {targetLanguageOptions.find((option) => option.value === selectedTargetLanguage)?.label ??
                'Plain English'}
            </span>
            {selectedEntry ? (
              <div className="badge-stack">
                <span className={selectedEntry.status === 'seed-current' ? 'badge current' : 'badge candidate'}>
                  {selectedEntry.status === 'seed-current' ? 'current' : 'candidate'}
                </span>
                <span
                  className={
                    selectedEntry.origin_confidence === 'grounded'
                      ? 'badge grounded'
                      : selectedEntry.origin_confidence === 'provisional'
                        ? 'badge provisional'
                        : 'badge blank'
                  }
                >
                  {selectedEntry.origin_confidence}
                </span>
              </div>
            ) : null}
          </div>

          {selectedEntry ? (
            <>
              <article className="translation-surface primary-surface">
                <p className="translation-copy">{selectedEntry.translation}</p>
              </article>

              <div className="detail-grid">
                <article className="translation-surface detail-surface">
                  <div className="detail-heading-row">
                    <p className="panel-label">Origin / background</p>
                    <span
                      className="info-dot"
                      title="Where the term comes from historically or philosophically, so the wording doesn't look like it came out of nowhere."
                      aria-label="Why origin/background matters"
                    >
                      ?
                    </span>
                  </div>
                  <p>
                    {selectedEntry.origin_background ||
                      'Not filled yet for this term. The schema supports it; the explanation just still needs tightening.'}
                  </p>
                </article>

                <article className="translation-surface detail-surface">
                  <p className="panel-label">How D&amp;G / Land use it</p>
                  <p>
                    {selectedEntry.land_dg_usage ||
                      'Not filled yet for this term. This space is for how Deleuze & Guattari, and later Nick Land, bend or specialize the term.'}
                  </p>
                </article>
              </div>
            </>
          ) : (
            <article className="translation-surface empty-state">
              <p className="panel-label">No matches</p>
              <p>
                Nothing matched that search yet. Try a broader term like <code>rhizome</code>,{' '}
                <code>assemblage</code>, <code>hyperstition</code>, or <code>accelerationism</code>.
              </p>
            </article>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
