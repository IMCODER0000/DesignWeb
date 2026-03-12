import { AUTO_RULES } from '../../data/validationData'

interface Props {
  onToast: (msg: string) => void
}

export default function RulesPanel({ onToast }: Props) {
  return (
    <div className="sdx-val-panel">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
      }}>
        <div style={{ fontSize: 13, color: '#4a5568' }}>
          <strong>자동승인 규칙</strong> — 조건에 맞는 항목은 검토대기를 건너뛰고 자동 확정됩니다
        </div>
        <button
          className="sdx-val-btn sdx-val-btn-primary sdx-val-btn-sm"
          onClick={() => onToast('규칙 추가 다이얼로그 (목업)')}
        >
          + 규칙 추가
        </button>
      </div>

      <table className="sdx-val-rules-table">
        <thead>
          <tr>
            <th>규칙명</th>
            <th>조건</th>
            <th>적용 범위</th>
            <th>상태</th>
            <th>최근 적용</th>
            <th>관리</th>
          </tr>
        </thead>
        <tbody>
          {AUTO_RULES.map((r, i) => (
            <tr key={i}>
              <td><strong>{r.name}</strong></td>
              <td>{r.condition}</td>
              <td>{r.scope}</td>
              <td>
                <span className="sdx-val-badge sdx-val-b-approved">
                  {r.active ? '활성' : '비활성'}
                </span>
              </td>
              <td>{r.recent}</td>
              <td>
                <button className="sdx-val-btn sdx-val-btn-ghost sdx-val-btn-sm">
                  수정
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}