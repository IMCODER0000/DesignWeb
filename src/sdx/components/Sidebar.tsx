import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import WizardPopup from '../pages/wizard/WizardPopup'
import {
    IconChevronsLeft,
    IconChevronsRight,
    IconChevronDown,
    IconChevronUp,
    IconDatabase,
    IconScan,
    IconFilter,
    IconColumns,
    IconSettings,
    IconActivity,
    IconLayoutDashboard,
    IconWand,
    IconFileReport,
    IconListCheck,
    IconPencilCheck,
} from '@tabler/icons-react'
import '../styles/sidebar.css'

interface MenuItem {
    to?: string
    onClick?: () => void
    icon: React.ElementType
    label: string
}

interface MenuGroup {
    label: string
    to?: string
    icon?: React.ElementType
    children?: MenuItem[]
}

const menuGroups: MenuGroup[] = [
    {
        label: 'Quick Assistant',
        children: [
            { icon: IconWand, label: '구성 시작' },
        ],
    },
    {
        label: '검출기준 정의',
        children: [
            { to: 'db-detect',      icon: IconDatabase,        label: '검출DB' },
            { to: 'detect-pattern', icon: IconScan,            label: '검출패턴' },
            { to: 'exclude-filter', icon: IconFilter,          label: '대상제외필터' },
            { to: 'target-column',  icon: IconColumns,         label: '대상컬럼' },
        ],
    },
    {
        label: '검출작업',
        children: [
            { to: 'job-settings',   icon: IconSettings,        label: '작업 설정' },
            { to: 'monitoring',     icon: IconActivity,        label: '작업 모니터링' },
            { to: 'history',        icon: IconListCheck,        label: '작업 이력' },
        ],
    },
    {
        label: '검출결과',
        children: [
            { to: 'dashboard',      icon: IconLayoutDashboard, label: '대시보드' },
            { to: 'report',         icon: IconFileReport,      label: '보고서' },
        ],
    },
    {
        label: '검토/승인',
        children: [
            { to: 'validation',     icon: IconPencilCheck,     label: '검토/승인' },
        ],
    },
]

function Sidebar() {
    const [collapsed, setCollapsed] = useState(false)
    const [wizardOpen, setWizardOpen] = useState(false)
    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
        () => Object.fromEntries(menuGroups.filter(g => g.children).map(g => [g.label, true]))
    )

    const toggleGroup = (label: string) => {
        setOpenGroups(prev => ({ ...prev, [label]: !prev[label] }))
    }

    return (
        <nav className={`sdx-sidebar${collapsed ? ' collapsed' : ''}`}>
            <ul className="sdx-sidebar-menu">
                {menuGroups.map(group => {
                    const isOpen = openGroups[group.label]
                    return (
                        <li key={group.label} className="sdx-sidebar-group">
                            {/* children 없고 to 있으면 직접 NavLink */}
                            {!group.children && group.to ? (
                                <NavLink
                                    to={group.to}
                                    className={({ isActive }) =>
                                        `sdx-sidebar-item${isActive ? ' active' : ''}`
                                    }
                                >
                                    {group.icon && <group.icon size={18} stroke={1.5} />}
                                    {!collapsed && <span className="sdx-sidebar-label">{group.label}</span>}
                                </NavLink>
                            ) : (
                                <>
                                    {/* 구분 라벨 — 접힌 상태에서는 숨김 */}
                                    {!collapsed && (
                                        <div
                                            className="sdx-sidebar-group-label"
                                            onClick={() => toggleGroup(group.label)}
                                        >
                                            <span className="sdx-sidebar-group-text">{group.label}</span>
                                            <span className="sdx-sidebar-group-arrow">
                                                {isOpen
                                                    ? <IconChevronUp size={13} stroke={2} />
                                                    : <IconChevronDown size={13} stroke={2} />
                                                }
                                            </span>
                                        </div>
                                    )}

                                    {/* 1뎁스 메뉴 — 접힌 상태에서는 항상 표시 */}
                                    {(isOpen || collapsed) && (
                                        <ul className="sdx-sidebar-children">
                                            {group.children!.map(item => (
                                                <li key={item.label} data-tooltip={collapsed ? item.label : undefined}>
                                                    {item.to ? (
                                                        <NavLink
                                                            to={item.to}
                                                            className={({ isActive }) =>
                                                                `sdx-sidebar-item${isActive ? ' active' : ''}`
                                                            }
                                                        >
                                                            <item.icon size={18} stroke={1.5} />
                                                            <span className="sdx-sidebar-label">{item.label}</span>
                                                        </NavLink>
                                                    ) : (
                                                        <button
                                                            className="sdx-sidebar-item"
                                                            onClick={() => item.label === '구성 시작' && setWizardOpen(true)}
                                                        >
                                                            <item.icon size={18} stroke={1.5} />
                                                            <span className="sdx-sidebar-label">{item.label}</span>
                                                        </button>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </>
                            )}
                        </li>
                    )
                })}
            </ul>

            <div
                className="sdx-sidebar-toggle"
                onClick={() => setCollapsed(prev => !prev)}
                title="사이드바 접기/펼치기"
            >
                {collapsed ? <IconChevronsRight size={18} /> : <IconChevronsLeft size={18} />}
            </div>

            <WizardPopup open={wizardOpen} onClose={() => setWizardOpen(false)} />
        </nav>
    )
}

export default Sidebar