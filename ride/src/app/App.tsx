import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { FairgroundPluginContext, PluginSnapshot, ProgressSummary } from '@fairground/runtime';
import { bySlug, entries, isLandAdjacent, searchEntries, stats, type LexiconEntry } from './data';
import numogramUrl from '../assets/numogram.svg';

type State = { selectedSlug: string; explored: string[] };
const DEFAULT = entries[0]!.slug;
function stateFrom(snapshot?: PluginSnapshot): State {
  const raw = (snapshot?.state ?? {}) as Partial<State>;
  const explored = Array.isArray(raw.explored) ? [...new Set(raw.explored.filter((s): s is string => typeof s === 'string' && bySlug.has(s)))] : [];
  return { selectedSlug: typeof raw.selectedSlug === 'string' && bySlug.has(raw.selectedSlug) ? raw.selectedSlug : DEFAULT, explored };
}
function progress(state: State): ProgressSummary {
  const done = state.explored.length;
  return { status: done ? (done >= entries.length ? 'complete' : 'in-progress') : 'not-started', percent: Math.round(done / entries.length * 100), label: `${done} of ${entries.length} terms explored`, completedUnits: done, totalUnits: entries.length };
}

export function mountLexicon(ctx: FairgroundPluginContext, snapshot: PluginSnapshot | undefined, container: HTMLElement, css: string) {
  const initial = stateFrom(snapshot);
  let state = initial;
  let replaceMountedState: ((next: State) => void) | undefined;
  const save = () => { ctx.progress.report(progress(state)); ctx.storage.requestSave(); };
  const root = document.createElement('div'); root.className = 'fg-dgl';
  const style = document.createElement('style'); style.textContent = css; container.append(style, root);
  const App = () => {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<'all' | 'D&G' | 'Land'>('all');
    const [current, setCurrent] = useState(state.selectedSlug);
    const [open, setOpen] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [suggestion, setSuggestion] = useState('');
    const [suggestionState, setSuggestionState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [suggestionError, setSuggestionError] = useState('');
    const [isOwner, setIsOwner] = useState(false);
    const [adminSuggestions, setAdminSuggestions] = useState<Array<{ id: string; term: string; suggestion: string; submitterNickname: string; status: string; createdAt: string }>>([]);
    const [adminError, setAdminError] = useState('');
    replaceMountedState = (next) => {
      state = next;
      setCurrent(next.selectedSlug);
      setQuery(bySlug.get(next.selectedSlug)?.term ?? '');
      setOpen(false);
    };
    const results = useMemo(() => searchEntries(query).filter((entry) => filter === 'all' || (filter === 'D&G' ? entry.school === 'D&G' : isLandAdjacent(entry.school))), [query, filter]);
    const selected = bySlug.get(current) ?? entries[0]!;
    const choose = (entry: LexiconEntry) => {
      state = { selectedSlug: entry.slug, explored: state.explored.includes(entry.slug) ? state.explored : [...state.explored, entry.slug] };
      setCurrent(entry.slug); setQuery(entry.term); setOpen(false); ctx.navigation.setSubRoute(`/term/${entry.slug}`); save();
    };
    useEffect(() => {
      let live = true;
      void ctx.account.isOwner().then((owner: boolean) => {
        if (!live || !owner || !ctx.functions) return;
        setIsOwner(true);
        return ctx.functions.call<Array<{ id: string; term: string; suggestion: string; submitterNickname: string; status: string; createdAt: string }>>('listSuggestions', {}).then(setAdminSuggestions).catch((error: unknown) => setAdminError(error instanceof Error ? error.message : 'Could not load suggestions'));
      });
      return () => { live = false; };
    }, [ctx]);

    useEffect(() => {
      const match = /^\/term\/([a-z0-9-]+)$/.exec(ctx.navigation.subRoute);
      if (match && bySlug.has(match[1]!)) choose(bySlug.get(match[1]!)!);
    }, []);
    return <main className="dgl-shell">
      <div className="dgl-watermarks" aria-hidden="true">
        <div className="dgl-numogram-tiles" style={{ backgroundImage: `url(${numogramUrl})` }} />
        <svg className="dgl-watermark dgl-numogram" viewBox="0 0 520 520" role="presentation">
          <g className="dgl-numogram-lines" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="260" cy="260" r="214" /><circle cx="260" cy="260" r="160" /><circle cx="260" cy="260" r="96" />
            <path d="M260 46v428M46 260h428M109 109l302 302M411 109 109 411" />
            <path d="M260 46 109 109 46 260l63 151 151 63 151-63 63-151-63-151z" />
            <path d="M260 100 121 180v160l139 80 139-80V180z" />
          </g>
          <g className="dgl-numogram-numbers" fill="currentColor" fontFamily="monospace" fontSize="22" textAnchor="middle">
            <text x="260" y="34">0</text><text x="427" y="116">1</text><text x="486" y="267">2</text><text x="407" y="430">3</text>
            <text x="260" y="504">4</text><text x="108" y="430">5</text><text x="34" y="267">6</text><text x="94" y="116">7</text>
            <text x="260" y="268">8</text><text x="260" y="176">9</text>
          </g>
        </svg>
        <svg className="dgl-watermark dgl-land-sketch" viewBox="0 0 260 330" role="presentation">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path strokeWidth="3" d="M75 108c-6-42 16-80 63-87 46-7 78 22 78 69 0 23-8 47-25 64-12 13-19 30-18 49l-8 74c-2 20-19 34-40 34h-31c-24 0-43-18-43-42v-65c0-22 9-40 24-54z" />
            <path strokeWidth="2" d="M75 107c19-23 34-29 54-31 18-2 32-11 43-27 13 11 22 27 25 47M87 139c11 5 20 5 31 0m23 0c11 5 20 5 31 0M107 172c18 9 35 9 52 0M127 139c-2 12-1 20 5 28" />
            <path strokeWidth="2" d="M83 208c29 14 66 15 100 0M84 245c31 14 65 14 98 0M108 281c14-6 29-6 44 0" />
            <path strokeWidth="1.5" d="M61 90c-13 19-16 44-9 65m151-83c18 18 25 43 22 67M45 302c50 14 111 14 170-1" />
          </g>
          <text x="130" y="319" fill="currentColor" fontFamily="monospace" fontSize="10" textAnchor="middle">N. LAND / 1990s</text>
        </svg>
        <svg className="dgl-watermark dgl-land-sketch dgl-land-sketch-two" viewBox="0 0 260 330" role="presentation">
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path strokeWidth="3" d="M75 108c-6-42 16-80 63-87 46-7 78 22 78 69 0 23-8 47-25 64-12 13-19 30-18 49l-8 74c-2 20-19 34-40 34h-31c-24 0-43-18-43-42v-65c0-22 9-40 24-54z" />
            <path strokeWidth="2" d="M75 107c19-23 34-29 54-31 18-2 32-11 43-27 13 11 22 27 25 47M87 139c11 5 20 5 31 0m23 0c11 5 20 5 31 0M107 172c18 9 35 9 52 0M127 139c-2 12-1 20 5 28" />
            <path strokeWidth="1.5" d="M61 90c-13 19-16 44-9 65m151-83c18 18 25 43 22 67M45 302c50 14 111 14 170-1" />
          </g>
        </svg>
        <svg className="dgl-watermark dgl-cigarette" viewBox="0 0 300 90" role="presentation">
          <g fill="none" stroke="currentColor" strokeLinecap="round">
            <path strokeWidth="3" d="M20 59c54-5 113-4 172 0l61 5c13 1 22-6 25-16" />
            <path strokeWidth="2" d="M193 57l11-20 17 3-8 20M229 61l18 2" />
            <path strokeWidth="1.5" d="M244 28c-8-11 9-14 1-25m19 28c-9-12 10-17 0-28m20 31c-8-9 7-14 0-23" />
          </g>
          <text x="150" y="84" fill="currentColor" fontFamily="monospace" fontSize="9" textAnchor="middle">MACHINIC DESIRE / SMOKE SIGNAL</text>
        </svg>
        <svg className="dgl-watermark dgl-cigarette dgl-cigarette-two" viewBox="0 0 300 90" role="presentation">
          <g fill="none" stroke="currentColor" strokeLinecap="round">
            <path strokeWidth="3" d="M20 59c54-5 113-4 172 0l61 5c13 1 22-6 25-16" />
            <path strokeWidth="2" d="M193 57l11-20 17 3-8 20M229 61l18 2" />
            <path strokeWidth="1.5" d="M244 28c-8-11 9-14 1-25m19 28c-9-12 10-17 0-28m20 31c-8-9 7-14 0-23" />
          </g>
        </svg>
        <div className="dgl-ccru-stamp">CCRU<br /><span>SWARM / MELTDOWN / HYPERSTITION</span></div>
        <div className="dgl-ccru-stamp dgl-ccru-stamp-two">CCRU / 1990s<br /><span>CYBERNETIC CULTURE</span></div>
      </div>
      <header className="dgl-hero">
        <div className="dgl-kicker">FIELD GUIDE / CONCEPTUAL TRANSLATION</div>
        <h1>D&G <span>/</span> Land <em>Lexicon</em></h1>
        <p>Make the dense stuff legible without making it harmless. Explore the terms, their lineages, and the points where Deleuze & Guattari diverge from Nick Land.</p>
        <a className="dgl-about-link" href="https://djinoz.substack.com/p/app-d-and-g-land-lexicon" target="_blank" rel="noreferrer">About this lexicon on Substack ↗</a>
        <div className="dgl-meta"><span>{stats.total} terms</span><span>{stats.dg} D&G anchors</span><span>{stats.land} Land / crossover terms</span><span>{state.explored.length} explored</span></div>
      </header>
      <section className="dgl-workbench">
        <div className="dgl-toolbar">
          <div className="dgl-search-wrap">
            <label htmlFor="dgl-search">Find a term</label>
            <input id="dgl-search" value={query} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder="Try reterritorialization, meltdown, becoming…" />
            {open && results.length > 0 ? <div className="dgl-dropdown">{results.slice(0, 9).map((entry) => <button key={entry.slug} onMouseDown={(e) => { e.preventDefault(); choose(entry); }}><strong>{entry.term}</strong><small>{entry.school}</small></button>)}{results.length > 9 ? <small className="dgl-more">Showing 9 of {results.length}</small> : null}</div> : null}
          </div>
          <div className="dgl-filters" aria-label="Filter terms">{(['all', 'D&G', 'Land'] as const).map((value) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All' : value}</button>)}</div>
          <button className="dgl-map-button" onClick={() => setShowMap(!showMap)}>{showMap ? 'Hide map' : 'Concept map'}</button>
        </div>
        {showMap ? <div className="dgl-map"><strong>Read the map as tensions, not a ladder.</strong><span>flows → assemblages → territories → deterritorialization → reterritorialization</span><span>desiring-machines → machinic desire → technocapital → meltdown</span><small>D&G and Land share a vocabulary, but not a political destination. The orange terms are the crossover zone.</small></div> : null}
        <div className="dgl-layout">
          <aside className="dgl-list" aria-label="Terms">{results.map((entry) => <button key={entry.slug} className={entry.slug === selected.slug ? 'selected' : ''} onClick={() => choose(entry)}><span>{entry.term}</span><small>{entry.school}</small>{state.explored.includes(entry.slug) ? <i aria-label="explored">✓</i> : null}</button>)}{results.length === 0 ? <p>No matching terms. Try fewer words.</p> : null}</aside>
          <article className="dgl-detail">
            <div className="dgl-detail-head"><div><div className="dgl-kicker">{selected.school}</div><h2>{selected.term}</h2></div><span className="dgl-status">{state.explored.includes(selected.slug) ? 'EXPLORED' : 'NEW'}</span></div>
            <p className="dgl-translation">{selected.translation}</p>
            <div className="dgl-panels"><section><h3>Lineage</h3><p>{selected.lineage}</p></section><section><h3>How it works here</h3><p>{selected.usage}</p></section></div>
            <section className="dgl-caution"><h3>Keep the distinction alive</h3><p>{selected.caution}</p></section>
            <section className="dgl-relations"><h3>Nearby concepts</h3><div>{selected.relations.map((relation) => <button key={relation} onClick={() => bySlug.has(relation) && choose(bySlug.get(relation)!)}>{relation}</button>)}</div></section>
            <section className="dgl-suggestion" aria-label="Suggest an improvement">
              <h3>Suggest an improvement</h3>
              <p>Found a sharper translation, lineage, or distinction? Send it to the review queue.</p>
              {ctx.user.kind === 'signed-in' ? <form style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center' }} onSubmit={async (event) => {
                event.preventDefault();
                if (!suggestion.trim() || !ctx.functions) return;
                const nickname = await ctx.account.requestNickname('Suggestions are shown under your nickname, never your email.');
                if (!nickname) return;
                setSuggestionState('sending'); setSuggestionError('');
                try {
                  await ctx.functions.call('submitSuggestion', { termSlug: selected.slug, term: selected.term, suggestion: suggestion.trim() });
                  setSuggestion(''); setSuggestionState('sent');
                } catch (error) {
                  setSuggestionState('error'); setSuggestionError(error instanceof Error ? error.message : 'Suggestion could not be sent');
                }
              }}>
                <textarea style={{ minHeight: '4.5rem', height: '4.5rem', resize: 'vertical', width: '100%', padding: '10px' }} value={suggestion} maxLength={2000} onChange={(event) => { setSuggestion(event.target.value); setSuggestionState('idle'); }} placeholder="What should be clearer, better sourced, or more precise?" aria-label="Suggestion" />
                <button style={{ justifySelf: 'start', alignSelf: 'center', padding: '12px 18px' }} type="submit" disabled={!suggestion.trim() || suggestionState === 'sending'}>{suggestionState === 'sending' ? 'Sending…' : 'Send suggestion'}</button>
                {suggestionState === 'sent' ? <small>Thanks — it is in the review queue.</small> : null}
                {suggestionState === 'error' ? <small role="alert">{suggestionError}</small> : null}
              </form> : <small>Sign in through Fairground to send a suggestion.</small>}
            </section>
            {isOwner ? <section className="dgl-admin" aria-label="D&G suggestion review">
              <h3>Admin review</h3>
              {adminError ? <p role="alert">{adminError}</p> : null}
              {adminSuggestions.length === 0 ? <p>No suggestions are waiting for review.</p> : adminSuggestions.map((item) => <article key={item.id}>
                <strong>{item.term} · {item.submitterNickname}</strong><small>{item.status}</small><p>{item.suggestion}</p>
                {item.status === 'await-review' ? <div><button onClick={async () => { await ctx.functions?.call('reviewSuggestion', { id: item.id, status: 'approved' }); setAdminSuggestions((items) => items.map((x) => x.id === item.id ? { ...x, status: 'approved' } : x)); }}>Approve</button><button onClick={async () => { await ctx.functions?.call('reviewSuggestion', { id: item.id, status: 'rejected' }); setAdminSuggestions((items) => items.map((x) => x.id === item.id ? { ...x, status: 'rejected' } : x)); }}>Reject</button></div> : null}
              </article>)}
            </section> : null}
            <footer className="dgl-sources"><strong>Read alongside</strong><a className="dgl-canonical" href={selected.canonicalUrl} target="_blank" rel="noreferrer">Canonical reference ↗</a>{selected.sources.map((source) => source.startsWith('http') ? <a key={source} href={source} target="_blank" rel="noreferrer">Open source</a> : <span key={source}>{source}</span>)}</footer>
          </article>
        </div>
      </section>
      <div className="dgl-note">{ctx.user.kind === 'signed-in' ? 'Your explored terms are saved to your Fairground account.' : 'Browsing is open. Sign in through Fairground to save your explored terms and resume anywhere.'}</div>
    </main>;
  };
  const reactRoot = createRoot(root);
  reactRoot.render(<App />);
  ctx.progress.report(progress(state));
  return {
    root,
    style,
    getState: () => state,
    restore: (next: PluginSnapshot) => replaceMountedState?.(stateFrom(next)),
    unmount: () => { replaceMountedState = undefined; reactRoot.unmount(); style.remove(); root.remove(); },
  };
}
