'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTeam, joinTeam } from '@/app/actions/supabase'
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

// ---- Built with translated messages ----
const makeCreateSchema = (minMessage: string) =>
  z.object({
    teamName: z.string().min(2, minMessage),
  })
type CreateValues = z.infer<ReturnType<typeof makeCreateSchema>>

const makeJoinSchema = (requiredMessage: string) =>
  z.object({
    inviteCode: z.string().min(1, requiredMessage),
  })
type JoinValues = z.infer<ReturnType<typeof makeJoinSchema>>

export default function CreateJoinTeam({
  onChanged,
}: {
  onChanged: () => void | Promise<void>
}) {
  const t = useTranslations('createJoin')
  const tp = useTranslations('profile')
  const v = useTranslations('validation')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const createForm = useForm<CreateValues>({
    resolver: zodResolver(makeCreateSchema(v('teamNameMin'))),
    defaultValues: { teamName: '' },
  })
  const joinForm = useForm<JoinValues>({
    resolver: zodResolver(makeJoinSchema(v('inviteCodeRequired'))),
    defaultValues: { inviteCode: '' },
  })

  function notify(msg: string, kind: 'ok' | 'err' = 'ok') {
    if (kind === 'ok') {
      setMessage(msg)
      setError(null)
      setTimeout(() => setMessage(null), 3000)
    } else {
      setError(msg)
      setMessage(null)
      setTimeout(() => setError(null), 5000)
    }
  }

  async function onCreate(values: CreateValues) {
    try {
      await createTeam(values.teamName)
      createForm.reset()
      await onChanged()
      notify(tp('teamCreated'))
    } catch (e) {
      notify((e as Error).message, 'err')
    }
  }

  async function onJoin(values: JoinValues) {
    try {
      await joinTeam(values.inviteCode)
      joinForm.reset()
      await onChanged()
      notify(tp('teamJoined'))
    } catch (e) {
      notify((e as Error).message, 'err')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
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

        <Form {...createForm}>
          <form
            onSubmit={createForm.handleSubmit(onCreate)}
            className="flex flex-col gap-3"
          >
            <FormField
              control={createForm.control}
              name="teamName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tp('createTeam')}</FormLabel>
                  <FormControl>
                    <Input placeholder={tp('teamNamePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-fit">
              {tp('createTeamButton')}
            </Button>
          </form>
        </Form>

        <Form {...joinForm}>
          <form
            onSubmit={joinForm.handleSubmit(onJoin)}
            className="flex flex-col gap-3"
          >
            <FormField
              control={joinForm.control}
              name="inviteCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{tp('joinTeam')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={tp('inviteCodePlaceholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" variant="outline" className="w-fit">
              {tp('joinTeamButton')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
