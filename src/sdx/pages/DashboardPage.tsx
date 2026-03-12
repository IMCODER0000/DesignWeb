import { useState, useMemo } from 'react'
import { DASHBOARD_DATA } from '../data/dashboardData'
import type { PiiRecord } from '../data/dashboardData'
import FilterBar from '../components/dashboard/FilterBar'
import ChipBar from '../components/dashboard/ChipBar'
import SummaryCards from '../components/dashboard/SummaryCards'
import DashboardTabs from '../components/dashboard/DashboardTabs'
import TreemapPanel from '../components/dashboard/TreemapPanel'
import HeatmapPanel from '../components/dashboard/HeatmapPanel'
import TablePanel from '../components/dashboard/TablePanel'
import TrendPanel from '../components/dashboard/TrendPanel'
import '../styles/dashboard.css'

export interface Filters {
    db: string
    pii: string
    risk: string
    status: string
    search: string
}

const INITIAL_FILTERS: Filters = { db: '', pii: '', risk: '', status: '', search: '' }

type TabKey = 'treemap' | 'heatmap' | 'table' | 'trend'

function DashboardPage() {
    const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS)
    const [activeTab, setActiveTab] = useState<TabKey>('treemap')

    /* 필터 변경 핸들러 */
    const updateFilter = (key: keyof Filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }))
    }

    const removeFilter = (key: keyof Filters) => {
        setFilters(prev => ({ ...prev, [key]: '' }))
    }

    /* 필터링된 데이터 (useMemo) */
    const filtered: PiiRecord[] = useMemo(() => {
        return DASHBOARD_DATA.filter(d => {
            if (filters.db && d.db !== filters.db) return false
            if (filters.pii && d.code !== filters.pii) return false
            if (filters.risk && d.risk !== filters.risk) return false
            if (filters.status && d.status !== filters.status) return false
            if (filters.search) {
                const s = filters.search.toLowerCase()
                if (!d.table.toLowerCase().includes(s)
                    && !d.col.toLowerCase().includes(s)
                    && !d.db.toLowerCase().includes(s)) return false
            }
            return true
        })
    }, [filters])

    /* DB 목록 (필터 드롭다운용) */
    const dbOptions = useMemo(() => {
        return [...new Set(DASHBOARD_DATA.map(d => d.db))].sort()
    }, [])

    return (
        <div className="sdx-dashboard">
            <FilterBar
                filters={filters}
                dbOptions={dbOptions}
                onFilterChange={updateFilter}
            />
            <ChipBar filters={filters} onRemove={removeFilter} />

            <div className="sdx-container">
                <SummaryCards data={filtered} />
                <DashboardTabs activeTab={activeTab} onTabChange={setActiveTab} />

                <div className="sdx-panel">
                    {activeTab === 'treemap' && <TreemapPanel data={filtered} />}
                    {activeTab === 'heatmap' && <HeatmapPanel data={filtered} />}
                    {activeTab === 'table' && <TablePanel data={filtered} />}
                    {activeTab === 'trend' && <TrendPanel />}
                </div>
            </div>
        </div>
    )
}

export default DashboardPage