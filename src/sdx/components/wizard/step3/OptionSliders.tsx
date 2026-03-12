import type { WizardState } from '../../../pages/WizardPage'
import * as React from "react";

interface OptionSlidersProps {
    state: WizardState
    dispatch: React.Dispatch<any>
}

function OptionSliders({ state, dispatch }: OptionSlidersProps) {
    return (
        <div className="sdx-wiz-option">
            <h4>⚙️ 실행 옵션</h4>
            <div className="sdx-wiz-slider-row">
                <label>샘플링 비율</label>
                <input
                    type="range" min={10} max={100} step={10}
                    value={state.sampling}
                    onChange={e => dispatch({ type: 'SET_SAMPLING', value: Number(e.target.value) })}
                />
                <span className="val">{state.sampling}%</span>
            </div>
            <div style={{ fontSize: 11, color: '#718096', margin: '-4px 0 12px 106px' }}>
                💡 100%=전수검사. 낮을수록 빠르지만 누락 가능
            </div>
            <div className="sdx-wiz-slider-row">
                <label>타임아웃</label>
                <input
                    type="range" min={5} max={120} step={5}
                    value={state.timeout}
                    onChange={e => dispatch({ type: 'SET_TIMEOUT', value: Number(e.target.value) })}
                />
                <span className="val">{state.timeout}분</span>
            </div>
            <div className="sdx-wiz-slider-row">
                <label>동시 접속 수</label>
                <input
                    type="range" min={1} max={10} step={1}
                    value={state.concurrency}
                    onChange={e => dispatch({ type: 'SET_CONCURRENCY', value: Number(e.target.value) })}
                />
                <span className="val">{state.concurrency}개</span>
            </div>
        </div>
    )
}

export default OptionSliders