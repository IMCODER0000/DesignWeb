import { useState, useMemo } from 'react'
import type { AuditLog } from '../../data/validationData'

interface Props {
  logs: AuditLog[]
  onPdfExport: () => void
}

function actionBadgeClass(action: string): string {
  if (action === '승인') return 'sdx-val-b-approved'
  if (action === '등급수정') return 'sdx-val-b-modified'
  if (action === '오탐') return 'sdx-val-b-fp'
  return 'sdx-val-b-rejected'
}

function actionIcon(action: string): { cls: string; icon: string } {
  const map: Record<string, { cls: string; icon: string }> = {
    '승인': { cls: 'approve', icon: '✅' },
    '등급수정': { cls: 'modify', icon: '✏️' },
    '오탐': { cls: 'fp', icon: '🚫' },
    '반려': { cls: 'reject', icon: '↩️' },
    '보류': { cls: 'modify', icon: '⏸️' },
  }
  return map[action] ?? { cls: 'modify', icon: 'ℹ️' }
}

export default function AuditPanel({ logs, onPdfExport }: Props) {
  const [dateFrom, setDateFrom] = useState('2026-02-10')
  const [dateTo, setDateTo] = useState('2026-02-11')
  const [actionFilter, setActionFilter] = useState('')

  const filtered = useMemo(() => {
    return logs.filter(l => {
      if (actionFilter && l.action !== actionFilter) return false
      return true
    })
  }, [logs, actionFilter])

  return (
    <div className="sdx-val-panel">
      <div className="sdx-val-filter-row">
        <input
          type="date"
          value={dateFrom}
          onChange={e => setDateFrom(e.target.value)}
          style={{ fontSize: 12 }}
        />
        <span>~</span>
        <input
          type="date"
          value={dateTo}
          onChange={e => setDateTo(e.target.value)}
          style={{ fontSize: 12 }}
        />
        <select
          value={actionFilter}
          onChange={e => setActionFilter(e.target.value)}
        >
          <option value="">전체 액션</option>
          <option>승인</option>
          <option>등급수정</option>
          <option>오탐처리</option>
          <option>반려</option>
        </select>
        <div style={{ flex: 1 }} />
        <button
          className="sdx-val-btn sdx-val-btn-ghost sdx-val-btn-sm"
          onClick={onPdfExport}
        >
          PDF 출력
        </button>
      </div>

      <div>
        {filtered.map((l, i) => {
          const ai = actionIcon(l.action)
          return (
            <div key={i} className="sdx-val-log-entry">
              <div className="sdx-val-log-time">{l.time}</div>
              <div className={`sdx-val-log-icon ${ai.cls}`}>{ai.icon}</div>
              <div className="sdx-val-log-content">
                <div className="log-who">
                  {l.who}{' '}
                  <span
                    className={`sdx-val-badge ${actionBadgeClass(l.action)}`}
                    style={{ marginLeft: 6 }}
                  >
                    {l.action}
                  </span>
                </div>
                <div className="log-what">
                  <strong>{l.target}</strong>
                  {l.note ? ` — ${l.note}` : ''}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}