import React, { useEffect, useMemo, useState } from 'react'
import WeeklyGrid from './components/WeeklyGrid'
import { Section } from './models'

type DayColumn = {
  label: string
  dayIndex: 1 | 2 | 3 | 4 | 5
}

type Period = {
  id: number
  label: string
  start: number
  end: number
}

type TimetableOption = {
  title: string
  location: string
}

type TimetableCell = {
  options: TimetableOption[]
}

const DAYS: DayColumn[] = [
  { label: '月', dayIndex: 1 },
  { label: '火', dayIndex: 2 },
  { label: '水', dayIndex: 3 },
  { label: '木', dayIndex: 4 },
  { label: '金', dayIndex: 5 },
]

const PERIODS: Period[] = [
  { id: 1, label: '1限', start: 9 * 60, end: 10 * 60 + 30 },
  { id: 2, label: '2限', start: 10 * 60 + 40, end: 12 * 60 + 10 },
  { id: 3, label: '3限', start: 13 * 60, end: 14 * 60 + 30 },
  { id: 4, label: '4限', start: 14 * 60 + 40, end: 16 * 60 + 10 },
  { id: 5, label: '5限', start: 16 * 60 + 20, end: 17 * 60 + 50 },
  { id: 6, label: '6限', start: 18 * 60, end: 19 * 60 + 30 },
]

const STORAGE_KEY = 'timetable-v1'

function makeCellKey(dayIndex: number, periodId: number) {
  return `${dayIndex}-${periodId}`
}

function createEmptyOption(): TimetableOption {
  return { title: '', location: '' }
}

function createEmptyCell(): TimetableCell {
  return { options: [createEmptyOption()] }
}

function createEmptyCells() {
  const cells: Record<string, TimetableCell> = {}
  for (const day of DAYS) {
    for (const period of PERIODS) {
      cells[makeCellKey(day.dayIndex, period.id)] = createEmptyCell()
    }
  }
  return cells
}

function normalizeLoadedCells(raw: unknown) {
  const base = createEmptyCells()

  if (!raw || typeof raw !== 'object') {
    return base
  }

  for (const day of DAYS) {
    for (const period of PERIODS) {
      const key = makeCellKey(day.dayIndex, period.id)
      const cell = (raw as Record<string, unknown>)[key]
      if (!cell || typeof cell !== 'object') {
        continue
      }

      const maybeOptions = (cell as { options?: unknown }).options
      if (Array.isArray(maybeOptions)) {
        const options = maybeOptions
          .filter((option): option is TimetableOption => typeof option === 'object' && option !== null)
          .map((option) => ({
            title: typeof option.title === 'string' ? option.title : '',
            location: typeof option.location === 'string' ? option.location : '',
          }))
        base[key] = { options: options.length > 0 ? options : [createEmptyOption()] }
        continue
      }

      const title = typeof (cell as { title?: unknown }).title === 'string' ? (cell as { title: string }).title : ''
      const location =
        typeof (cell as { location?: unknown }).location === 'string'
          ? (cell as { location: string }).location
          : ''
      base[key] = { options: [{ title, location }] }
    }
  }

  return base
}

function minutesToHHMM(minutes: number) {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0')
  const m = (minutes % 60).toString().padStart(2, '0')
  return `${h}:${m}`
}

export default function App() {
  const [cells, setCells] = useState<Record<string, TimetableCell>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? normalizeLoadedCells(JSON.parse(raw)) : createEmptyCells()
    } catch {
      return createEmptyCells()
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cells))
  }, [cells])

  const sections = useMemo<Section[]>(() => {
    const next: Section[] = []

    for (const day of DAYS) {
      for (const period of PERIODS) {
        const cell = cells[makeCellKey(day.dayIndex, period.id)]
        for (let optionIndex = 0; optionIndex < cell.options.length; optionIndex += 1) {
          const option = cell.options[optionIndex]
          const title = option.title.trim()
          if (!title) {
            continue
          }

          next.push({
            id: `sec-${day.dayIndex}-${period.id}-${optionIndex}`,
            courseId: `course-${day.dayIndex}-${period.id}-${optionIndex}`,
            type: 'lecture',
            sectionCode: title,
            day: day.dayIndex,
            start: period.start,
            end: period.end,
            location: option.location.trim() || undefined,
          })
        }
      }
    }

    return next
  }, [cells])

  const registeredCount = sections.length

  function handleCellChange(
    dayIndex: number,
    periodId: number,
    optionIndex: number,
    field: 'title' | 'location',
    value: string,
  ) {
    const key = makeCellKey(dayIndex, periodId)
    setCells((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        options: prev[key].options.map((option, idx) => {
          if (idx !== optionIndex) {
            return option
          }
          return {
            ...option,
            [field]: value,
          }
        }),
      },
    }))
  }

  function handleAddCandidate(dayIndex: number, periodId: number) {
    const key = makeCellKey(dayIndex, periodId)
    setCells((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        options: [...prev[key].options, createEmptyOption()],
      },
    }))
  }

  function handleRemoveCandidate(dayIndex: number, periodId: number, optionIndex: number) {
    const key = makeCellKey(dayIndex, periodId)
    setCells((prev) => {
      const filtered = prev[key].options.filter((_, idx) => idx !== optionIndex)
      return {
        ...prev,
        [key]: {
          ...prev[key],
          options: filtered.length > 0 ? filtered : [createEmptyOption()],
        },
      }
    })
  }

  function handleReset() {
    setCells(createEmptyCells())
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>履修時間割エディタ</h1>
        <p>曜日と時限の表に科目を入力して、今学期の時間割を作成できます。</p>
      </header>

      <main className="app-main">
        <section className="card">
          <div className="card-head">
            <h2>時間割入力</h2>
            <button type="button" className="danger-btn" onClick={handleReset}>
              全クリア
            </button>
          </div>
          <div className="table-wrap">
            <table className="timetable-input">
              <thead>
                <tr>
                  <th>時限</th>
                  {DAYS.map((day) => (
                    <th key={day.dayIndex}>{day.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIODS.map((period) => (
                  <tr key={period.id}>
                    <th>
                      <div>{period.label}</div>
                      <small>
                        {minutesToHHMM(period.start)} - {minutesToHHMM(period.end)}
                      </small>
                    </th>
                    {DAYS.map((day) => {
                      const cell = cells[makeCellKey(day.dayIndex, period.id)]
                      return (
                        <td key={`${day.dayIndex}-${period.id}`}>
                          {cell.options.map((option, optionIndex) => (
                            <div key={`${day.dayIndex}-${period.id}-${optionIndex}`} className="candidate-item">
                              <div className="candidate-head">
                                <strong>候補{optionIndex + 1}</strong>
                                {cell.options.length > 1 ? (
                                  <button
                                    type="button"
                                    className="link-danger-btn"
                                    onClick={() => handleRemoveCandidate(day.dayIndex, period.id, optionIndex)}
                                  >
                                    削除
                                  </button>
                                ) : null}
                              </div>
                              <label>
                                <span>科目</span>
                                <input
                                  value={option.title}
                                  onChange={(e) =>
                                    handleCellChange(day.dayIndex, period.id, optionIndex, 'title', e.target.value)
                                  }
                                />
                              </label>
                              <label>
                                <span>授業科目区分</span>
                                <input
                                  value={option.location}
                                  onChange={(e) =>
                                    handleCellChange(day.dayIndex, period.id, optionIndex, 'location', e.target.value)
                                  }
                                />
                              </label>
                            </div>
                          ))}
                          <button
                            type="button"
                            className="add-candidate-btn"
                            onClick={() => handleAddCandidate(day.dayIndex, period.id)}
                          >
                            + 候補を追加
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>入力プレビュー</h2>
            <p>{registeredCount}コマ登録済み</p>
          </div>
          <WeeklyGrid sections={sections} />
        </section>
      </main>
    </div>
  )
}
