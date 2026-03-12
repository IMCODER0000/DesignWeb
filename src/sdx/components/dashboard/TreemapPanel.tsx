import { useState, useMemo, useCallback } from 'react'
import type { PiiRecord } from '../../data/dashboardData'

interface TreemapPanelProps {
    data: PiiRecord[]
}

/* 드릴다운 단계: level1(전체DB) → level2(DB내 테이블) → level3(테이블내 컬럼) */
type DrillState =
    | { level: 1 }
    | { level: 2; db: string }
    | { level: 3; db: string; table: string }

interface DbGroup {
    count: number
    risk: 'high' | 'med' | 'low'
    tables: Record<string, TableGroup>
}

interface TableGroup {
    count: number
    cols: PiiRecord[]
}

const riskClass = (risk: string) =>
    'sdx-risk-' + (risk === 'med' ? 'medium' : risk)

const maxRisk = (items: PiiRecord[]): 'high' | 'med' | 'low' =>
    items.reduce<'high' | 'med' | 'low'>((r, c) => {
        if (c.risk === 'high') return 'high'
        if (c.risk === 'med' && r !== 'high') return 'med'
        return r
    }, 'low')

function TreemapPanel({ data }: TreemapPanelProps) {
    const [drill, setDrill] = useState<DrillState>({ level: 1 })

    /* DB별 그룹핑 */
    const dbGroups = useMemo(() => {
        const groups: Record<string, DbGroup> = {}
        data.forEach(d => {
            if (!groups[d.db]) groups[d.db] = { count: 0, risk: 'low', tables: {} }
            const g = groups[d.db]
            g.count += d.count
            if (!g.tables[d.table]) g.tables[d.table] = { count: 0, cols: [] }
            g.tables[d.table].count += d.count
            g.tables[d.table].cols.push(d)
            if (d.risk === 'high') g.risk = 'high'
            else if (d.risk === 'med' && g.risk !== 'high') g.risk = 'med'
        })
        return groups
    }, [data])

    /* 필터 변경 시 드릴다운 리셋 */
    const prevDataRef = useState(data)[0]
    if (prevDataRef !== data && drill.level !== 1) {
        setDrill({ level: 1 })
    }

    const goRoot = useCallback(() => setDrill({ level: 1 }), [])
    const goDb = useCallback((db: string) => setDrill({ level: 2, db }), [])
    const goTable = useCallback((db: string, table: string) =>
        setDrill({ level: 3, db, table }), [])

    /* 브레드크럼 렌더 */
    const renderBreadcrumb = () => (
        <div className="sdx-breadcrumb">
            <span className={drill.level === 1 ? 'active' : ''} onClick={goRoot}>전체 DB</span>
            {(drill.level === 2 || drill.level === 3) && (
                <>
                    <span className="sep">›</span>
                    <span
                        className={drill.level === 2 ? 'active' : ''}
                        onClick={() => goDb(drill.db)}
                    >
                        {drill.db}
                    </span>
                </>
            )}
            {drill.level === 3 && (
                <>
                    <span className="sep">›</span>
                    <span className="active">{drill.table}</span>
                </>
            )}
        </div>
    )

    /* Level 1: 전체 DB 카드 */
    const renderLevel1 = () => {
        const sorted = Object.entries(dbGroups).sort((a, b) => b[1].count - a[1].count)
        return (
            <div className="sdx-tm-level1">
                {sorted.map(([db, info]) => {
                    const tblEntries = Object.entries(info.tables)
                        .sort((a, b) => b[1].count - a[1].count)
                    return (
                        <div
                            key={db}
                            className={`sdx-tm-db ${riskClass(info.risk)}`}
                            onClick={() => goDb(db)}
                        >
                            <div className="db-name">{db}</div>
                            <div className="db-count">{info.count.toLocaleString()}</div>
                            <div className="db-tables">{tblEntries.length}개 테이블 검출</div>
                            <div className="sdx-tm-inner">
                                {tblEntries.slice(0, 6).map(([tbl, tInfo]) => (
                                    <div
                                        key={tbl}
                                        className="sdx-tm-table"
                                        onClick={e => { e.stopPropagation(); goTable(db, tbl) }}
                                    >
                                        <div className="t-name">{tbl}</div>
                                        <div className="t-count">{tInfo.count.toLocaleString()}건</div>
                                    </div>
                                ))}
                                {tblEntries.length > 6 && (
                                    <div className="sdx-tm-table">
                                        <div className="t-name">+{tblEntries.length - 6}개 더</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        )
    }

    /* Level 2: DB 내 테이블 카드 */
    const renderLevel2 = () => {
        if (drill.level !== 2) return null
        const tables = dbGroups[drill.db]?.tables ?? {}
        const sorted = Object.entries(tables).sort((a, b) => b[1].count - a[1].count)
        return (
            <div className="sdx-tm-level1">
                {sorted.map(([tbl, info]) => (
                    <div
                        key={tbl}
                        className={`sdx-tm-db ${riskClass(maxRisk(info.cols))}`}
                        style={{ minHeight: 140 }}
                        onClick={() => goTable(drill.db, tbl)}
                    >
                        <div className="db-name">{tbl}</div>
                        <div className="db-count">{info.count.toLocaleString()}</div>
                        <div className="db-tables">{info.cols.length}개 컬럼</div>
                        <div className="sdx-tm-inner">
                            {info.cols.map(c => (
                                <div key={c.col} className="sdx-tm-table">
                                    <div className="t-name">{c.col}</div>
                                    <div className="t-count">{c.pii} · {c.count.toLocaleString()}건</div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    /* Level 3: 테이블 내 컬럼 카드 */
    const renderLevel3 = () => {
        if (drill.level !== 3) return null
        const cols = dbGroups[drill.db]?.tables[drill.table]?.cols ?? []
        return (
            <div className="sdx-tm-level1">
                {cols.map(c => (
                    <div
                        key={c.col}
                        className={`sdx-tm-db ${riskClass(c.risk)}`}
                        style={{ minHeight: 100 }}
                    >
                        <div className="db-name">{c.col}</div>
                        <div className="db-count">{c.count.toLocaleString()}</div>
                        <div className="db-tables">{c.pii} · {c.cat}</div>
                        <div style={{ marginTop: 8 }}>
                            <span style={{
                                background: 'rgba(255,255,255,.25)',
                                padding: '3px 8px',
                                borderRadius: 8,
                                fontSize: 11,
                                color: '#fff',
                            }}>
                                {c.status}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <>
            {renderBreadcrumb()}
            {drill.level === 1 && renderLevel1()}
            {drill.level === 2 && renderLevel2()}
            {drill.level === 3 && renderLevel3()}
        </>
    )
}

export default TreemapPanel