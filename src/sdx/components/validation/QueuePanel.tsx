import { useMemo } from 'react'
import type { ValidationItem, RiskLevel } from '../../data/validationData'
import type { Filters } from '../../pages/ValidationPage'
import QueueGroup from './QueueGroup'
import { RISK_META } from '../../data/validationData'

interface Props {
  filtered: ValidationItem[]
  filters: Filters
  onFilterChange: (key: keyof Filters, value: string) => void
  onOpenDetail: (id: number) => void
  onBulkApprove: (ids: number[]) => void
  onExport: () => void
}

const RISK_ORDER: RiskLevel[] = ['Critical', 'High', 'Medium', 'Low']

export default function QueuePanel({
  filtered, filters, onFilterChange, onOpenDetail, onBulkApprove, onExport,
}: Props) {

  const groups = useMemo(() => {
    const map: Record<RiskLevel, ValidationItem[]> = {
      Critical: [], High: [], Medium: [], Low: [],
    }
    filtered.forEach(d => {
      if (map[d.risk]) map[d.risk].push(d)
    })
    return map
  }, [filtered])

  const handleBulk = () => {
    const checked = document.querySelectorAll<HTMLInputElement>(
      '.sdx-val-item-chk:checked'
    )
    const ids = Array.from(checked).map(c => parseInt(c.dataset.id ?? '0', 10))
    onBulkApprove(ids)
  }

  return (
    <div className="sdx-val-panel">
      {/* 필터 행 */}
      <div className="sdx-val-filter-row">
        <select
          value={filters.grade}
          onChange={e => onFilterChange('grade', e.target.value)}
        >
          <option value="">전체 등급</option>
          <option>고유식별정보</option>
          <option>민감정보</option>
          <option>일반개인정보</option>
        </select>
        <select
          value={filters.risk}
          onChange={e => onFilterChange('risk', e.target.value)}
        >
          <option value="">전체 위험도</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select
          value={filters.db}
          onChange={e => onFilterChange('db', e.target.value)}
        >
          <option value="">전체 DB</option>
          <option>HR_DB</option>
          <option>CRM_DB</option>
          <option>BILLING_DB</option>
          <option>LOG_DB</option>
          <option>PARTNER_DB</option>
        </select>
        <select
          value={filters.status}
          onChange={e => onFilterChange('status', e.target.value)}
        >
          <option value="">전체 상태</option>
          <option>검토대기</option>
          <option>승인</option>
          <option>등급수정</option>
          <option>오탐</option>
          <option>반려</option>
          <option>보류</option>
        </select>
        <div style={{ flex: 1 }} />
        <button
          className="sdx-val-btn sdx-val-btn-success sdx-val-btn-sm"
          onClick={handleBulk}
        >
          ✅ 일괄 승인
        </button>
        <button
          className="sdx-val-btn sdx-val-btn-ghost sdx-val-btn-sm"
          onClick={onExport}
        >
          📥 내보내기
        </button>
      </div>

      {/* 큐 그룹 */}
      {RISK_ORDER.map(risk => {
        const g = groups[risk]
        if (!g.length) return null
        return (
          <QueueGroup
            key={risk}
            risk={risk}
            meta={RISK_META[risk]}
            items={g}
            onOpenDetail={onOpenDetail}
          />
        )
      })}
    </div>
  )
}