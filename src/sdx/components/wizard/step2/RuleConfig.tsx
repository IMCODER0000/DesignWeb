import { PATTERNS } from '../../../data/patterns'
import type { WizardState } from '../../../pages/WizardPage'
import PatternSelector from './PatternSelector'
import ExcludeFilter from './ExcludeFilter'
import * as React from "react";

interface RuleConfigProps {
    state: WizardState
    dispatch: React.Dispatch<any>
    onNext: () => void
    onPrev: () => void
}

function RuleConfig({ state, dispatch, onNext, onPrev }: RuleConfigProps) {
    const excludeCount =
        (state.excludeChips.dataType?.size ?? 0) +
        (state.excludeChips.sysCol?.size ?? 0)

    return (
        <div className="sdx-wiz-panel active">
            <div className="sdx-wiz-panel-title">
                <div className="icon" style={{ background: '#FEFCBF', color: '#975a16' }}>📋</div>
                Step 2 — 규칙 설정
            </div>
            <div className="sdx-wiz-tip">
                💡 검출할 민감정보 유형을 선택하세요.
                잘 모르겠다면 <strong>"추천 패턴 선택"</strong>을 클릭하면 가장 일반적인 패턴이 자동 선택됩니다.
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button
                    className="sdx-wiz-btn sdx-wiz-btn-primary"
                    style={{ fontSize: 12, padding: '6px 16px' }}
                    onClick={() => {
                        dispatch({ type: 'SELECT_RECOMMENDED' })
                        dispatch({ type: 'SHOW_TOAST', msg: '⭐ 추천 패턴 5개가 선택되었습니다' })
                    }}
                >⭐ 추천 패턴 선택</button>
                <button
                    className="sdx-wiz-btn sdx-wiz-btn-secondary"
                    style={{ fontSize: 12, padding: '6px 16px' }}
                    onClick={() => dispatch({ type: 'SELECT_ALL_PATTERNS' })}
                >전체 선택</button>
                <button
                    className="sdx-wiz-btn sdx-wiz-btn-secondary"
                    style={{ fontSize: 12, padding: '6px 16px' }}
                    onClick={() => dispatch({ type: 'CLEAR_PATTERNS' })}
                >선택 해제</button>
            </div>

            <PatternSelector
                groups={PATTERNS}
                selectedPatterns={state.selectedPatterns}
                dispatch={dispatch}
            />

            <ExcludeFilter
                excludeChips={state.excludeChips}
                dataLenMin={state.dataLenMin}
                dataLenMax={state.dataLenMax}
                dispatch={dispatch}
            />

            <div className="sdx-wiz-summary" style={{ marginTop: 16 }}>
                <div className="sdx-wiz-summary-item">선택 패턴: <span>{state.selectedPatterns.size}</span>개</div>
                <div className="sdx-wiz-summary-item">제외 필터: <span>{excludeCount}</span>개</div>
            </div>

            <div className="sdx-wiz-footer">
                <button className="sdx-wiz-btn sdx-wiz-btn-secondary" onClick={onPrev}>← 이전</button>
                <button className="sdx-wiz-btn sdx-wiz-btn-primary" onClick={onNext}>다음 →</button>
            </div>
        </div>
    )
}

export default RuleConfig