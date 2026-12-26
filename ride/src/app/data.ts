import corpus from '../data/corpus.json';

export type School = 'D&G' | 'Land' | 'D&G / Land' | 'Land / D&G' | 'Land / neoreaction' | 'Land / CCRU' | 'Land / AI accelerationism' | 'Yarvin / Moldbug' | 'Yarvin / Moldbug / Land' | 'Moldbug / Land' | 'Accelerationism';
export interface LexiconEntry {
  term: string; slug: string; school: School; translation: string; lineage: string; usage: string;
  relations: string[]; caution: string; sources: string[]; canonicalUrl: string;
}
const canonicalOverrides: Record<string, string> = {
  // Primary texts and publisher/academic pages take precedence over generic
  // encyclopaedia searches. The CCRU URL is intentionally preserved exactly.
  'desiring-machines': 'https://deleuze.cla.purdue.edu/wp-content/uploads/2023/03/AO-I-4-January-18-72-English_0.pdf',
  assemblage: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  'body-without-organs': 'https://www.cambridge.org/core/books/abs/thousand-plateaus-and-philosophy/november-28-1947-how-do-you-make-yourself-a-body-without-organs/5B45B9AC3EC2DE5993443C4B3CC6DD53',
  deterritorialization: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  reterritorialization: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  'line-of-flight': 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  rhizome: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  plateau: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  multiplicity: 'https://www.kritike.org/journal/issue_19/reyes_december2016.pdf',
  becoming: 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  minoritarian: 'https://www.pomoculture.org/2013/09/18/myriad-little-connections-minoritarian-movements-in-the-postmodernism-debate/',
  'abstract-machine': 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  'social-machine': 'https://search.worldcat.org/title/9826668',
  'capitalist-axiomatic': 'https://deleuze.cla.purdue.edu/wp-content/uploads/2020/02/AO-I-8-March-7-72-English-Translation-2023.pdf',
  schizoanalysis: 'https://search.worldcat.org/title/9826668',
  'anti-oedipus': 'https://search.worldcat.org/title/9826668',
  'machinic-phylum': 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  'dark-enlightenment': 'https://keithanyan.github.io/TheDarkEnlightenment.epub/TheDarkEnlightenment.pdf',
  accelerationism: 'http://www.ccru.net/swarm1/1_melt.htm',
  'capital-as-artificial-intelligence': 'https://www.nothinghuman.org/guides/capitalism-as-artificial-intelligence',
  inhumanism: 'http://readthis.wtf/writing/nick-land-an-experiment-in-inhumanism/',
  technocapital: 'https://mitpress.mit.edu/9780955308789/fanged-noumena/',
  'cybernetic-culture': 'https://www.nothinghuman.org/works/canon',
  'machinic-desire': 'https://archive.org/stream/nick-land-writings/Texts/Essays/Land%20-%20Machinic%20Desire%20(Textual%20Practice)%20(1993)_djvu.txt',
  'primary-secondary-property': 'https://vincentl3.substack.com/p/a-conversation-with-nick-land-part-a4f',
  neocameralism: 'https://vincentl3.substack.com/p/a-conversation-with-nick-land-part-a4f',
  patchwork: 'https://vincentl3.substack.com/p/a-conversation-with-nick-land-part-a4f',
  cathedral: 'https://vincentl3.substack.com/p/a-conversation-with-nick-land-part-a4f',
  // User-specified canonical CCRU source; retain the literal http URL.
  meltdown: 'http://www.ccru.net/swarm1/1_melt.htm',
  exit: 'https://keithanyan.github.io/TheDarkEnlightenment.epub/TheDarkEnlightenment.pdf',
  'partial-objects': 'https://search.worldcat.org/title/9826668',
  'celibate-machines': 'https://search.worldcat.org/title/9826668',
  'anti-production': 'https://deleuze.cla.purdue.edu/wp-content/uploads/2020/02/AO-I-8-March-7-72-English-Translation-2023.pdf',
  socius: 'https://deleuze.cla.purdue.edu/wp-content/uploads/2023/03/AO-I-2-Dec-14-71-English_0.pdf',
  'line-of-abolition': 'https://www.upress.umn.edu/9780816614028/a-thousand-plateaus/',
  hyperstition: 'https://xenopraxis.net/readings/ccru_lemuriantimewar.pdf',
  numogram: 'http://www.ccru.net/declab.htm',
  xenosystem: 'https://legrandcontinent.eu/fr/wp-content/uploads/sites/2/2025/06/XENOSYSTEMS_FRAGMENTS-1.pdf',
  'recursive-self-improvement': 'https://www.youtube.com/watch?v=XAwVRZ6BMkU&list=WL&index=7',
  'c-m-c': 'https://www.marxists.org/archive/marx//works/download/pdf/Capital-Volume-I.pdf',
  'm-c-m-prime': 'https://www.marxists.org/archive/marx//works/download/pdf/Capital-Volume-I.pdf',
  'l-acc': 'https://syntheticedifice.files.wordpress.com/2013/06/accelerate.pdf',
  'r-acc': 'https://www.nothinghuman.org/concepts/right-accelerationism',
  'e-acc': 'https://theeacc.com/',
  'z-acc': 'https://parallaxoptics.com/2020/03/16/on-z-acc/',
  'overturning-platonism': 'https://plato.stanford.edu/entries/deleuze/',
  simulacrum: 'https://plato.stanford.edu/entries/deleuze/',
  'difference-and-repetition': 'https://cup.columbia.edu/book/difference-and-repetition/9780231081597/',
  'image-of-thought': 'https://plato.stanford.edu/entries/deleuze/',
  'deleuzian-reversal-of-platonism': 'https://www.cambridge.org/core/books/abs/cambridge-companion-to-deleuze/deleuzian-reversal-of-platonism/FEB88F2958C654A9D874E653DB7B55AB',
  'object-oriented-ontology': 'https://plato.stanford.edu/entries/speculative-realism/',
  'post-structuralism': 'https://plato.stanford.edu/entries/deleuze/',
  processual: 'https://plato.stanford.edu/entries/process-philosophy/',
  'speculative-realism': 'https://plato.stanford.edu/entries/speculative-realism/',
};
const firstUrl = (sources: string[]): string | undefined => sources.map(source => source.match(/https?:\/\/\S+/)?.[0]).find(Boolean)?.replace(/[),.;]+$/, '');
const fallbackReference = (entry: { term: string; slug: string }): string => `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(entry.term)}`;
export const entries = (corpus as Omit<LexiconEntry, 'canonicalUrl'>[]).map(entry => ({
  ...entry,
  // Prefer the source's own URL, then a curated canonical page, and finally a
  // stable reference search so no definition is left without a link.
  canonicalUrl: firstUrl(entry.sources) ?? canonicalOverrides[entry.slug] ?? fallbackReference(entry),
}));
export const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
export const isLandAdjacent = (school: School): boolean => school.includes('Land') || school.includes('Yarvin') || school.includes('Moldbug');
export const stats = { total: entries.length, dg: entries.filter((e) => e.school === 'D&G').length, land: entries.filter((e) => isLandAdjacent(e.school)).length };

export function normalize(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function searchEntries(query: string): LexiconEntry[] {
  const q = normalize(query);
  if (!q) return entries;
  const tokens = q.split(' ').filter(Boolean);
  return entries.filter((entry) => tokens.every((token) => normalize([
    entry.term, entry.school, entry.translation, entry.lineage, entry.usage, entry.relations.join(' '), entry.caution,
  ].join(' ')).includes(token))).sort((a, b) => {
    const aStart = normalize(a.term).startsWith(q) ? 1 : 0;
    const bStart = normalize(b.term).startsWith(q) ? 1 : 0;
    return bStart - aStart || a.term.localeCompare(b.term);
  });
}
