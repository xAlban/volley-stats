'use client'

import { useTranslations } from 'next-intl'
import { CircleCheck, Target } from 'lucide-react'
import ChartCard from '@/components/dashboard/ChartCard'
import { Insight } from '@/utils/progression'
import { formatStatValue } from '@/utils/statCatalog'
import { useStatText } from '@/i18n/useStatText'

// ---- Title + one-line basis of an insight, in the user's language ----
function useInsightText() {
  const t = useTranslations('progression.focus')
  const st = useStatText()
  return (i: Insight): { title: string; text: string } => {
    const label = st.label(i.def)
    const value = (v: number) => formatStatValue(i.def, v)
    if (i.kind === 'trend') {
      return {
        title: i.good
          ? t('trendBetter', { label })
          : t('trendWorse', { label }),
        text: t('trendText', {
          previous: value(i.previous),
          recent: value(i.recent),
          delta: st.delta(i.def, i.delta),
          nRecent: i.nRecent,
          nPrevious: st.count(i.def, i.nPrevious),
        }),
      }
    }
    return {
      title: i.good ? t('teamBetter', { label }) : t('teamWorse', { label }),
      text: t('teamText', {
        mine: value(i.mine),
        team: value(i.team),
        delta: st.delta(i.def, i.mine - i.team),
        n: st.count(i.def, i.n),
      }),
    }
  }
}

function InsightList({
  items,
  good,
  empty,
}: {
  items: Insight[]
  good: boolean
  empty: string
}) {
  const t = useTranslations('progression.focus')
  const insightText = useInsightText()
  const Icon = good ? CircleCheck : Target
  return (
    <div className="min-w-0 space-y-2">
      <h3
        className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${good ? 'text-success' : 'text-danger'}`}
      >
        <Icon className="size-4" />
        {good ? t('strengths') : t('workOn')}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((i) => {
            const { title, text } = insightText(i)
            return (
              <li
                key={`${i.def.id}-${i.kind}`}
                className="glass-inset rounded-xl px-3 py-2"
              >
                <div className="text-sm font-medium">{title}</div>
                <div className="text-xs text-muted-foreground tabular-nums">
                  {text}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// ---- Rule-based summary of clear changes and gaps for training ----
export default function TrainingFocusCard({
  concerns,
  strengths,
  isPlayer,
}: {
  concerns: Insight[]
  strengths: Insight[]
  isPlayer: boolean
}) {
  const t = useTranslations('progression.focus')
  return (
    <ChartCard
      title={t('title')}
      description={isPlayer ? t('descriptionPlayer') : t('descriptionTeam')}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InsightList items={concerns} good={false} empty={t('emptyConcerns')} />
        <InsightList items={strengths} good empty={t('emptyStrengths')} />
      </div>
    </ChartCard>
  )
}
