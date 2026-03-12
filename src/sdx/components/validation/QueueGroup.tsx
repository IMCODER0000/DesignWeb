import { useState, useCallback } from 'react'
import type { ValidationItem, RiskLevel } from '../../data/validationData'

interface Props {
  risk: RiskLevel
  meta: { cls: string; label: string }
  items: ValidationItem[]
  onOpenDetail: (id: number) => void
}

function statusBadgeClass(s: string): string {
  const m: Record<string, string> = {
    '검토대기': 'sdx-val-b-pending',
    '승인': 'sdx-val-b-approved',
    '등급수정': 'sdx-val-b-modified',
    '오탐': 'sdx-val-b-fp',
    '반려': 'sdx-val-b-rejected',
    '보류': 'sdx-val-b-hold',
    '확정': 'sdx-val-b-approved',
  }
  return m[s] ?? 'sdx-val-b-info'
}

function catBadgeClass(cat: string): string {
  if (cat === '고유식별정보') return 'sdx-val-b-crit'
  if (cat === '민감정보') return 'sdx-val-b-high'
  return 'sdx-val-b-med'
}

function scoreColor(score: number): string {
  if (score >= 90) return '#e53e3e'
  if (score >= 70) return '#ed8936'
  if (score >= 50) return '#ecc94b'
  return '#48bb78'
}

export default function QueueGroup({ risk, meta, items, onOpenDetail }: Props) {
  const [open, setOpen] = useState(true)

  const handleGroupToggle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const checked = e.target.checked
      document
        .querySelectorAll<HTMLInputElement>(
          `.sdx-val-item-chk[data-risk="${risk}"]`
        )
        .forEach(c => { c.checked = checked })
    },
    [risk],
  )

  return (
    <div className="sdx-val-queue-group">
      <div
        className={`sdx-val-queue-header ${meta.cls}`}
        onClick={() => setOpen(prev => !prev)}
      >
        <span>{meta.label}</span>
        <span className="cnt">{items.length}건</span>
      </div>
      <div className={`sdx-val-queue-body${open ? ' open' : ''}`}>
        <table className="sdx-val-q-table">
          <thead>
            <tr>
              <th style={{ width: 30 }}>
                <input
                  type="checkbox"
                  className="sdx-val-chk"
                  onChange={handleGroupToggle}
                  onClick={e => e.stopPropagation()}
                />
              </th>
              <th>DB</th>
              <th>테이블.컬럼</th>
              <th>PII 유형</th>
              <th>법적 등급</th>
              <th>건수</th>
              <th>점수</th>
              <th>상태</th>
              <th>조치</th>
            </tr>
          </thead>
          <tbody>
            {items.map(d => (
              <tr key={d.id}>
                <td>
                  <input
                    type="checkbox"
                    className="sdx-val-chk sdx-val-item-chk"
                    data-id={d.id}
                    data-risk={risk}
                  />
                </td>
                <td>{d.db}</td>
                <td>
                  <strong>{d.table}</strong>.{d.col}
                </td>
                <td>{d.pii}</td>
                <td>
                  <span className={`sdx-val-badge ${catBadgeClass(d.cat)}`}>
                    {d.cat}
                  </span>
                </td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  {d.count.toLocaleString()}
                </td>
                <td>
                  {d.score}
                  <div className="sdx-val-score-bar">
                    <div
                      className="sdx-val-score-fill"
                      style={{
                        width: `${d.score}%`,
                        background: scoreColor(d.score),
                      }}
                    />
                  </div>
                </td>
                <td>
                  <span className={`sdx-val-badge ${statusBadgeClass(d.status)}`}>
                    {d.status}
                  </span>
                </td>
                <td>
                  <button
                    className="sdx-val-btn sdx-val-btn-primary sdx-val-btn-sm"
                    onClick={() => onOpenDetail(d.id)}
                  >
                    검토
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}