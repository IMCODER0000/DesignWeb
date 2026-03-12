interface ResultCardsProps {
    stats: {
        total: number
        critical: number
        sensitive: number
        general: number
        pending: number
    }
}

function ResultCards({ stats }: ResultCardsProps) {
    return (
        <div className="sdx-wiz-result-cards">
            <div className="sdx-wiz-result-card total">
                <div className="card-value">{stats.total.toLocaleString()}</div>
                <div className="card-label">총 검출건수</div>
            </div>
            <div className="sdx-wiz-result-card critical">
                <div className="card-value">{stats.critical.toLocaleString()}</div>
                <div className="card-label">고유식별정보</div>
            </div>
            <div className="sdx-wiz-result-card sensitive">
                <div className="card-value">{stats.sensitive.toLocaleString()}</div>
                <div className="card-label">민감정보</div>
            </div>
            <div className="sdx-wiz-result-card general">
                <div className="card-value">{stats.general.toLocaleString()}</div>
                <div className="card-label">일반개인정보</div>
            </div>
            <div className="sdx-wiz-result-card pending">
                <div className="card-value">{stats.pending}</div>
                <div className="card-label">미확인</div>
            </div>
        </div>
    )
}

export default ResultCards