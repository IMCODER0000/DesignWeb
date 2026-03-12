import { useState } from 'react'
import * as React from "react";

interface PresetDialogProps {
    dispatch: React.Dispatch<any>
    onClose: () => void
}

function PresetDialog({ dispatch, onClose }: PresetDialogProps) {
    const [name, setName] = useState('')

    const handleSave = () => {
        if (!name.trim()) {
            dispatch({ type: 'SHOW_TOAST', msg: '⚠️ 프리셋 이름을 입력해주세요' })
            return
        }
        onClose()
        dispatch({ type: 'SHOW_TOAST', msg: `💾 프리셋 "${name}" 이(가) 저장되었습니다!` })
    }

    const handleSkip = () => {
        onClose()
        dispatch({ type: 'SHOW_TOAST', msg: '✅ 마법사가 완료되었습니다!' })
    }

    return (
        <div className="sdx-wiz-overlay active" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="sdx-wiz-dialog">
                <h3>💾 설정을 프리셋으로 저장</h3>
                <p style={{ fontSize: 13, color: '#718096', marginBottom: 16 }}>
                    이 설정을 저장하면 다음에 원클릭으로 동일한 검출을 실행할 수 있습니다.
                </p>
                <input
                    type="text"
                    placeholder="프리셋 이름 (예: 인사DB 월간 정기점검)"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    style={{
                        width: '100%', padding: '10px 14px', border: '1px solid #cbd5e0',
                        borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: 'border-box',
                    }}
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="sdx-wiz-btn sdx-wiz-btn-secondary" onClick={handleSkip}>저장 안 함</button>
                    <button className="sdx-wiz-btn sdx-wiz-btn-primary" onClick={handleSave}>💾 저장</button>
                </div>
            </div>
        </div>
    )
}

export default PresetDialog