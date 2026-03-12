interface Props {
  summary: {
    critical: number
    high: number
    medium: number
    low: number
    pending: number
    fpRate: string
  }
}

export default function SummaryCards({ summary }: Props) {
  return (
    <div className="sdx-val-cards">
      <div className="sdx-val-card c-crit">
        <div className="val">{summary.critical}</div>
        <div className="lbl">Critical</div>
      </div>
      <div className="sdx-val-card c-high">
        <div className="val">{summary.high}</div>
        <div className="lbl">High</div>
      </div>
      <div className="sdx-val-card c-med">
        <div className="val">{summary.medium}</div>
        <div className="lbl">Medium</div>
      </div>
      <div className="sdx-val-card c-low">
        <div className="val">{summary.low}</div>
        <div className="lbl">Low</div>
      </div>
      <div className="sdx-val-card c-pending">
        <div className="val">{summary.pending}</div>
        <div className="lbl">검토대기</div>
      </div>
      <div className="sdx-val-card c-fp">
        <div className="val">{summary.fpRate}</div>
        <div className="lbl">오탐률</div>
      </div>
    </div>
  )
}