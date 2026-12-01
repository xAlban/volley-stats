'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { BookOpen } from 'lucide-react'
import { DataType, DataTypeValues, trackedQualities } from '@/types'
import { QUALITY_KEY, SKILL_KEY } from '@/i18n/keys'
import { getNotionColorFromStats } from '@/utils/colors'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const skills: DataType[] = [
  DataTypeValues.ATTACK,
  DataTypeValues.SERVE,
  DataTypeValues.DEFENSE,
  DataTypeValues.RECEP,
  DataTypeValues.BLOCK,
  DataTypeValues.SET,
]

// ---- Skills whose rules start with a short reminder ----
const withIntro: DataType[] = [DataTypeValues.SERVE, DataTypeValues.DEFENSE]

interface RatingRulesDialogProps {
  // ---- Skill shown when the dialog opens (the active grid tab) ----
  initialSkill: DataType
}

// ---- Explicit rating rules, opened from the action grid ----
export default function RatingRulesDialog({
  initialSkill,
}: RatingRulesDialogProps) {
  const t = useTranslations('ratingRules')
  const ta = useTranslations('actionGrid')
  const tsk = useTranslations('skills')
  const tq = useTranslations('quality')
  const [skill, setSkill] = useState<DataType>(initialSkill)
  const skillKey = SKILL_KEY[skill]

  return (
    <Dialog
      // ---- Re-open on the skill currently selected in the grid ----
      onOpenChange={(open) => open && setSkill(initialSkill)}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 shrink-0"
          aria-label={ta('rulesLabel')}
          title={ta('rulesLabel')}
        >
          <BookOpen className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        {/* ---- Skill selector ---- */}
        <div className="glass-inset flex flex-wrap gap-0.5 rounded-xl p-0.5">
          {skills.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSkill(key)}
              className={cn(
                'h-8 flex-1 rounded-[0.6rem] px-2 text-xs font-semibold transition-colors',
                skill === key
                  ? 'glass text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tsk(SKILL_KEY[key])}
            </button>
          ))}
        </div>

        {withIntro.includes(skill) && (
          <p className="text-sm text-muted-foreground">
            {t(`${skillKey as 'serve' | 'defense'}.intro`)}
          </p>
        )}

        {/* ---- One line per tracked quality ---- */}
        <ul className="space-y-2">
          {trackedQualities[skill].map((q) => (
            <li key={q} className="flex items-start gap-3">
              <span
                className="flex h-7 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white"
                style={{
                  backgroundColor: getNotionColorFromStats(skill, q),
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                }}
              >
                {q}
              </span>
              <div className="text-sm">
                <div className="font-medium">
                  {tq(`${skillKey}.${QUALITY_KEY[q]}`)}
                </div>
                <div className="text-muted-foreground">
                  {t(
                    `${skillKey}.${QUALITY_KEY[q]}` as Parameters<typeof t>[0],
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
