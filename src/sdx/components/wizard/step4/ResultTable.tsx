import { useState } from 'react'
import type { ResultRecord } from '../../../data/patterns'
import * as React from "react";

interface ResultTableProps {
    results: ResultRecord[]
    dispatch: React.Dispatch<any>
}

function ResultTable({ results, dispatch }: ResultTableProps) {
    const [checkedRows, setCheckedRows] = useState<Set<number>>(new Set())
    const [allChecked, setAllChecked] = useState(false)

    const toggleAll = (checked: boolean) => {
        setAllChecked(checked)
        if (checked) {
            setCheckedRows(new Set(results.map((_, i) => i)))
        } else {
            setCheckedRows(new Set())
        }
    }

    const toggleRow = (idx: number) => {
        setCheckedRows(prev => {
            const next = new Set(prev)
            if (next.has(idx)) next.delete(idx)
            else next.add(idx)
            return next
        })
    }

    const handleBulkApprove = () => {
        const indices = Array.from(checkedRows)
        if (indices.length === 0) {
            dispatch({ type: 'SHOW_TOAST', msg: '⚠️ 선택된 항목이 없습니다' })
            return
        }
        dispatch({ type: 'BULK_APPROVE', indices })
        const cnt = indices.filter(i => results[i].status === 'pending').length
        dispatch({ type: 'SHOW_TOAST', msg: `✅ ${cnt}개 항목이 일괄 승인되었습니다` })
        setCheckedRows(new Set())
        setAllChecked(false)
    }

    const scoreColor = (score: number) => {
        if (score >= 80) return '#e53e3e'
        if (score >= 60) return '#ed8936'
        return '#38a169'
    }

    return (
        <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button className="sdx-wiz-btn sdx-wiz-btn-success" onClick={handleBulkApprove}>
                    ✅ 일괄 승인
                </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table className="sdx-wiz-result-table">
                    <thead>
                        <tr>
                            <th><input type="checkbox" checked={allChecked} onChange={e => toggleAll(e.target.checked)} /></th>
                            <th>테이블</th>
                            <th>컬럼</th>
                            <th>등급</th>
                            <th>검출건수</th>
                            <th>위험점수</th>
                            <th>상태</th>
                            <th>액션</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((r, i) => (
                            <tr key={`${r.tbl}-${r.col}`}>
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={checkedRows.has(i)}
                                        onChange={() => toggleRow(i)}
                                    />
                                </td>
                                <td style={{ fontWeight: 500 }}>{r.tbl}</td>
                                <td><code style={{ fontSize: 12 }}>{r.col}</code></td>
                                <td><span className={`sdx-wiz-grade-badge ${r.gradeClass}`}>{r.grade}</span></td>
                                <td style={{ fontWeight: 600 }}>{r.cnt.toLocaleString()}</td>
                                <td>
                                    <span style={{ fontWeight: 700, color: scoreColor(r.score) }}>
                                        {r.score}점
                                    </span>
                                </td>
                                <td>
                                    <span className={`sdx-wiz-status-badge ${r.status === 'pending' ? 'sdx-wiz-status-pending' : 'sdx-wiz-status-approved'}`}>
                                        {r.status === 'pending' ? '⏳ 대기' : '✅ 승인'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="sdx-wiz-review-btn"
                                        onClick={() => {
                                            dispatch({ type: 'APPROVE_ROW', index: i })
                                            dispatch({ type: 'SHOW_TOAST', msg: `✅ ${r.tbl}.${r.col} 항목이 승인되었습니다` })
                                        }}
                                    >검토</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default ResultTable