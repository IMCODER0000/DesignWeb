interface ConfirmInfo {
    dbNames: string
    useReplica: boolean
    tables: number
    cols: number
    patterns: number
    mode: string
    sampling: number
}

interface ConfirmDialogProps {
    info: ConfirmInfo
    onConfirm: () => void
    onCancel: () => void
}

function ConfirmDialog({ info, onConfirm, onCancel }: ConfirmDialogProps) {
    return (
        <div className="sdx-wiz-overlay active" onClick={e => { if (e.target === e.currentTarget) onCancel() }}>
            <div className="sdx-wiz-dialog">
                <h3>📋 실행 전 최종 확인</h3>
                <div className="sdx-wiz-confirm-row"><span className="label">대상 DB</span><span className="value">{info.dbNames}</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">복제DB</span><span className="value">{info.useReplica ? '✅ 사용' : '❌ 미사용'}</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">대상 테이블</span><span className="value">{info.tables}개</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">대상 컬럼</span><span className="value">{info.cols}개</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">적용 패턴</span><span className="value">{info.patterns}개</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">실행 모드</span><span className="value">{info.mode}</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">샘플링</span><span className="value">{info.sampling}%</span></div>
                <div className="sdx-wiz-confirm-row"><span className="label">예상 소요</span><span className="value">약 5~8분</span></div>
                <div className="sdx-wiz-confirm-warn">
                    {info.useReplica
                        ? '✅ 복제DB를 사용하므로 운영DB에 영향이 없습니다.'
                        : '⚠️ 운영DB에 직접 접근합니다. 부하에 주의하세요.'}
                </div>
                <div className="sdx-wiz-confirm-actions">
                    <button className="sdx-wiz-btn sdx-wiz-btn-secondary" onClick={onCancel}>취소</button>
                    <button className="sdx-wiz-btn sdx-wiz-btn-success" onClick={onConfirm}>✅ 실행 시작</button>
                </div>
            </div>
        </div>
    )
}

export default ConfirmDialog