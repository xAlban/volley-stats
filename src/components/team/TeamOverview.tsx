'use client'

import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { RootState } from '@/store/store'
import {
  updateTeamName,
  deleteTeam,
  setTeamArchived,
  fetchSupabaseData,
} from '@/app/actions/supabase'
import { setSupabaseData } from '@/store/volleySlice'
import { TeamInfo } from '@/types'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Archive,
  ArchiveRestore,
  Copy,
  Check,
  BarChart3,
  Users,
  Trophy,
  Trash2,
} from 'lucide-react'
import StatTile from '@/components/dashboard/StatTile'
import MetricCard from '@/components/analysis/MetricCard'
import {
  attackEfficiency,
  killPercent,
  receptionPositivity,
  serveEfficiency,
  balance,
  bestPlayerByBalance,
} from '@/utils/metrics'

// ---- Built with the translated message ----
const makeTeamNameSchema = (minMessage: string) =>
  z.object({
    name: z.string().min(2, minMessage),
  })
type TeamNameValues = z.infer<ReturnType<typeof makeTeamNameSchema>>

interface Props {
  team: TeamInfo
  onDeleted: () => void | Promise<void>
}

export default function TeamOverview({ team, onDeleted }: Props) {
  const { supabaseRows, teamRoster } = useSelector(
    (state: RootState) => state.volley,
  )
  const dispatch = useDispatch()
  const t = useTranslations('teamOverview')
  const tm = useTranslations('metrics')
  const tc = useTranslations('common')
  const isAdmin = team.role === 'admin'
  const [archiving, setArchiving] = useState(false)

  // ---- Scope rows/matches to this team ----
  const teamRows = useMemo(
    () => supabaseRows.filter((r) => r.teamId === team.id),
    [supabaseRows, team.id],
  )
  const teamMatches = useMemo(
    () => new Set(teamRows.map((r) => r.match).filter(Boolean)),
    [teamRows],
  )

  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmName, setConfirmName] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const form = useForm<TeamNameValues>({
    resolver: zodResolver(makeTeamNameSchema(t('nameMin'))),
    defaultValues: { name: team.name },
  })

  const metrics = useMemo(
    () => ({
      atkEff: attackEfficiency(teamRows),
      killPct: killPercent(teamRows),
      recPos: receptionPositivity(teamRows),
      srvEff: serveEfficiency(teamRows),
      balance: balance(teamRows),
    }),
    [teamRows],
  )

  // ---- Best balance among players with enough actions ----
  const mvp = useMemo(() => bestPlayerByBalance(teamRows), [teamRows])

  async function onUpdateName(values: TeamNameValues) {
    try {
      await updateTeamName(team.id, values.name)
      setMessage(t('nameUpdated'))
      setError(null)
      setTimeout(() => setMessage(null), 3000)
    } catch (e) {
      setError((e as Error).message)
      setTimeout(() => setError(null), 5000)
    }
  }

  async function copyInviteCode() {
    await navigator.clipboard.writeText(team.inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ---- Archive / unarchive the team, then reload teams + stats so the
  //      change is visible everywhere without a page refresh ----
  function handleArchive(archived: boolean) {
    setArchiving(true)
    setTeamArchived(team.id, archived)
      .then(() => Promise.all([onDeleted(), fetchSupabaseData()]))
      .then(([, data]) => {
        dispatch(setSupabaseData(data))
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setArchiving(false))
  }

  async function handleDelete() {
    if (confirmName.trim() !== team.name) {
      setError(t('nameMismatch'))
      return
    }
    setDeleting(true)
    try {
      await deleteTeam(team.id)
      await onDeleted()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setDeleting(false)
      setConfirmOpen(false)
      setConfirmName('')
    }
  }

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {message && (
        <div className="rounded-xl bg-success/10 p-3 text-sm text-success">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* ---- Archived team notice ---- */}
      {team.archivedAt && (
        <div className="glass-inset rounded-xl p-3 text-sm text-muted-foreground">
          {t('archivedNotice')}
          {isAdmin ? t('archivedNoticeAdmin') : ''}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t('infoTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {isAdmin ? (
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onUpdateName)}
                className="flex flex-col gap-3"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('teamName')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-fit">
                  {t('updateName')}
                </Button>
              </form>
            </Form>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground">{t('teamName')}</p>
              <p className="font-medium">{team.name}</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {t('inviteCode')}
            </span>
            <code className="glass-inset rounded-lg px-2 py-1 text-sm">
              {team.inviteCode}
            </code>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label={t('copyInvite')}
              onClick={copyInviteCode}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ---- KPI tiles: add new StatTiles here ---- */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <StatTile
          label={t('totalStats')}
          value={teamRows.length}
          hint={t('recordedActions')}
          icon={<BarChart3 />}
        />
        <StatTile
          label={t('players')}
          value={teamRoster.length}
          hint={t('inRoster')}
          icon={<Users />}
        />
        <StatTile
          label={t('matches')}
          value={teamMatches.size}
          hint={t('recordedMatches')}
          icon={<Trophy />}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      {teamRows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('performanceTitle')}</CardTitle>
            <CardDescription>{mvp && t('mvp', { name: mvp })}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              <MetricCard
                label={tm('atkEff.label')}
                value={metrics.atkEff}
                format="percent"
                description={tm('atkEff.description')}
                thresholds={{ green: 0.2, yellow: 0.1 }}
              />
              <MetricCard
                label={tm('kill.label')}
                value={metrics.killPct}
                format="percent"
                description={tm('kill.description')}
                thresholds={{ green: 0.4, yellow: 0.25 }}
              />
              <MetricCard
                label={tm('recPos.label')}
                value={metrics.recPos}
                format="percent"
                description={tm('recPos.description')}
                thresholds={{ green: 0.6, yellow: 0.45 }}
              />
              <MetricCard
                label={tm('srvEff.label')}
                value={metrics.srvEff}
                format="percent"
                description={tm('srvEff.description')}
                thresholds={{ green: 0.1, yellow: 0.0 }}
              />
              <MetricCard
                label={tm('balance.label')}
                value={metrics.balance}
                format="percent"
                description={tm('balance.description')}
                thresholds={{ green: 0.05, yellow: -0.1 }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* ---- Archive team (admin only): hidden from stats, restorable ---- */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>
              {team.archivedAt ? t('archivedTitle') : t('archiveTitle')}
            </CardTitle>
            <CardDescription>
              {team.archivedAt
                ? t('archivedDescription')
                : t('archiveDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-fit gap-2"
              disabled={archiving}
              onClick={() => handleArchive(!team.archivedAt)}
            >
              {team.archivedAt ? (
                <ArchiveRestore className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
              {team.archivedAt ? t('unarchive') : t('archive')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ---- Danger zone: delete team (admin only) ---- */}
      {isAdmin && (
        <Card className="border-danger/40">
          <CardHeader>
            <CardTitle className="text-danger">{t('dangerTitle')}</CardTitle>
            <CardDescription>{t('dangerDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {!confirmOpen ? (
              <Button
                variant="destructive"
                className="w-fit gap-2"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                {t('deleteTeam')}
              </Button>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-sm">
                  {t.rich('confirmPrompt', {
                    name: team.name,
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </p>
                <Input
                  value={confirmName}
                  onChange={(e) => setConfirmName(e.target.value)}
                  placeholder={team.name}
                />
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    disabled={deleting || confirmName.trim() !== team.name}
                    onClick={handleDelete}
                  >
                    {deleting ? t('deleting') : t('confirmDelete')}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setConfirmOpen(false)
                      setConfirmName('')
                    }}
                  >
                    {tc('cancel')}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
