export type Day = 0|1|2|3|4|5|6

export interface Section {
  id: string
  courseId: string
  type: 'lecture' | 'lab' | 'seminar'
  sectionCode?: string
  day: Day
  start: number // minutes from 0:00
  end: number
  location?: string
  weeks?: number[]
}

export interface Course {
  id: string
  code?: string
  title: string
  credits?: number
  instructor?: string
  notes?: string
  sections: Section[]
}

export interface PlannedSection {
  id: string
  sectionId: string
  courseId: string
  color?: string
  userNote?: string
}

export interface Plan {
  id: string
  name: string
  entries: PlannedSection[]
}
