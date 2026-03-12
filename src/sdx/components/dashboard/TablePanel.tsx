import { useState, useMemo } from 'react'
import type { PiiRecord } from '../../data/dashboardData'

interface TablePanelProps {
    data: PiiRecord[]
}

type SortKey = 'db' | 'table' | 'col' | 'pii' | 'cat' | 'count' | 'risk'
const SORT_KEYS: SortKey[] = ['db', 'table', 'col', 'pii', 'cat', 'count', 'risk']
const HEADERS = ['DB명', '테이블', '컬럼', 'PII 유형', '등급', '건수', '위험도']

const riskBadge = (risk: string) => {
    if (risk === 'high') return <span className="sdx-badge high">상</span>
    if (risk === 'med') return <span className="sdx-badge med">중</span>
    return <span className="sdx-badge low">하</span>
}

const statusBadge = (status: string) => {
    if (status === '확인완료') return <span className="sdx-badge confirmed">확인완료</span>
    if (status === '검토대기') return <span className="sdx-badge pending">검토대기</span>
    return <span className="sdx-badge unconfirmed">미확인</span>
}

function TablePanel({ data }: TablePanelProps) {
    const [sortCol, setSortCol] = useState<number>(-1)
    const [sortAsc, setSortAsc] = useState(true)

    const handleSort = (colIdx: number) => {
        if (sortCol === colIdx) {
            setSortAsc(prev => !prev)
        } else {
            setSortCol(colIdx)
            setSortAsc(true)
        }
    }

    const sorted = useMemo(() => {
        if (sortCol < 0) return data
        const key = SORT_KEYS[sortCol]
        return [...data].sort((a, b) => {
            const va = a[key]
            const vb = b[key]
            if (typeof va === 'number' && typeof vb === 'number') {
                return sortAsc ? va - vb : vb - va
            }
            return sortAsc
                ? String(va).localeCompare(String(vb))
                : String(vb).localeCompare(String(va))
        })
    }, [data, sortCol, sortAsc])

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 14, color: '#4a5568' }}>
                    <strong>{sorted.length}</strong>건 표시
                </div>
                <button
                    className="sdx-btn-action"
                    onClick={() => alert('CSV 다운로드 (목업)')}
                >
                    📥 CSV 다운로드
                </button>
            </div>

            <table className="sdx-detail-table">
                <thead>
                    <tr>
                        {HEADERS.map((h, i) => (
                            <th
                                key={h}
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort(i)}
                            >
                                {h} ↕
                            </th>
                        ))}
                        <th>확인상태</th>
                        <th>조치</th>
                    </tr>
                </thead>
                <tbody>
                    {sorted.map((d, i) => (
                        <tr key={`${d.db}-${d.table}-${d.col}-${i}`}>
                            <td>{d.db}</td>
                            <td>{d.table}</td>
                            <td><strong>{d.col}</strong></td>
                            <td>{d.pii}</td>
                            <td>{d.cat}</td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>
                                {d.count.toLocaleString()}
                            </td>
                            <td>{riskBadge(d.risk)}</td>
                            <td>{statusBadge(d.status)}</td>
                            <td>
                                <button
                                    className="sdx-btn-action"
                                    onClick={() => alert('조치 화면으로 이동 (목업)')}
                                >
                                    조치
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    )
}

export default TablePanel