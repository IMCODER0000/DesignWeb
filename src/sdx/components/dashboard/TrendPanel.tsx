import { useState, useMemo } from 'react'
import Chart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'

type GroupMode = 'total' | 'category' | 'db'

function TrendPanel() {
    const [months, setMonths] = useState(6)
    const [group, setGroup] = useState<GroupMode>('total')

    /* X축 라벨 생성 */
    const labels = useMemo(() => {
        const result: string[] = []
        const now = new Date(2026, 1, 10) // 기준일 고정 (목업)
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now)
            d.setMonth(d.getMonth() - i)
            result.push(`${d.getFullYear()}.${d.getMonth() + 1}`)
        }
        return result
    }, [months])

    /* 시리즈 & 색상 생성 */
    const { series, colors } = useMemo(() => {
        if (group === 'total') {
            const base = 156782
            return {
                series: [{
                    name: '전체 PII 건수',
                    data: labels.map((_, i) =>
                        Math.round(base * (0.85 + i * 0.15 / (months - 1)) + (Math.random() - 0.3) * 3000)
                    ),
                }],
                colors: ['#2E86C1'],
            }
        }

        if (group === 'category') {
            return {
                series: [
                    { name: '고유식별정보', data: labels.map((_, i) => Math.round(56000 * (0.8 + i * 0.2 / (months - 1)) + (Math.random() - 0.3) * 2000)) },
                    { name: '민감정보', data: labels.map((_, i) => Math.round(5600 * (0.9 + i * 0.1 / (months - 1)) + (Math.random() - 0.3) * 500)) },
                    { name: '일반개인정보', data: labels.map((_, i) => Math.round(95000 * (0.85 + i * 0.15 / (months - 1)) + (Math.random() - 0.3) * 4000)) },
                ],
                colors: ['#E74C3C', '#F39C12', '#2E86C1'],
            }
        }

        /* group === 'db' */
        const dbColors = ['#E74C3C', '#2E86C1', '#F39C12', '#27AE60', '#8E44AD']
        const dbs = ['HR_DB', 'CRM_DB', 'BILLING_DB', 'LOG_DB', 'PARTNER_DB']
        const bases = [68000, 158000, 50000, 134000, 8000]
        return {
            series: dbs.map((db, idx) => ({
                name: db,
                data: labels.map((_, i) =>
                    Math.round(bases[idx] * (0.85 + i * 0.15 / (months - 1)) + (Math.random() - 0.3) * bases[idx] * 0.05)
                ),
            })),
            colors: dbColors,
        }
    }, [labels, group, months])

    /* ApexCharts 옵션 */
    const options: ApexOptions = {
        chart: {
            type: 'line',
            height: 350,
            toolbar: { show: false },
            zoom: { enabled: false },
        },
        stroke: { curve: 'smooth', width: 2 },
        colors,
        xaxis: {
            categories: labels,
            labels: { style: { fontSize: '12px' } },
        },
        yaxis: {
            labels: {
                style: { fontSize: '12px' },
                formatter: (v: number) => v >= 1000 ? `${Math.round(v / 1000)}K` : String(v),
            },
        },
        legend: { position: 'bottom', fontSize: '12px' },
        tooltip: { shared: true, intersect: false },
        grid: { strokeDashArray: 3 },
    }

    return (
        <>
            <div className="sdx-trend-controls">
                <label>기간:</label>
                <select value={months} onChange={e => setMonths(Number(e.target.value))}>
                    <option value={3}>최근 3개월</option>
                    <option value={6}>최근 6개월</option>
                    <option value={12}>최근 12개월</option>
                </select>
                <label>그룹:</label>
                <select value={group} onChange={e => setGroup(e.target.value as GroupMode)}>
                    <option value="total">전체</option>
                    <option value="category">등급별</option>
                    <option value="db">DB별</option>
                </select>
            </div>
            <div className="sdx-chart-wrap">
                <Chart
                    options={options}
                    series={series}
                    type="line"
                    height={350}
                />
            </div>
        </>
    )
}

export default TrendPanel