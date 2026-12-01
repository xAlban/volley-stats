'use client'

import { useTranslations } from 'next-intl'
import { isPositionCode } from '@/i18n/keys'
import PositionOptions from '@/components/shared/PositionOptions'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { RootState } from '@/store/store'
import { setTeamRoster } from '@/store/volleySlice'
import {
  addTeamPlayer,
  removeTeamPlayer,
  updateTeamPlayer,
  fetchTeamPlayers,
} from '@/app/actions/supabase'
import { TeamInfo, TeamPlayer } from '@/types'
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
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { Plus, Trash2, UserCheck, UserX, Pencil, Check, X } from 'lucide-react'
import { toast } from 'sonner'

// ---- Built with the translated message ----
const makeAddPlayerSchema = (nameRequired: string) =>
  z.object({
    name: z.string().min(1, nameRequired),
    jerseyNumber: z.string().optional(),
    position: z.string().optional(),
    isLibero: z.boolean().optional(),
  })
type AddPlayerValues = z.infer<ReturnType<typeof makeAddPlayerSchema>>

export default function TeamRoster({ team }: { team: TeamInfo }) {
  const dispatch = useDispatch()
  const t = useTranslations('roster')
  const { teamRoster } = useSelector((state: RootState) => state.volley)
  const isAdmin = team.role === 'admin'

  const form = useForm<AddPlayerValues>({
    resolver: zodResolver(makeAddPlayerSchema(t('nameRequired'))),
    defaultValues: {
      name: '',
      jerseyNumber: '',
      position: '',
      isLibero: false,
    },
  })

  function showMessage(msg: string) {
    toast.success(msg, {
      position: 'bottom-center',
      style: { color: 'white', background: 'var(--stat-positive)' },
    })
  }

  function showError(msg: string) {
    toast.error(msg, {
      position: 'bottom-center',
      style: { color: 'white', background: 'var(--stat-error)' },
    })
  }

  async function refreshRoster() {
    const roster = await fetchTeamPlayers(team.id)
    dispatch(setTeamRoster(roster))
  }

  async function onAddPlayer(values: AddPlayerValues) {
    try {
      // ---- Parse optional jersey; empty string → null ----
      const jersey = values.jerseyNumber
        ? parseInt(values.jerseyNumber, 10)
        : null
      await addTeamPlayer(team.id, values.name.trim(), {
        jerseyNumber: jersey !== null && !Number.isNaN(jersey) ? jersey : null,
        position: values.position || null,
        isLibero: values.isLibero ?? false,
      })
      form.reset()
      showMessage(t('added'))
      await refreshRoster()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function handleToggleActive(playerId: string, isActive: boolean) {
    try {
      await updateTeamPlayer(playerId, { isActive: !isActive })
      showMessage(isActive ? t('deactivated') : t('activated'))
      await refreshRoster()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function handleRemove(playerId: string) {
    try {
      await removeTeamPlayer(playerId)
      showMessage(t('removed'))
      await refreshRoster()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  const activePlayers = teamRoster.filter((p) => p.isActive)
  const inactivePlayers = teamRoster.filter((p) => !p.isActive)

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>{t('addTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onAddPlayer)}
                className="flex flex-wrap items-start gap-2"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex-1 min-w-[140px]">
                      <FormControl>
                        <Input placeholder={t('namePlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="jerseyNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="#"
                          className="w-16"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <NativeSelect
                          wrapperClassName="w-24"
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          className="h-9"
                        >
                          <PositionOptions />
                        </NativeSelect>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isLibero"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <label className="flex h-9 cursor-pointer items-center gap-1 text-xs">
                          <input
                            type="checkbox"
                            checked={field.value ?? false}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                          {t('libero')}
                        </label>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label={t('addButton')}
                  title={t('addButton')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {t('activeTitle', { count: activePlayers.length })}
          </CardTitle>
          <CardDescription>{t('activeDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          {activePlayers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t('noActive')}
              {isAdmin ? t('addAbove') : ''}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {activePlayers.map((player) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  isAdmin={isAdmin}
                  onToggleActive={() =>
                    handleToggleActive(player.id, player.isActive)
                  }
                  onRemove={() => handleRemove(player.id)}
                  onUpdate={async (updates) => {
                    try {
                      await updateTeamPlayer(player.id, updates)
                      await refreshRoster()
                    } catch (e) {
                      showError((e as Error).message)
                    }
                  }}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {inactivePlayers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {t('inactiveTitle', { count: inactivePlayers.length })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {inactivePlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between glass-inset rounded-xl px-3 py-2.5 opacity-60"
                >
                  <span className="text-sm">{player.name}</span>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          handleToggleActive(player.id, player.isActive)
                        }
                        title={t('activate')}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-danger hover:text-danger"
                        onClick={() => handleRemove(player.id)}
                        title={t('remove')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// ---- Inline editable player row with jersey, position, libero ----
function PlayerRow({
  player,
  isAdmin,
  onToggleActive,
  onRemove,
  onUpdate,
}: {
  player: TeamPlayer
  isAdmin: boolean
  onToggleActive: () => void
  onRemove: () => void
  onUpdate: (updates: {
    jerseyNumber?: number | null
    position?: string | null
    isLibero?: boolean
  }) => Promise<void>
}) {
  const t = useTranslations('roster')
  const tp = useTranslations('positions')
  const [editing, setEditing] = useState(false)
  const [jersey, setJersey] = useState(player.jerseyNumber?.toString() ?? '')
  const [position, setPosition] = useState(player.position ?? '')
  const [isLibero, setIsLibero] = useState(player.isLibero)

  const handleSave = async () => {
    await onUpdate({
      jerseyNumber: jersey ? parseInt(jersey, 10) : null,
      position: position || null,
      isLibero,
    })
    setEditing(false)
  }

  const handleCancel = () => {
    setJersey(player.jerseyNumber?.toString() ?? '')
    setPosition(player.position ?? '')
    setIsLibero(player.isLibero)
    setEditing(false)
  }

  return (
    <div className="glass-inset rounded-xl px-3 py-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {player.jerseyNumber !== null && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-player text-xs font-bold text-player-foreground">
              {player.jerseyNumber}
            </span>
          )}
          <span className="text-sm font-medium">{player.name}</span>
          {player.position && (
            <span
              className="text-xs text-muted-foreground"
              title={
                isPositionCode(player.position)
                  ? tp(`${player.position}.name`)
                  : undefined
              }
            >
              {isPositionCode(player.position)
                ? tp(`${player.position}.short`)
                : player.position}
            </span>
          )}
          {player.isLibero && (
            <span className="text-[0.75rem] font-bold text-libero">L</span>
          )}
        </div>
        {isAdmin && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setEditing(!editing)}
              title={t('editDetails')}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onToggleActive}
              title={t('deactivate')}
            >
              <UserX className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-danger hover:text-danger"
              onClick={onRemove}
              title={t('remove')}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {editing && (
        <div className="mt-2 flex flex-wrap items-center gap-2 pt-3">
          <Input
            type="number"
            placeholder="#"
            value={jersey}
            onChange={(e) => setJersey(e.target.value)}
            className="h-8 w-16 text-sm"
          />
          <NativeSelect
            wrapperClassName="w-24"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="h-8 rounded-lg"
          >
            <PositionOptions />
          </NativeSelect>
          <label className="flex items-center gap-1 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={isLibero}
              onChange={(e) => setIsLibero(e.target.checked)}
            />
            {t('libero')}
          </label>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleSave}
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleCancel}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}
