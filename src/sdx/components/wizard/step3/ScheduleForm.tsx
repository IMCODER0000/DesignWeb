import type { WizardState } from '../../../pages/WizardPage'
import * as React from "react";

interface ScheduleFormProps {
    state: WizardState
    dispatch: React.Dispatch<any>
}

const DAYS = ['월', '화', '수', '목', '금', '토', '일']

function ScheduleForm({ state, dispatch }: ScheduleFormProps) {
    return (
        <div className="sdx-wiz-schedule visible">
            <h4>🔄 반복 설정</h4>
            <div className="sdx-wiz-input-row">
                <label>실행 주기</label>
                <select
                    value={state.recurringFreq}
                    onChange={e => dispatch({ type: 'SET_RECURRING_FREQ', value: e.target.value })}
                >
                    <option value="daily">매일</option>
                    <option value="weekly">매주</option>
                    <option value="monthly">매월</option>
                </select>
            </div>

            {state.recurringFreq === 'weekly' && (
                <div className="sdx-wiz-input-row">
                    <label>요일 선택</label>
                    <div className="sdx-wiz-day-selector">
                        {DAYS.map(d => (
                            <div
                                key={d}
                                className={`sdx-wiz-day-btn${state.recurringDays.has(d) ? ' active' : ''}`}
                                onClick={() => dispatch({ type: 'TOGGLE_RECURRING_DAY', day: d })}
                            >{d}</div>
                        ))}
                    </div>
                </div>
            )}

            <div className="sdx-wiz-input-row">
                <label>실행 시간</label>
                <input
                    type="time"
                    value={state.recurringTime}
                    onChange={e => dispatch({ type: 'SET_RECURRING_TIME', value: e.target.value })}
                />
            </div>
            <div className="sdx-wiz-input-row">
                <label>증분 스캔</label>
                <label className="sdx-wiz-switch">
                    <input
                        type="checkbox"
                        checked={state.incrementalScan}
                        onChange={e => dispatch({ type: 'SET_INCREMENTAL', value: e.target.checked })}
                    />
                    <span className="sdx-wiz-slider" />
                </label>
                <span style={{ fontSize: 12, color: '#718096', marginLeft: 8 }}>변경분만 스캔 (효율적)</span>
            </div>
            <div className="sdx-wiz-input-row">
                <label>종료 조건</label>
                <select
                    value={state.endCondition}
                    onChange={e => dispatch({ type: 'SET_END_CONDITION', value: e.target.value })}
                >
                    <option>무기한 반복</option>
                    <option>날짜 지정</option>
                    <option>실행 횟수 제한</option>
                </select>
            </div>
        </div>
    )
}

export default ScheduleForm