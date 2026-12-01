'use client'

import { useTranslations } from 'next-intl'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { StatDef } from '@/utils/statCatalog'
import { StatTrend } from '@/utils/progression'
import { useStatText } from '@/i18n/useStatText'
import { cn } from '@/lib/utils'

// ---- Trend of the last 3 counted matches vs the 3 before. Only coloured
//      when the change is clear (≥90% confidence), otherwise "stable" ----
export default function TrendBadge({
  def,
  trend,
}: {
  def: StatDef
  trend: StatTrend | null
}) {
  const t = useTranslations('progression.trend')
  const st = useStatText()

  if (!trend) {
    return (
      <span
        className="glass-inset rounded-full px-2 py-0.5 text-xs text-muted-foreground"
        title={t('notEnoughTitle')}
      >
        {t('notEnough')}
      </span>
    )
  }

  // ---- Arrow follows the value; colour follows good / bad ----
  const up = trend.delta > 0
  const Icon =
    trend.direction === 'flat' ? Minus : up ? ArrowUpRight : ArrowDownRight
  const delta = st.delta(def, trend.delta)
  const label =
    trend.direction === 'flat' && def.kind !== 'sum' ? t('stable') : delta
  // ---- Count stats compare matches, rate stats compare actions ----
  const nPrevious =
    def.kind === 'sum'
      ? t('matches', { count: trend.nPrevious })
      : st.count(def, trend.nPrevious)
  const title =
    t('title', { nRecent: trend.nRecent, nPrevious }) +
    (trend.direction === 'flat' && def.kind === 'mean'
      ? t('withinVariation', { delta })
      : '')

  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
        trend.direction === 'better' && 'bg-success/12 text-success',
        trend.direction === 'worse' && 'bg-danger/12 text-danger',
        trend.direction === 'flat' && 'glass-inset text-muted-foreground',
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </span>
  )
}
