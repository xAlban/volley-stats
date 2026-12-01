import { DataType, NotionDataRow, NotionNotation, RallyRow } from '@/types'
import { actionTendency } from '@/utils/metrics'

// ---- Statistic catalogue: single definition per statistic ----
// ---- Rate / rating statistics are the MEAN of a per-action score
//      (e.g. attack efficiency: kill = +1, error = -1, other = 0). This
//      makes pooling across matches exact (pool actions, not percentages)
//      and gives a variance for significance checks. Count statistics are
//      per-match SUMS and are only described, never tested. ----

export type StatGroup =
  | 'attack'
  | 'serve'
  | 'reception'
  | 'defense'
  | 'block'
  | 'set'
  | 'overall'
  | 'team'

export type StatUnit = 'pct' | 'signedPct' | 'rating' | 'count'

// ---- Counted things, pluralised in the `stats.nouns` messages ----
export type StatNoun =
  | 'attacks'
  | 'serves'
  | 'receptions'
  | 'digs'
  | 'blocks'
  | 'sets'
  | 'actions'
  | 'receivingRallies'
  | 'servingRallies'
  | 'rallies'

// ---- Label and description: `stats.<id>.label` / `.description` messages ----
interface StatBase {
  id: string
  group: StatGroup
  unit: StatUnit
  higherIsBetter: boolean
  // ---- Minimum actions/rallies in a match before the value counts ----
  minSample: number
  // ---- Counted things ("attacks", "rallies") ----
  noun: StatNoun
  // ---- 'team' = needs rally data, only meaningful for the whole team ----
  scope: 'both' | 'team'
  signed?: boolean
}

export interface ActionStat extends StatBase {
  source: 'actions'
  kind: 'mean' | 'sum'
  filter: (r: NotionDataRow) => boolean
  score: (r: NotionDataRow) => number
}

export interface RallyStat extends StatBase {
  source: 'rallies'
  kind: 'mean' | 'sum'
  filter: (r: RallyRow) => boolean
  score: (r: RallyRow) => number
}

export type StatDef = ActionStat | RallyStat

// ---- Score helpers ----
const ofType = (t: DataType) => (r: NotionDataRow) => r.type === t
const is = (q: NotionNotation) => (r: NotionDataRow) => (r.value === q ? 1 : 0)
const positive = (r: NotionDataRow) =>
  r.value === '++' || r.value === '+' ? 1 : 0
const efficiency = (r: NotionDataRow) =>
  r.value === '++' ? 1 : r.value === '/' ? -1 : 0
// ---- Standard 0-3 pass rating ----
const PASS_POINTS: Record<NotionNotation, number> = {
  '++': 3,
  '+': 2,
  '-': 1,
  '/': 0,
}
const SCORING_TYPES: DataType[] = ['attaque', 'service', 'bloc']

export const STATS: StatDef[] = [
  // ---- Attack ----
  {
    id: 'attack_eff',
    group: 'attack',
    unit: 'signedPct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'attacks',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('attaque'),
    score: efficiency,
  },
  {
    id: 'attack_kill',
    group: 'attack',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'attacks',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('attaque'),
    score: is('++'),
  },
  {
    id: 'attack_error',
    group: 'attack',
    unit: 'pct',
    higherIsBetter: false,
    minSample: 5,
    noun: 'attacks',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('attaque'),
    score: is('/'),
  },
  // ---- Serve ----
  {
    id: 'serve_eff',
    group: 'serve',
    unit: 'signedPct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'serves',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('service'),
    score: efficiency,
  },
  {
    id: 'serve_ace',
    group: 'serve',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'serves',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('service'),
    score: is('++'),
  },
  {
    id: 'serve_error',
    group: 'serve',
    unit: 'pct',
    higherIsBetter: false,
    minSample: 5,
    noun: 'serves',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('service'),
    score: is('/'),
  },
  // ---- Reception ----
  {
    id: 'rec_rating',
    group: 'reception',
    unit: 'rating',
    higherIsBetter: true,
    minSample: 5,
    noun: 'receptions',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('réception'),
    score: (r) => PASS_POINTS[r.value],
  },
  {
    id: 'rec_positive',
    group: 'reception',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'receptions',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('réception'),
    score: positive,
  },
  {
    id: 'rec_perfect',
    group: 'reception',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'receptions',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('réception'),
    score: is('++'),
  },
  {
    id: 'rec_error',
    group: 'reception',
    unit: 'pct',
    higherIsBetter: false,
    minSample: 5,
    noun: 'receptions',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('réception'),
    score: is('/'),
  },
  // ---- Defense ----
  {
    id: 'def_positive',
    group: 'defense',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 4,
    noun: 'digs',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('défense'),
    score: positive,
  },
  // ---- Block (only kill blocks are tracked) ----
  {
    id: 'block_points',
    group: 'block',
    unit: 'count',
    higherIsBetter: true,
    minSample: 0,
    noun: 'blocks',
    scope: 'both',
    source: 'actions',
    kind: 'sum',
    filter: ofType('bloc'),
    score: is('++'),
  },
  // ---- Set ----
  {
    id: 'set_positive',
    group: 'set',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 5,
    noun: 'sets',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('passe'),
    score: positive,
  },
  {
    id: 'set_error',
    group: 'set',
    unit: 'pct',
    higherIsBetter: false,
    minSample: 5,
    noun: 'sets',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: ofType('passe'),
    score: is('/'),
  },
  // ---- Overall ----
  {
    id: 'balance',
    group: 'overall',
    unit: 'signedPct',
    higherIsBetter: true,
    minSample: 10,
    noun: 'actions',
    scope: 'both',
    source: 'actions',
    kind: 'mean',
    filter: () => true,
    score: actionTendency,
  },
  {
    id: 'plus_minus',
    group: 'overall',
    unit: 'count',
    higherIsBetter: true,
    minSample: 0,
    noun: 'actions',
    scope: 'both',
    signed: true,
    source: 'actions',
    kind: 'sum',
    filter: () => true,
    score: (r) =>
      (r.value === '++' && SCORING_TYPES.includes(r.type) ? 1 : 0) -
      (r.value === '/' ? 1 : 0),
  },
  {
    id: 'errors',
    group: 'overall',
    unit: 'count',
    higherIsBetter: false,
    minSample: 0,
    noun: 'actions',
    scope: 'both',
    source: 'actions',
    kind: 'sum',
    filter: () => true,
    score: is('/'),
  },
  // ---- Team (needs rally data: matches recorded with the rally log) ----
  {
    id: 'sideout',
    group: 'team',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 8,
    noun: 'receivingRallies',
    scope: 'team',
    source: 'rallies',
    kind: 'mean',
    filter: (r) => !r.isTeamServing,
    score: (r) => (r.winner === 'team' ? 1 : 0),
  },
  {
    id: 'breakpoint',
    group: 'team',
    unit: 'pct',
    higherIsBetter: true,
    minSample: 8,
    noun: 'servingRallies',
    scope: 'team',
    source: 'rallies',
    kind: 'mean',
    filter: (r) => r.isTeamServing,
    score: (r) => (r.winner === 'team' ? 1 : 0),
  },
  {
    id: 'opp_errors',
    group: 'team',
    unit: 'count',
    higherIsBetter: true,
    minSample: 0,
    noun: 'rallies',
    scope: 'team',
    source: 'rallies',
    kind: 'sum',
    filter: (r) => r.source === 'manual',
    score: (r) => (r.winner === 'team' ? 1 : 0),
  },
]

export const STAT_BY_ID: Record<string, StatDef> = Object.fromEntries(
  STATS.map((s) => [s.id, s]),
)

// ---- Basis of a value, turned into text by the UI (translated):
//      quality breakdown, rallies won, or a points total ----
export type StatDetail =
  | { kind: 'quality'; counts: Record<NotionNotation, number>; n: number }
  | { kind: 'rallies'; won: number; n: number }
  | { kind: 'points'; total: number }

// ---- Result of evaluating one statistic on a set of actions/rallies ----
export interface StatResult {
  value: number | null
  // ---- Number of counted actions / rallies ----
  n: number
  // ---- Per-action scores (mean stats), kept for pooling / tests ----
  samples: number[]
  detail: StatDetail
}

// ---- Quality breakdown of the counted actions ----
function qualityDetail(rows: NotionDataRow[]): StatDetail {
  const counts: Record<NotionNotation, number> = {
    '++': 0,
    '+': 0,
    '-': 0,
    '/': 0,
  }
  for (const r of rows) counts[r.value]++
  return { kind: 'quality', counts, n: rows.length }
}

export function evaluateStat(
  def: StatDef,
  rows: NotionDataRow[],
  rallies: RallyRow[],
): StatResult {
  let samples: number[]
  let detail: StatDetail
  if (def.source === 'actions') {
    const counted = rows.filter(def.filter)
    samples = counted.map(def.score)
    detail = qualityDetail(counted)
  } else {
    const counted = rallies.filter(def.filter)
    samples = counted.map(def.score)
    const won = counted.filter((r) => r.winner === 'team').length
    detail =
      def.kind === 'mean'
        ? { kind: 'rallies', won, n: counted.length }
        : { kind: 'points', total: samples.reduce((a, b) => a + b, 0) }
  }
  const n = samples.length
  const total = samples.reduce((a, b) => a + b, 0)
  if (def.kind === 'sum') return { value: total, n, samples, detail }
  return {
    value: n === 0 ? null : total / n,
    n,
    samples,
    detail,
  }
}

// ---- Mean / variance of per-action scores ----
export function meanVar(samples: number[]): { mean: number; variance: number } {
  const n = samples.length
  if (n === 0) return { mean: 0, variance: 0 }
  const mean = samples.reduce((a, b) => a + b, 0) / n
  const variance =
    n < 2 ? 0 : samples.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)
  return { mean, variance }
}

// ---- Two-sample z for a difference of means (Welch-style SE) ----
export function zScore(a: number[], b: number[]): number | null {
  if (a.length < 2 || b.length < 2) return null
  const A = meanVar(a)
  const B = meanVar(b)
  const se = Math.sqrt(A.variance / a.length + B.variance / b.length)
  if (se === 0) return A.mean === B.mean ? 0 : null
  return (A.mean - B.mean) / se
}

// ---- Display formatting ----
export function formatStatValue(def: StatDef, v: number | null): string {
  if (v === null || Number.isNaN(v)) return '—'
  switch (def.unit) {
    case 'pct':
      return `${Math.round(v * 100)}%`
    case 'signedPct': {
      const p = Math.round(v * 100)
      return `${p > 0 ? '+' : ''}${p}%`
    }
    case 'rating':
      return v.toFixed(2)
    case 'count': {
      const r = Math.round(v * 10) / 10
      return def.signed && r > 0 ? `+${r}` : `${r}`
    }
  }
}
