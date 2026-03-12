import { useMemo } from 'react'
import type { ResultRecord } from '../../../data/patterns'
import ResultCards from './ResultCards'
import ResultTable from './ResultTable'
import * as React from "react";

interface ResultViewProps {
    results: ResultRecord[]
    dispatch: React.Dispatch<any>
}

function ResultView({ results, dispatch }: ResultViewProps) {
    const stats = useMemo(() => {
        const total = results.reduce((s, r) => s + r.cnt, 0)
        const critical = results.filter(r => r.grade === '고유식별').reduce((s, r) => s + r.cnt, 0)
        const sensitive = results.filter(r => r.grade === '민감').reduce((s, r) => s + r.cnt, 0)
        const general = results.filter(r => r.grade === '일반').reduce((s, r) => s + r.cnt, 0)
        const pending = results.filter(r => r.status === 'pending').length
        return { total, critical, sensitive, general, pending }
    }, [results])

    return (
        <div className="sdx-wiz-panel active">
            <div className="sdx-wiz-panel-title">
                <div className="icon" style={{ background: '#FED7E2', color: '#97266d' }}>📊</div>
                Step 4 — 결과 확인
            </div>
            <div className="sdx-wiz-tip">
                💡 검출 결과를 확인하고 승인해 주세요.
                <strong>고유식별정보(🔴)</strong>가 포함된 항목을 우선 확인하시기 바랍니다.
            </div>

            <div className="sdx-wiz-status-bar">
                <span className="status-icon">✅</span>
                <span className="status-text">검출 완료</span>
                <span className="status-meta">소요시간: 6분 23초 | 2026-02-10 14:30</span>
            </div>

            <ResultCards stats={stats} />

            <ResultTable results={results} dispatch={dispatch} />

            <div className="sdx-wiz-footer">
                <div style={{ display: 'flex', gap: 8 }}>
                    <button
                        className="sdx-wiz-btn sdx-wiz-btn-secondary"
                        onClick={() => dispatch({ type: 'SHOW_TOAST', msg: '📥 보고서 다운로드 준비 중...' })}
                    >📥 보고서 다운로드</button>
                    <button
                        className="sdx-wiz-btn sdx-wiz-btn-secondary"
                        onClick={() => dispatch({ type: 'SHOW_TOAST', msg: '🗺️ 개인정보 지도로 이동합니다' })}
                    >🗺️ 개인정보 지도</button>
                </div>
                <button
                    className="sdx-wiz-btn sdx-wiz-btn-primary"
                    onClick={() => dispatch({ type: 'SHOW_PRESET', value: true })}
                >✓ 마법사 완료</button>
            </div>
        </div>
    )
}

export default ResultView