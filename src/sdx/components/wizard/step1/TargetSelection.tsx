import { useMemo } from 'react'
import { DATABASES } from '../../../data/databases'
import type { WizardState } from '../../../pages/WizardPage'
import DatabaseList from './DatabaseList'
import * as React from "react";

interface TargetSelectionProps {
    state: WizardState
    dispatch: React.Dispatch<any>
    summary: { dbCount: number; tableCount: number; colCount: number }
    onNext: () => void
}

function TargetSelection({ state, dispatch, summary, onNext }: TargetSelectionProps) {
    const filteredDBs = useMemo(() => {
        if (!state.dbSearch) return DATABASES
        const q = state.dbSearch.toLowerCase()
        return DATABASES.filter(db =>
            db.name.toLowerCase().includes(q) ||
            db.ip.toLowerCase().includes(q) ||
            db.type.toLowerCase().includes(q)
        )
    }, [state.dbSearch])

    return (
        <div className="sdx-wiz-panel active">
            <div className="sdx-wiz-panel-title">
                <div className="icon" style={{ background: '#EBF5FB', color: '#2E86C1' }}>🎯</div>
                Step 1 — 대상 선정
            </div>
            <div className="sdx-wiz-tip">
                💡 민감정보가 있을 것으로 예상되는 DB와 테이블을 선택하세요.{' '}
                <strong>⚠️ 민감 의심</strong> 표시는 시스템이 컬럼명·데이터타입을 분석하여 민감정보 가능성이 높다고 판단한 대상입니다.
            </div>
            <div className="sdx-wiz-search">
                <input
                    type="text"
                    placeholder="DB명, IP, DBMS 유형으로 검색..."
                    value={state.dbSearch}
                    onChange={e => dispatch({ type: 'SET_DB_SEARCH', value: e.target.value })}
                />
            </div>

            <DatabaseList
                databases={filteredDBs}
                selectedDBs={state.selectedDBs}
                selectedTables={state.selectedTables}
                expandedDBs={state.expandedDBs}
                dispatch={dispatch}
            />

            <div className="sdx-wiz-summary">
                <div className="sdx-wiz-summary-item">선택 DB: <span>{summary.dbCount}</span>개</div>
                <div className="sdx-wiz-summary-item">선택 테이블: <span>{summary.tableCount}</span>개</div>
                <div className="sdx-wiz-summary-item">예상 컬럼: <span>{summary.colCount}</span>개</div>
                <div className="sdx-wiz-replica">
                    <label>복제DB 사용</label>
                    <label className="sdx-wiz-switch">
                        <input
                            type="checkbox"
                            checked={state.useReplica}
                            onChange={e => dispatch({ type: 'SET_REPLICA', value: e.target.checked })}
                        />
                        <span className="sdx-wiz-slider" />
                    </label>
                    <span style={{ fontSize: 11, color: '#38a169', fontWeight: 600 }}>운영DB 영향 제로</span>
                </div>
            </div>

            <div className="sdx-wiz-footer">
                <div />
                <button className="sdx-wiz-btn sdx-wiz-btn-primary" onClick={onNext}>다음 →</button>
            </div>
        </div>
    )
}

export default TargetSelection