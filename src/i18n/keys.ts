import { DataType, NotionNotation } from '@/types'

// ---- Stable English keys for the translation files: data values stay
//      as stored in the DB ('défense', '++'...) ----
export type SkillKey =
  | 'attack'
  | 'serve'
  | 'defense'
  | 'reception'
  | 'block'
  | 'set'
export type QualityKey = 'pp' | 'p' | 'm' | 'err'

export const SKILL_KEY: Record<DataType, SkillKey> = {
  attaque: 'attack',
  service: 'serve',
  défense: 'defense',
  réception: 'reception',
  bloc: 'block',
  passe: 'set',
}

export const QUALITY_KEY: Record<NotionNotation, QualityKey> = {
  '++': 'pp',
  '+': 'p',
  '-': 'm',
  '/': 'err',
}

// ---- Stored position codes; labels come from the `positions` messages ----
export const POSITION_CODES = ['OH', 'MB', 'S', 'OP', 'L', 'DS'] as const
export type PositionCode = (typeof POSITION_CODES)[number]

export function isPositionCode(value: string | null): value is PositionCode {
  return POSITION_CODES.includes(value as PositionCode)
}
