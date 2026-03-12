import { useMemo } from 'react'
import type { PiiRecord } from '../../data/dashboardData'

interface SummaryCardsProps {
    data: PiiRecord[]
}

function SummaryCards({ data }: SummaryCardsProps) {
    const stats = useMemo(() => {
        const dbs = new Set(data.map(d => d.db))
        const tables = new Set(data.map(d => `${d.db}.${d.table}`))
        const totalPii = data.reduce((sum, d) => sum + d.count, 0)
        const riskDbs = new Set(
            data.filter(d => d.cat === '고유식별정보').map(d => d.db)
        )
        const unconfirmed = data.filter(d => d.status === '미확인').length

        return {
            dbCount: dbs.size,
            piiTableCount: tables.size,
            totalTables: 214,
            totalPii,
            riskDbCount: riskDbs.size,
            unconfirmed,
        }
    }, [data])

    const piiPercent = stats.totalTables > 0
        ? ((stats.piiTableCount / stats.totalTables) * 100).toFixed(1)
        : '0'

    return (
        <div className="sdx-cards">
            <div className="sdx-card blue">
                <div className="label">총 DB 수</div>
                <div className="value">{stats.dbCount}</div>
                <div className="delta neutral">등록 DB</div>
            </div>
            <div className="sdx-card green">
                <div className="label">PII 테이블</div>
                <div className="value">
                    {stats.piiTableCount}
                    <span style={{ fontSize: 16, color: '#718096' }}> / {stats.totalTables}</span>
                </div>
                <div className="delta neutral">{piiPercent}% 검출</div>
            </div>
            <div className="sdx-card red">
                <div className="label">PII 총 건수</div>
                <div className="value">{stats.totalPii.toLocaleString()}</div>
                <div className="delta up">▲ 2,341건 (vs 이전)</div>
            </div>
            <div className="sdx-card orange">
                <div className="label">위험 DB</div>
                <div className="value">{stats.riskDbCount}</div>
                <div className="delta up">고유식별정보 보유</div>
            </div>
            <div className="sdx-card purple">
                <div className="label">미확인 항목</div>
                <div className="value">{stats.unconfirmed}</div>
                <div className="delta up">검토 필요</div>
            </div>
        </div>
    )
}

export default SummaryCards