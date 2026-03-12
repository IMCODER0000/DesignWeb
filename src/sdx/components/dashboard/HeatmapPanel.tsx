import { useMemo } from 'react'
import type { PiiRecord } from '../../data/dashboardData'
import { PII_TYPES_HEATMAP } from '../../data/dashboardData'

interface HeatmapPanelProps {
    data: PiiRecord[]
}

/* 건수 → 히트 레벨 클래스 */
const heatClass = (total: number): string => {
    if (total === 0) return 'sdx-h0'
    if (total <= 100) return 'sdx-h1'
    if (total <= 1000) return 'sdx-h2'
    if (total <= 10000) return 'sdx-h3'
    if (total <= 50000) return 'sdx-h4'
    return 'sdx-h5'
}

/* 히트맵 열 헤더 축약 */
const shortLabel = (pii: string) =>
    pii.replace('번호', '').replace('주소', '')

function HeatmapPanel({ data }: HeatmapPanelProps) {
    const dbs = useMemo(() => [...new Set(data.map(d => d.db))], [data])

    /* DB × PII 유형 매트릭스 */
    const matrix = useMemo(() => {
        const map: Record<string, Record<string, number>> = {}
        data.forEach(d => {
            if (!map[d.db]) map[d.db] = {}
            map[d.db][d.pii] = (map[d.db][d.pii] || 0) + d.count
        })
        return map
    }, [data])

    return (
        <div className="sdx-heatmap-wrap">
            <table className="sdx-heatmap">
                <thead>
                    <tr>
                        <th className="row-h">DB \ PII 유형</th>
                        {PII_TYPES_HEATMAP.map(pii => (
                            <th key={pii}>{shortLabel(pii)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {dbs.map(db => (
                        <tr key={db}>
                            <th className="row-h">{db}</th>
                            {PII_TYPES_HEATMAP.map(pii => {
                                const total = matrix[db]?.[pii] ?? 0
                                return (
                                    <td
                                        key={pii}
                                        className={heatClass(total)}
                                        title={`${db} · ${pii}: ${total.toLocaleString()}건`}
                                    >
                                        {total > 0 ? total.toLocaleString() : '-'}
                                    </td>
                                )
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default HeatmapPanel