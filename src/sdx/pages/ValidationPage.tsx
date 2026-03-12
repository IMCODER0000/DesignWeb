import { useState, useMemo, useCallback } from 'react'
import {
  VALIDATION_DATA,
  INITIAL_AUDIT_LOGS,
} from '../data/validationData'
import type {
  ValidationItem,
  AuditLog,
  ValidationStatus,
  LegalCategory,
} from '../data/validationData'
import SummaryCards from '../components/validation/SummaryCards'
import ValidationTabs from '../components/validation/ValidationTabs'
import QueuePanel from '../components/validation/QueuePanel'
import StatsPanel from '../components/validation/StatsPanel'
import AuditPanel from '../components/validation/AuditPanel'
import RulesPanel from '../components/validation/RulesPanel'
import DetailModal from '../components/validation/DetailModal'
import Toast from '../components/Toast'
import '../styles/validation.css'

export type TabName = 'queue' | 'stats' | 'audit' | 'rules'

export interface Filters {
  grade: string
  risk: string
  db: string
  status: string
}

export default function ValidationPage() {
  const [items, setItems] = useState<ValidationItem[]>(
    () => VALIDATION_DATA.map(d => ({ ...d }))
  )
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(
    () => [...INITIAL_AUDIT_LOGS]
  )
  const [activeTab, setActiveTab] = useState<TabName>('queue')
  const [filters, setFilters] = useState<Filters>({
    grade: '', risk: '', db: '', status: '',
  })
  const [detailId, setDetailId] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [toastType, setToastType] = useState<'success' | 'warning'>('success')

  /* ---------- 필터링 ---------- */
  const filtered = useMemo(() => {
    return items.filter(d => {
      if (filters.grade && d.cat !== filters.grade) return false
      if (filters.risk && d.risk !== filters.risk) return false
      if (filters.db && d.db !== filters.db) return false
      return !(filters.status && d.status !== filters.status);

    })
  }, [items, filters])

  /* ---------- 요약 카드 ---------- */
  const summary = useMemo(() => {
    const pending = items.filter(d => d.status === '검토대기')
    const fp = items.filter(d => d.status === '오탐').length
    const total = items.length
    return {
      critical: pending.filter(d => d.risk === 'Critical').length,
      high: pending.filter(d => d.risk === 'High').length,
      medium: pending.filter(d => d.risk === 'Medium').length,
      low: pending.filter(d => d.risk === 'Low').length,
      pending: pending.length,
      fpRate: total > 0 ? ((fp / total) * 100).toFixed(1) + '%' : '0%',
    }
  }, [items])

  /* ---------- 토스트 ---------- */
  const showToast = useCallback((msg: string, type: 'success' | 'warning' = 'success') => {
    setToast(msg)
    setToastType(type)
  }, [])

  /* ---------- 필터 변경 ---------- */
  const handleFilterChange = useCallback((key: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  /* ---------- 상세 모달 ---------- */
  const detailItem = useMemo(() => {
    if (detailId === null) return null
    return items.find(x => x.id === detailId) ?? null
  }, [detailId, items])

  /* ---------- 액션 처리 ---------- */
  const handleAction = useCallback((
    id: number,
    action: ValidationStatus,
    note: string,
    modGrade?: LegalCategory | '',
  ) => {
    if (['등급수정', '오탐', '반려'].includes(action) && !note) {
      showToast('사유를 입력해주세요', 'warning')
      return
    }
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item
      const updated = { ...item, status: action }
      if (action === '등급수정' && modGrade) {
        updated.cat = modGrade as LegalCategory
      }
      return updated
    }))

    const item = items.find(x => x.id === id)
    if (item) {
      setAuditLogs(prev => [{
        time: new Date().toLocaleString('ko-KR'),
        who: 'admin@company.co.kr',
        action,
        target: `${item.db}.${item.table}.${item.col}`,
        note,
      }, ...prev])
      showToast(`${item.db}.${item.table}.${item.col} → ${action} 처리 완료`)
    }
    setDetailId(null)
  }, [items, showToast])

  /* ---------- 일괄 승인 ---------- */
  const handleBulkApprove = useCallback((ids: number[]) => {
    if (ids.length === 0) {
      showToast('선택된 항목이 없습니다', 'warning')
      return
    }
    const newLogs: AuditLog[] = []
    setItems(prev => prev.map(item => {
      if (!ids.includes(item.id)) return item
      newLogs.push({
        time: new Date().toLocaleString('ko-KR'),
        who: 'admin@company.co.kr',
        action: '승인',
        target: `${item.db}.${item.table}.${item.col}`,
        note: '일괄 승인',
      })
      return { ...item, status: '승인' as ValidationStatus }
    }))
    setAuditLogs(prev => [...newLogs, ...prev])
    showToast(`${ids.length}건 일괄 승인 완료`)
  }, [showToast])

  /* ---------- 렌더 ---------- */
  return (
    <div className="sdx-val-content">
      <div className="sdx-val-container">
        <SummaryCards summary={summary} />

        <ValidationTabs activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'queue' && (
          <QueuePanel
            filtered={filtered}
            filters={filters}
            onFilterChange={handleFilterChange}
            onOpenDetail={setDetailId}
            onBulkApprove={handleBulkApprove}
            onExport={() => showToast('📥 Excel 내보내기 준비 중...')}
          />
        )}
        {activeTab === 'stats' && (
          <StatsPanel items={items} />
        )}
        {activeTab === 'audit' && (
          <AuditPanel
            logs={auditLogs}
            onPdfExport={() => showToast('PDF 출력 준비 중...')}
          />
        )}
        {activeTab === 'rules' && (
          <RulesPanel onToast={showToast} />
        )}
      </div>

      {detailItem && (
        <DetailModal
          item={detailItem}
          onClose={() => setDetailId(null)}
          onAction={handleAction}
        />
      )}

      {toast && (
        <Toast
          message={toast}
          type={toastType}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}