import type { ExecMode } from '../../../pages/WizardPage'
import * as React from "react";

interface ModeCardsProps {
    execMode: ExecMode
    dispatch: React.Dispatch<any>
}

const MODES: { key: ExecMode; icon: string; name: string; desc: string }[] = [
    { key: 'now', icon: '⚡', name: '즉시 실행', desc: '지금 바로 검출 시작' },
    { key: 'scheduled', icon: '📅', name: '예약 실행', desc: '지정 시간에 1회 실행' },
    { key: 'recurring', icon: '🔄', name: '반복 실행', desc: '주기적 자동 실행' },
]

function ModeCards({ execMode, dispatch }: ModeCardsProps) {
    return (
        <div className="sdx-wiz-mode-cards">
            {MODES.map(m => (
                <div
                    key={m.key}
                    className={`sdx-wiz-mode-card${execMode === m.key ? ' selected' : ''}`}
                    onClick={() => dispatch({ type: 'SET_EXEC_MODE', mode: m.key })}
                >
                    <div className="mode-icon">{m.icon}</div>
                    <div className="mode-name">{m.name}</div>
                    <div className="mode-desc">{m.desc}</div>
                </div>
            ))}
        </div>
    )
}

export default ModeCards