import { PII_OPTIONS, RISK_OPTIONS, STATUS_OPTIONS } from '../../data/dashboardData'
import type { Filters } from '../../pages/DashboardPage'

interface FilterBarProps {
    filters: Filters
    dbOptions: string[]
    onFilterChange: (key: keyof Filters, value: string) => void
}

function FilterBar({ filters, dbOptions, onFilterChange }: FilterBarProps) {
    return (
        <div className="sdx-filter-bar">
            <select
                value={filters.db}
                onChange={e => onFilterChange('db', e.target.value)}
            >
                <option value="">전체 DB</option>
                {dbOptions.map(db => (
                    <option key={db} value={db}>{db}</option>
                ))}
            </select>

            <select
                value={filters.pii}
                onChange={e => onFilterChange('pii', e.target.value)}
            >
                <option value="">전체 PII 유형</option>
                {PII_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>

            <select
                value={filters.risk}
                onChange={e => onFilterChange('risk', e.target.value)}
            >
                <option value="">전체 등급</option>
                {RISK_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>

            <select
                value={filters.status}
                onChange={e => onFilterChange('status', e.target.value)}
            >
                <option value="">전체 상태</option>
                {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                ))}
            </select>

            <input
                type="text"
                value={filters.search}
                onChange={e => onFilterChange('search', e.target.value)}
                placeholder="테이블명, 컬럼명 검색..."
            />
        </div>
    )
}

export default FilterBar