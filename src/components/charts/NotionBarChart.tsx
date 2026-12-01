import { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import {
  NotionChartData,
  NotionDataRow,
  DataType,
  NotionNotationValues,
} from '../../types'
import { QUALITY_KEY, SKILL_KEY } from '@/i18n/keys'
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '../ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { getNotionColorFromStats } from '../../utils/colors'

interface NotionBarChartProps {
  dataRows: NotionDataRow[]
  type?: DataType
  stackBars?: boolean
}

export default function NotionBarChart(props: NotionBarChartProps) {
  const { dataRows, type, stackBars } = props
  const t = useTranslations('quality')

  // ---- Legend labels for the quality of this skill ----
  const config = useMemo(() => {
    const skill = SKILL_KEY[type ?? 'attaque']
    return Object.fromEntries(
      Object.values(NotionNotationValues).map((q) => [
        q,
        { label: t(`${skill}.${QUALITY_KEY[q]}`) },
      ]),
    ) satisfies ChartConfig
  }, [type, t])

  const chartData = useMemo(() => {
    const localData: NotionChartData[] = []
    dataRows
      .filter((row) => (type ? row.type === type : true))
      .forEach((row) => {
        const foundIndex = localData.findIndex((item) => item.name === row.name)
        if (foundIndex !== -1) {
          localData[foundIndex] = {
            ...localData[foundIndex],
            [row.value]: localData[foundIndex][row.value] + 1,
          }
          return
        }

        localData.push({
          name: row.name,
          '++': row.value === '++' ? 1 : 0,
          '+': row.value === '+' ? 1 : 0,
          '-': row.value === '-' ? 1 : 0,
          '/': row.value === '/' ? 1 : 0,
        })
      })
    return localData.sort((a, b) => a.name.localeCompare(b.name))
  }, [dataRows, type])

  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-[260px] w-full md:h-[300px]"
    >
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="name"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <YAxis tickLine={false} axisLine={false} tickMargin={10} width={30} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        {type &&
          Object.values(NotionNotationValues).map((value) => (
            <Bar
              key={value}
              dataKey={value}
              fill={getNotionColorFromStats(type, value)}
              radius={stackBars ? 2 : [6, 6, 0, 0]}
              isAnimationActive={false}
              stackId={stackBars ? 'a' : undefined}
            />
          ))}
      </BarChart>
    </ChartContainer>
  )
}
