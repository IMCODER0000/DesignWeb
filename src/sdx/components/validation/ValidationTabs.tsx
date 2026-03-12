import type { TabName } from '../../pages/ValidationPage'

interface Props {
  activeTab: TabName
  onChange: (tab: TabName) => void
}

const TABS: { key: TabName; label: string }[] = [
  { key: 'queue', label: '검토 대기열' },
  { key: 'stats', label: '분류 통계' },
  { key: 'audit', label: '감사 로그' },
  { key: 'rules', label: '자동승인 규칙' },
]

export default function ValidationTabs({ activeTab, onChange }: Props) {
  return (
    <div className="sdx-val-tabs">
      {TABS.map(t => (
        <div
          key={t.key}
          className={`sdx-val-tab${activeTab === t.key ? ' active' : ''}`}
          onClick={() => onChange(t.key)}
        >
          {t.label}
        </div>
      ))}
    </div>
  )
}