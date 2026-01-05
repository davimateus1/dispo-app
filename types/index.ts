export type Period = "morning" | "afternoon" | "night"

export interface EnergyEntry {
  id: string
  date: string
  period: Period
  score: number
  comment?: string
  timestamp: number
}

export interface UserData {
  name: string
  hasCompletedOnboarding: boolean
}

export interface DailyStats {
  date: string
  morning?: number
  afternoon?: number
  night?: number
  average: number
}
