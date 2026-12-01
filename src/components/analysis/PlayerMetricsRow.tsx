'use client'

import { useMemo } from 'react'
import { NotionDataRow } from '@/types'
import {
  attackEfficiency,
  killPercent,
  passPositivity,
  passPerfect,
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
  // ---- Compute all 7 metrics from player rows ----
  const metrics = useMemo(
    () => ({
      atkEff: attackEfficiency(rows),
      kill: killPercent(rows),
      passPos: passPositivity(rows),
      passPerf: passPerfect(rows),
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
          label="ATK Eff."
          value={metrics.atkEff}
          format="percent"
          description="(Kills − Errors − Bad) / Total attacks"
          thresholds={{ green: 0.3, yellow: 0.15 }}
        />
        <MetricCard
          label="Kill %"
          value={metrics.kill}
          format="percent"
          description="Kills / Total attacks"
          thresholds={{ green: 0.4, yellow: 0.25 }}
        />
        <MetricCard
          label="Pass Pos."
          value={metrics.passPos}
          format="percent"
          description="(Perfect + Good) / Total receptions"
          thresholds={{ green: 0.6, yellow: 0.4 }}
        />
        <MetricCard
          label="Pass Perf."
          value={metrics.passPerf}
          format="percent"
          description="Perfect passes / Total receptions"
          thresholds={{ green: 0.3, yellow: 0.15 }}
        />
        <MetricCard
          label="Serve Eff."
          value={metrics.srvEff}
          format="percent"
          description="(Aces − Errors) / Total serves"
          thresholds={{ green: 0.1, yellow: 0.0 }}
        />
        <MetricCard
          label="+/−"
          value={metrics.pm}
          format="integer"
          description="Total ++ (attack, serve, block) minus total errors (/) across all skills"
        />
        <MetricCard
          label="Balance"
          value={metrics.balance}
          format="percent"
          description="(Positive − Negative) / Total actions, all skills. ++ or + = +1, − = −1, error / = −1.5"
          thresholds={{ green: 0.05, yellow: -0.1 }}
        />
      </div>
    </ChartCard>
  )
}
