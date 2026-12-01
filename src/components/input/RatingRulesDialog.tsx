'use client'

import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import {
  DataType,
  DataTypeValues,
  NotionNotation,
  notionNotationLabels,
  ratingRules,
} from '@/types'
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

const skills: { key: DataType; label: string }[] = [
  { key: DataTypeValues.ATTACK, label: 'Attack' },
  { key: DataTypeValues.SERVE, label: 'Serve' },
  { key: DataTypeValues.DEFENSE, label: 'Defense' },
  { key: DataTypeValues.RECEP, label: 'Reception' },
  { key: DataTypeValues.BLOCK, label: 'Block' },
  { key: DataTypeValues.SET, label: 'Set' },
]

const order: NotionNotation[] = ['++', '+', '-', '/']

interface RatingRulesDialogProps {
  // ---- Skill shown when the dialog opens (the active grid tab) ----
  initialSkill: DataType
}

// ---- Explicit rating rules, opened from the action grid ----
export default function RatingRulesDialog({
  initialSkill,
}: RatingRulesDialogProps) {
  const [skill, setSkill] = useState<DataType>(initialSkill)
  const { intro, rules } = ratingRules[skill]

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
          aria-label="Rating rules"
          title="Rating rules"
        >
          <BookOpen className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Rating rules</DialogTitle>
          <DialogDescription>
            Rate by what happens on the next touch, not by how the action
            looked.
          </DialogDescription>
        </DialogHeader>

        {/* ---- Skill selector ---- */}
        <div className="glass-inset flex flex-wrap gap-0.5 rounded-xl p-0.5">
          {skills.map(({ key, label }) => (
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
              {label}
            </button>
          ))}
        </div>

        {intro && <p className="text-sm text-muted-foreground">{intro}</p>}

        {/* ---- One line per tracked quality ---- */}
        <ul className="space-y-2">
          {order
            .filter((q) => rules[q])
            .map((q) => (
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
                    {notionNotationLabels[skill][q]}
                  </div>
                  <div className="text-muted-foreground">{rules[q]}</div>
                </div>
              </li>
            ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
