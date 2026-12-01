'use client'

import { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { NotionDataRow } from '@/types'
import {
  attackEfficiency,
  killPercent,
  receptionPositivity,
  receptionPerfect,
  serveEfficiency,
  plusMinus,
  balance,
} from '@/utils/metrics'
import MetricCard from '@/components/analysis/MetricCard'
import ChartCard from '@/components/dashboard/ChartCard'

interface PlayerMetricsRowProps {
  playerName: string
  rows: NotionDataRow[]
}

export default function PlayerMetricsRow({
  playerName,
  rows,
}: PlayerMetricsRowProps) {
  const t = useTranslations('metrics')
  // ---- Compute all 7 metrics from player rows ----
  const metrics = useMemo(
    () => ({
      atkEff: attackEfficiency(rows),
      kill: killPercent(rows),
      recPos: receptionPositivity(rows),
      recPerf: receptionPerfect(rows),
      srvEff: serveEfficiency(rows),
      pm: plusMinus(rows),
      balance: balance(rows),
    }),
    [rows],
  )

  return (
    <ChartCard title={playerName}>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:grid-cols-7">
        <MetricCard
          label={t('atkEff.label')}
          value={metrics.atkEff}
          format="percent"
          description={t('atkEff.description')}
          thresholds={{ green: 0.3, yellow: 0.15 }}
        />
        <MetricCard
          label={t('kill.label')}
          value={metrics.kill}
          format="percent"
          description={t('kill.description')}
          thresholds={{ green: 0.4, yellow: 0.25 }}
        />
        <MetricCard
          label={t('recPos.label')}
          value={metrics.recPos}
          format="percent"
          description={t('recPos.description')}
          thresholds={{ green: 0.6, yellow: 0.4 }}
        />
        <MetricCard
          label={t('recPerf.label')}
          value={metrics.recPerf}
          format="percent"
          description={t('recPerf.description')}
          thresholds={{ green: 0.3, yellow: 0.15 }}
        />
        <MetricCard
          label={t('srvEff.label')}
          value={metrics.srvEff}
          format="percent"
          description={t('srvEff.description')}
          thresholds={{ green: 0.1, yellow: 0.0 }}
        />
        <MetricCard
          label={t('plusMinus.label')}
          value={metrics.pm}
          format="integer"
          description={t('plusMinus.description')}
        />
        <MetricCard
          label={t('balance.label')}
          value={metrics.balance}
          format="percent"
          description={t('balance.description')}
          thresholds={{ green: 0.05, yellow: -0.1 }}
        />
      </div>
    </ChartCard>
  )
}
