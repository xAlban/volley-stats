'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import { RootState } from '@/store/store'
import { setUserTeams, setCurrentSection } from '@/store/volleySlice'
import {
  fetchUserProfile,
  updateUserProfile,
  createTeam,
  joinTeam,
} from '@/app/actions/supabase'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import PageHeader from '@/components/dashboard/PageHeader'
import ThemeToggle from '@/components/theme/ThemeToggle'
import LanguageToggle from '@/components/theme/LanguageToggle'
import { LogOut, ArrowRight } from 'lucide-react'

// ---- Form schemas, built with translated messages ----
type ValidationMessages = (
  key:
    | 'usernameMin'
    | 'teamNameMin'
    | 'inviteCodeRequired'
    | 'passwordMin'
    | 'passwordMismatch',
) => string

const makeProfileSchema = (v: ValidationMessages) =>
  z.object({
    username: z.string().min(2, v('usernameMin')),
  })
type ProfileValues = z.infer<ReturnType<typeof makeProfileSchema>>

const makeCreateTeamSchema = (v: ValidationMessages) =>
  z.object({
    teamName: z.string().min(2, v('teamNameMin')),
  })
type CreateTeamValues = z.infer<ReturnType<typeof makeCreateTeamSchema>>

const makeJoinTeamSchema = (v: ValidationMessages) =>
  z.object({
    inviteCode: z.string().min(1, v('inviteCodeRequired')),
  })
type JoinTeamValues = z.infer<ReturnType<typeof makeJoinTeamSchema>>

const makePasswordSchema = (v: ValidationMessages) =>
  z
    .object({
      password: z.string().min(6, v('passwordMin')),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: v('passwordMismatch'),
      path: ['confirmPassword'],
    })
type PasswordValues = z.infer<ReturnType<typeof makePasswordSchema>>

interface Profile {
  id: string
  email: string
  username: string
}

export default function ProfileSection() {
  const router = useRouter()
  const dispatch = useDispatch()
  const t = useTranslations('profile')
  const v = useTranslations('validation')
  const tc = useTranslations('common')
  const { userTeams } = useSelector((state: RootState) => state.volley)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const hasTeams = userTeams.length > 0

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(makeProfileSchema(v)),
    defaultValues: { username: '' },
  })

  const createTeamForm = useForm<CreateTeamValues>({
    resolver: zodResolver(makeCreateTeamSchema(v)),
    defaultValues: { teamName: '' },
  })

  const joinTeamForm = useForm<JoinTeamValues>({
    resolver: zodResolver(makeJoinTeamSchema(v)),
    defaultValues: { inviteCode: '' },
  })

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(makePasswordSchema(v)),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const loadProfile = useCallback(async () => {
    setLoading(true)
    const data = await fetchUserProfile()
    if (data) {
      setProfile({
        id: data.id,
        email: data.email,
        username: data.username,
      })
      profileForm.reset({ username: data.username })
      dispatch(setUserTeams(data.teams))
    }
    setLoading(false)
  }, [profileForm, dispatch])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  function showMessage(msg: string) {
    setMessage(msg)
    setError(null)
    setTimeout(() => setMessage(null), 3000)
  }

  function showError(msg: string) {
    setError(msg)
    setMessage(null)
    setTimeout(() => setError(null), 5000)
  }

  async function onUpdateProfile(values: ProfileValues) {
    try {
      await updateUserProfile({ username: values.username })
      showMessage(t('updated'))
      await loadProfile()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function onCreateTeam(values: CreateTeamValues) {
    try {
      await createTeam(values.teamName)
      createTeamForm.reset()
      showMessage(t('teamCreated'))
      await loadProfile()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function onJoinTeam(values: JoinTeamValues) {
    try {
      await joinTeam(values.inviteCode)
      joinTeamForm.reset()
      showMessage(t('teamJoined'))
      await loadProfile()
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function onChangePassword(values: PasswordValues) {
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      })
      if (error) throw error
      passwordForm.reset()
      showMessage(t('passwordUpdated'))
    } catch (e) {
      showError((e as Error).message)
    }
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">{t('loading')}</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <PageHeader title={t('title')} description={t('description')} />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 md:gap-5 xl:mx-0">
        {/* ---- Status messages ---- */}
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

        {/* ---- Profile info ---- */}
        <Card>
          <CardHeader>
            <CardTitle>{t('title')}</CardTitle>
            <CardDescription>{profile?.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form
                onSubmit={profileForm.handleSubmit(onUpdateProfile)}
                className="flex flex-col gap-4"
              >
                <FormField
                  control={profileForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('username')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-fit">
                  {tc('save')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* ---- Appearance ---- */}
        <Card>
          <CardHeader>
            <CardTitle>{t('appearanceTitle')}</CardTitle>
            <CardDescription>{t('appearanceDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeToggle orientation="horizontal" />
          </CardContent>
        </Card>

        {/* ---- Language (saved on the profile and on this device) ---- */}
        <Card>
          <CardHeader>
            <CardTitle>{t('languageTitle')}</CardTitle>
            <CardDescription>{t('languageDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LanguageToggle orientation="horizontal" />
          </CardContent>
        </Card>

        {/* ---- Teams quick link (if user has teams) ---- */}
        {hasTeams && (
          <Card>
            <CardHeader>
              <CardTitle>{t('teamsTitle')}</CardTitle>
              <CardDescription>
                {t('teamsCount', { count: userTeams.length })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => dispatch(setCurrentSection('team'))}
              >
                {t('manageTeams')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ---- Create/Join team (only if user has no teams) ---- */}
        {!hasTeams && (
          <Card>
            <CardHeader>
              <CardTitle>{t('getStartedTitle')}</CardTitle>
              <CardDescription>{t('getStartedDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <Form {...createTeamForm}>
                <form
                  onSubmit={createTeamForm.handleSubmit(onCreateTeam)}
                  className="flex flex-col gap-3"
                >
                  <FormField
                    control={createTeamForm.control}
                    name="teamName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createTeam')}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('teamNamePlaceholder')}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-fit">
                    {t('createTeamButton')}
                  </Button>
                </form>
              </Form>

              <Form {...joinTeamForm}>
                <form
                  onSubmit={joinTeamForm.handleSubmit(onJoinTeam)}
                  className="flex flex-col gap-3"
                >
                  <FormField
                    control={joinTeamForm.control}
                    name="inviteCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('joinTeam')}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('inviteCodePlaceholder')}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" variant="outline" className="w-fit">
                    {t('joinTeamButton')}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}

        {/* ---- Change password ---- */}
        <Card>
          <CardHeader>
            <CardTitle>{t('passwordTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="flex flex-col gap-4"
              >
                <FormField
                  control={passwordForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('newPassword')}</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('confirmPassword')}</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-fit">
                  {t('updatePassword')}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* ---- Logout ---- */}
        <Button
          variant="destructive"
          onClick={handleLogout}
          className="w-fit gap-2"
        >
          <LogOut className="h-4 w-4" />
          {t('logout')}
        </Button>
      </div>
    </div>
  )
}
