import { Course, Section } from '../models'

// シンプルなバックトラック生成器: 各コースから1セクション選び、衝突を避ける
export function generateSchedules(courses: Course[], limit = 50) {
  const results: Section[][] = []
  const chosen: Section[] = []

  function conflict(s: Section) {
    return chosen.some((c) => c.day === s.day && c.start < s.end && s.start < c.end)
  }

  function backtrack(i: number) {
    if (results.length >= limit) return
    if (i >= courses.length) {
      results.push([...chosen])
      return
    }
    const course = courses[i]
    for (const sec of course.sections) {
      if (conflict(sec)) continue
      chosen.push(sec)
      backtrack(i + 1)
      chosen.pop()
    }
  }

  backtrack(0)
  return results
}
