type TabKey = 'treemap' | 'heatmap' | 'table' | 'trend'

interface DashboardTabsProps {
    activeTab: TabKey
    onTabChange: (tab: TabKey) => void
}

const TABS: { key: TabKey; label: string }[] = [
    { key: 'treemap', label: '트리맵' },
    { key: 'heatmap', label: '히트맵' },
    { key: 'table', label: '테이블뷰' },
    { key: 'trend', label: '추이분석' },
]

function DashboardTabs({ activeTab, onTabChange }: DashboardTabsProps) {
    return (
        <div className="sdx-tabs">
            {TABS.map(tab => (
                <div
                    key={tab.key}
                    className={`sdx-tab${activeTab === tab.key ? ' active' : ''}`}
                    onClick={() => onTabChange(tab.key)}
                >
                    {tab.label}
                </div>
            ))}
        </div>
    )
}

export default DashboardTabs