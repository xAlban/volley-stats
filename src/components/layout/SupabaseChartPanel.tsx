'use client'

import { useTranslations } from 'next-intl'
import { useSelector } from 'react-redux'
import { RootState } from '@/store/store'
import { DataTypeValues } from '@/types'
import { SKILL_KEY } from '@/i18n/keys'
import StatChartCard from '@/components/charts/StatChartCard'
import { BarChart3 } from 'lucide-react'
import EmptyState from '@/components/dashboard/EmptyState'

const chartSections = [
  DataTypeValues.ATTACK,
  DataTypeValues.DEFENSE,
  DataTypeValues.SERVE,
  DataTypeValues.RECEP,
  DataTypeValues.BLOCK,
] as const

export default function SupabaseChartPanel() {
  const t = useTranslations('skills')
  const tc = useTranslations('common')
  const {
    supabaseRows,
    supabaseAllPlayers,
    supabaseSelectedPlayers,
    supabaseSelectedMatch,
    supabaseSelectedTeams,
  } = useSelector((state: RootState) => state.volley)

  const filteredRows = supabaseRows.filter(
    (row) =>
      supabaseSelectedPlayers.includes(row.name) &&
      (supabaseSelectedMatch === 'all' ||
        row.match === supabaseSelectedMatch) &&
      (supabaseSelectedTeams.length === 0 ||
        (row.teamId && supabaseSelectedTeams.includes(row.teamId))),
  )

  const stackBars = supabaseSelectedPlayers.length === supabaseAllPlayers.length

  if (supabaseRows.length === 0) {
    return (
      <div className="glass rounded-2xl">
        <EmptyState
          icon={<BarChart3 />}
          title={tc('noDataTitle')}
          description={tc('noDataDescription')}
        />
      </div>
    )
  }

  // ---- Dashboard grid: add new ChartCards here ----
  return (
    <div className="grid grid-cols-1 gap-3 md:gap-4 xl:grid-cols-2">
      {chartSections.map((type) => (
        <StatChartCard
          key={type}
          title={t(SKILL_KEY[type])}
          type={type}
          dataSource="supabase"
          notionRows={filteredRows}
          stackBars={stackBars}
        />
      ))}
    </div>
  )
}
