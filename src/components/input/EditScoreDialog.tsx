'use client'

import { useTranslations } from 'next-intl'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '@/store/store'
import { setScore } from '@/store/volleySlice'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Minus, Plus } from 'lucide-react'

interface EditScoreDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditScoreDialog({
  open,
  onOpenChange,
}: EditScoreDialogProps) {
  const dispatch = useDispatch()
  const t = useTranslations('live')
  const liveMatch = useSelector((state: RootState) => state.volley.liveMatch)
  const inputTeamId = useSelector(
    (state: RootState) => state.volley.inputTeamId,
  )
  const userTeams = useSelector((state: RootState) => state.volley.userTeams)

  if (!liveMatch) return null

  const teamName =
    userTeams.find((t) => t.id === inputTeamId)?.name ?? t('home')
  const { teamScore, opponentScore, opponentName, setsWon, setsLost } =
    liveMatch

  const handleTeamChange = (delta: number) => {
    const newScore = Math.max(0, teamScore + delta)
    dispatch(setScore({ teamScore: newScore, opponentScore }))
  }

  const handleOpponentChange = (delta: number) => {
    const newScore = Math.max(0, opponentScore + delta)
    dispatch(setScore({ teamScore, opponentScore: newScore }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('editScore')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          {/* ---- Team score ---- */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium uppercase">{teamName}</span>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl"
                aria-label={t('removePoint')}
                onClick={() => handleTeamChange(-1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center text-3xl font-bold tabular-nums">
                {teamScore}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl"
                aria-label={t('addPoint')}
                onClick={() => handleTeamChange(1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* ---- Opponent score ---- */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium uppercase">
              {opponentName || t('opponent')}
            </span>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl"
                aria-label={t('removePoint')}
                onClick={() => handleOpponentChange(-1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center text-3xl font-bold tabular-nums">
                {opponentScore}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-xl"
                aria-label={t('addPoint')}
                onClick={() => handleOpponentChange(1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* ---- Sets display ---- */}
          <div className="flex justify-center gap-4 text-sm text-muted-foreground">
            <span>{t('setsScore', { won: setsWon, lost: setsLost })}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
