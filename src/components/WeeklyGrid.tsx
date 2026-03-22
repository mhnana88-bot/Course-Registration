import React from 'react'
import type { Section } from '../models'

const DAYS = ['日', '月', '火', '水', '木', '金', '土']

function minutesToHHMM(m: number){
  const h = Math.floor(m/60).toString().padStart(2,'0')
  const mm = (m%60).toString().padStart(2,'0')
  return `${h}:${mm}`
}

export default function WeeklyGrid({sections}:{sections:Section[]}){
  const sorted = [...sections].sort((a, b) => a.day - b.day || a.start - b.start)

  return (
    <div className="weekly-grid-wrap">
      <div className="weekly-grid">
        {DAYS.map((d,di)=> (
          <div key={d} className="day-column">
            <div className="day-title">{d}</div>
            <div className="day-items">
              {sorted.filter(s=>s.day===di).map(s=> (
                <div key={s.id} className="grid-item">
                  <div className="grid-item-title">{s.sectionCode ?? '授業'}</div>
                  <div className="grid-item-time">{minutesToHHMM(s.start)} - {minutesToHHMM(s.end)}</div>
                  {s.location ? <div className="grid-item-location">{s.location}</div> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
