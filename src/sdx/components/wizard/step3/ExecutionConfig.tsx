import type { WizardState } from '../../../pages/WizardPage'
import ModeCards from './ModeCards'
import ScheduleForm from './ScheduleForm'
import OptionSliders from './OptionSliders'
import * as React from "react";

interface ExecutionConfigProps {
    state: WizardState
    dispatch: React.Dispatch<any>
    onPrev: () => void
    onExecute: () => void
}

function ExecutionConfig({ state, dispatch, onPrev, onExecute }: ExecutionConfigProps) {
    return (
        <div className="sdx-wiz-panel active">
            <div className="sdx-wiz-panel-title">
                <div className="icon" style={{ background: '#C6F6D5', color: '#276749' }}>⚡</div>
                Step 3 — 실행 설정
            </div>
            <div className="sdx-wiz-tip">
                💡 검출 실행 방식을 선택하세요.
                처음이라면 <strong>'즉시 실행'</strong>을 추천합니다. 운영DB 부하가 걱정되시면 샘플링 비율을 낮추세요.
            </div>

            <ModeCards execMode={state.execMode} dispatch={dispatch} />

            {state.execMode === 'scheduled' && (
                <div className="sdx-wiz-schedule visible">
                    <h4>📅 예약 설정</h4>
                    <div className="sdx-wiz-input-row">
                        <label>실행 일시</label>
                        <input
                            type="date"
                            value={state.scheduledDate}
                            onChange={e => dispatch({ type: 'SET_SCHEDULED_DATE', value: e.target.value })}
                        />
                        <input
                            type="time"
                            value={state.scheduledTime}
                            onChange={e => dispatch({ type: 'SET_SCHEDULED_TIME', value: e.target.value })}
                        />
                    </div>
                </div>
            )}

            {state.execMode === 'recurring' && (
                <ScheduleForm state={state} dispatch={dispatch} />
            )}

            <OptionSliders state={state} dispatch={dispatch} />

            <div className="sdx-wiz-notify">
                <h4>🔔 알림 설정</h4>
                <div className="sdx-wiz-notify-row">
                    <input
                        type="checkbox"
                        checked={state.notifications.complete}
                        onChange={e => dispatch({ type: 'SET_NOTIFICATION', key: 'complete', value: e.target.checked })}
                    />
                    <span>완료 시 이메일 알림</span>
                </div>
                <div className="sdx-wiz-notify-row">
                    <input
                        type="checkbox"
                        checked={state.notifications.critical}
                        onChange={e => dispatch({ type: 'SET_NOTIFICATION', key: 'critical', value: e.target.checked })}
                    />
                    <span>고위험(Critical) 항목 발견 시 즉시 알림</span>
                </div>
                <div className="sdx-wiz-notify-row">
                    <input
                        type="checkbox"
                        checked={state.notifications.popup}
                        onChange={e => dispatch({ type: 'SET_NOTIFICATION', key: 'popup', value: e.target.checked })}
                    />
                    <span>대시보드 팝업 알림</span>
                </div>
            </div>

            <div className="sdx-wiz-footer">
                <button className="sdx-wiz-btn sdx-wiz-btn-secondary" onClick={onPrev}>← 이전</button>
                <button className="sdx-wiz-btn sdx-wiz-btn-success" onClick={onExecute}>▶ 실행 시작</button>
            </div>
        </div>
    )
}

export default ExecutionConfig