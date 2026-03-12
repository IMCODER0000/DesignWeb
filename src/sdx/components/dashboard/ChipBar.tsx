import type { Filters } from '../../pages/DashboardPage'
import { PII_OPTIONS, RISK_OPTIONS } from '../../data/dashboardData'

interface ChipBarProps {
    filters: Filters
    onRemove: (key: keyof Filters) => void
}

/* 코드값 → 표시 라벨 변환 */
const piiLabel = (code: string) => PII_OPTIONS.find(o => o.value === code)?.label ?? code
const riskLabel = (code: string) => RISK_OPTIONS.find(o => o.value === code)?.label ?? code

function ChipBar({ filters, onRemove }: ChipBarProps) {
    const chips: { key: keyof Filters; label: string }[] = []

    if (filters.db) chips.push({ key: 'db', label: `DB: ${filters.db}` })
    if (filters.pii) chips.push({ key: 'pii', label: `PII: ${piiLabel(filters.pii)}` })
    if (filters.risk) chips.push({ key: 'risk', label: `등급: ${riskLabel(filters.risk)}` })
    if (filters.status) chips.push({ key: 'status', label: `상태: ${filters.status}` })
    if (filters.search) chips.push({ key: 'search', label: `검색: ${filters.search}` })

    if (chips.length === 0) return <div className="sdx-chip-bar" />

    return (
        <div className="sdx-chip-bar">
            {chips.map(chip => (
                <div key={chip.key} className="sdx-chip">
                    {chip.label}
                    <span className="x" onClick={() => onRemove(chip.key)}>×</span>
                </div>
            ))}
        </div>
    )
}

export default ChipBar