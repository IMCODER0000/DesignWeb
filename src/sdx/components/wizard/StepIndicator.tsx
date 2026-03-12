interface StepIndicatorProps {
    step: number
    maxReached: number
    onGoStep: (n: number) => void
}

const STEPS = [
    { num: 1, label: '대상 선정' },
    { num: 2, label: '규칙 설정' },
    { num: 3, label: '실행 설정' },
    { num: 4, label: '결과 확인' },
]

function StepIndicator({ step, maxReached, onGoStep }: StepIndicatorProps) {
    return (
        <div className="sdx-wiz-progress">
            <div className="sdx-wiz-steps">
                {STEPS.map((s, idx) => {
                    const isCompleted = s.num < step
                    const isActive = s.num === step
                    const itemClass = isCompleted ? 'completed' : isActive ? 'active' : ''
                    const circleClass = isCompleted ? 'completed' : isActive ? 'active' : ''

                    return (
                        <div key={s.num} style={{ display: 'contents' }}>
                            <div
                                className={`sdx-wiz-step-item ${itemClass}`}
                                onClick={() => onGoStep(s.num)}
                                style={{ cursor: s.num <= maxReached ? 'pointer' : 'default' }}
                            >
                                <div className={`sdx-wiz-step-circle ${circleClass}`}>
                                    {isCompleted ? '✓' : s.num}
                                </div>
                                <span className="sdx-wiz-step-label">{s.label}</span>
                            </div>
                            {idx < STEPS.length - 1 && (
                                <div className={`sdx-wiz-step-line ${s.num < step ? 'completed' : s.num === step ? 'active' : ''}`} />
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default StepIndicator