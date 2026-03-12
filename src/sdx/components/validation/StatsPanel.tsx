import { useMemo } from 'react'
import Chart from 'react-apexcharts'
import { CHART_DATA } from '../../data/validationData'
import type { ValidationItem } from '../../data/validationData'

interface Props {
  items: ValidationItem[]
}

export default function StatsPanel({ items }: Props) {
  /* 확인 상태 현황 — 동적 계산 */
  const statusChart = useMemo(() => {
    const counts: Record<string, number> = {}
    items.forEach(d => {
      counts[d.status] = (counts[d.status] ?? 0) + 1
    })
    return {
      labels: Object.keys(counts),
      series: Object.values(counts),
    }
  }, [items])

  return (
    <div className="sdx-val-panel">
      <div className="sdx-val-chart-row">
        {/* 등급별 분류 현황 */}
        <div className="sdx-val-chart-box">
          <h3>등급별 분류 현황</h3>
          <div className="sdx-val-chart-wrap">
            <Chart
              type="donut"
              height={240}
              series={CHART_DATA.grade.series}
              options={{
                labels: CHART_DATA.grade.labels,
                colors: CHART_DATA.grade.colors,
                legend: { position: 'bottom', fontSize: '12px' },
                plotOptions: { pie: { donut: { size: '55%' } } },
              }}
            />
          </div>
        </div>

        {/* 위험도 분포 */}
        <div className="sdx-val-chart-box">
          <h3>위험도 분포</h3>
          <div className="sdx-val-chart-wrap">
            <Chart
              type="bar"
              height={240}
              series={[{ name: '건수', data: CHART_DATA.risk.data }]}
              options={{
                chart: { type: 'bar' },
                xaxis: {
                  categories: CHART_DATA.risk.categories,
                  labels: {
                    formatter: (v: string) => {
                      const n = Number(v)
                      return n >= 1000 ? n / 1000 + 'K' : v
                    },
                  },
                },
                plotOptions: {
                  bar: {
                    horizontal: true,
                    borderRadius: 4,
                    barHeight: '60%',
                    distributed: true,
                  },
                },
                fill: { colors: CHART_DATA.risk.colors },
                legend: { show: false },
                dataLabels: { enabled: false },
                yaxis: { labels: { style: { fontSize: '12px' } } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="sdx-val-chart-row" style={{ marginTop: 16 }}>
        {/* 확인 상태 현황 */}
        <div className="sdx-val-chart-box">
          <h3>확인 상태 현황</h3>
          <div className="sdx-val-chart-wrap">
            <Chart
              type="donut"
              height={240}
              series={statusChart.series}
              options={{
                labels: statusChart.labels,
                colors: ['#805ad5', '#38a169', '#3182ce', '#e53e3e', '#dd6b20', '#a0aec0'],
                legend: { position: 'bottom', fontSize: '12px' },
                plotOptions: { pie: { donut: { size: '55%' } } },
              }}
            />
          </div>
        </div>

        {/* 오탐률 추이 */}
        <div className="sdx-val-chart-box">
          <h3>오탐률 추이</h3>
          <div className="sdx-val-chart-wrap">
            <Chart
              type="line"
              height={240}
              series={[
                { name: '오탐률 (%)', data: CHART_DATA.fpTrend.actual },
                { name: '목표 (5%)', data: CHART_DATA.fpTrend.target },
              ]}
              options={{
                chart: { toolbar: { show: false } },
                xaxis: { categories: CHART_DATA.fpTrend.categories },
                colors: ['#e53e3e', '#a0aec0'],
                stroke: { width: [3, 2], dashArray: [0, 5] },
                fill: {
                  type: ['gradient', 'none'],
                  gradient: {
                    shade: 'light',
                    type: 'vertical',
                    opacityFrom: 0.3,
                    opacityTo: 0.05,
                  },
                },
                markers: { size: [4, 0] },
                yaxis: {
                  min: 0,
                  max: 10,
                  labels: { formatter: (v: number) => v + '%' },
                },
                legend: { position: 'bottom', fontSize: '12px' },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}