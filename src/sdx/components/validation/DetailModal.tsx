import { useState } from 'react'
import type {
  ValidationItem,
  ValidationStatus,
  LegalCategory,
} from '../../data/validationData'

interface Props {
  item: ValidationItem
  onClose: () => void
  onAction: (
    id: number,
    action: ValidationStatus,
    note: string,
    modGrade?: LegalCategory | '',
  ) => void
}

function scoreBadgeClass(score: number): string {
  if (score >= 90) return 'sdx-val-b-crit'
  if (score >= 70) return 'sdx-val-b-high'
  if (score >= 50) return 'sdx-val-b-med'
  return 'sdx-val-b-low'
}

function catBadgeClass(cat: string): string {
  if (cat === '고유식별정보') return 'sdx-val-b-crit'
  if (cat === '민감정보') return 'sdx-val-b-high'
  return 'sdx-val-b-med'
}

export default function DetailModal({ item, onClose, onAction }: Props) {
  const [modGrade, setModGrade] = useState<LegalCategory | ''>('')
  const [note, setNote] = useState('')
  const b = item.breakdown

  const handleAction = (action: ValidationStatus) => {
    onAction(item.id, action, note, modGrade)
  }

  return (
    <div
      className="sdx-val-modal-overlay show"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="sdx-val-modal">
        {/* 헤더 */}
        <div className="sdx-val-modal-header">
          <h2>{item.db}.{item.table}.{item.col}</h2>
          <button className="sdx-val-modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        {/* 바디 */}
        <div className="sdx-val-modal-body">
          {/* 정보 그리드 */}
          <div className="sdx-val-info-grid">
            <div className="sdx-val-info-box">
              <div className="ib-label">DB / 테이블 / 컬럼</div>
              <div className="ib-value">
                {item.db}.{item.schema}.{item.table}.{item.col}
              </div>
            </div>
            <div className="sdx-val-info-box">
              <div className="ib-label">PII 유형</div>
              <div className="ib-value">
                {item.pii} ({item.code})
              </div>
            </div>
            <div className="sdx-val-info-box">
              <div className="ib-label">법적 등급</div>
              <div className="ib-value">
                <span
                  className={`sdx-val-badge ${catBadgeClass(item.cat)}`}
                  style={{ fontSize: 13, padding: '4px 12px' }}
                >
                  {item.cat}
                </span>
              </div>
            </div>
            <div className="sdx-val-info-box">
              <div className="ib-label">검출 건수</div>
              <div className="ib-value">
                {item.count.toLocaleString()}건
              </div>
            </div>
          </div>

          {/* 점수 산정 내역 */}
          <div className="sdx-val-score-detail">
            <h4>위험도 점수 산정 내역</h4>
            <div className="sdx-val-score-row">
              <span className="sr-label">등급 가중치 (40%)</span>
              <span className="sr-calc">{b.grade} × 0.4</span>
              <span className="sr-val">{(b.grade * 0.4).toFixed(0)}</span>
            </div>
            <div className="sdx-val-score-row">
              <span className="sr-label">건수 가중치 (30%)</span>
              <span className="sr-calc">{b.volume} × 0.3</span>
              <span className="sr-val">{(b.volume * 0.3).toFixed(0)}</span>
            </div>
            <div className="sdx-val-score-row">
              <span className="sr-label">노출 가중치 (20%)</span>
              <span className="sr-calc">{b.exposure} × 0.2</span>
              <span className="sr-val">{(b.exposure * 0.2).toFixed(0)}</span>
            </div>
            <div className="sdx-val-score-row">
              <span className="sr-label">보호 가중치 (10%)</span>
              <span className="sr-calc">{b.protection} × 0.1</span>
              <span className="sr-val">{(b.protection * 0.1).toFixed(0)}</span>
            </div>
            <div className="sdx-val-score-total">
              <span>총점</span>
              <span>
                <span
                  className={`sdx-val-badge ${scoreBadgeClass(item.score)}`}
                  style={{ fontSize: 14, padding: '4px 14px' }}
                >
                  {item.score}점 — {item.risk}
                </span>
              </span>
            </div>
          </div>

          {/* 권고 조치 */}
          <div style={{ marginBottom: 12 }}>
            <strong style={{ fontSize: 12, color: '#718096' }}>권고 조치:</strong>{' '}
            <span style={{ fontSize: 13, fontWeight: 700, color: '#c53030' }}>
              {item.action}
            </span>{' '}
            <span style={{ color: '#718096', fontSize: 12 }}>
              (시한: {item.deadline})
            </span>
          </div>

          {/* 샘플 데이터 */}
          <div style={{ marginBottom: 16 }}>
            <strong style={{ fontSize: 12, color: '#718096' }}>
              샘플 데이터 (마스킹):
            </strong>
          </div>
          <div className="sdx-val-sample-box">
            {item.sample.map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </div>

          {/* 등급 변경 */}
          <div className="sdx-val-action-group">
            <label>등급 변경 (수정 시에만)</label>
            <select
              value={modGrade}
              onChange={e => setModGrade(e.target.value as LegalCategory | '')}
            >
              <option value="">변경 안 함</option>
              <option>고유식별정보</option>
              <option>민감정보</option>
              <option>일반개인정보</option>
            </select>
          </div>

          {/* 사유 / 메모 */}
          <div className="sdx-val-action-group">
            <label>사유 / 메모</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="승인 시 선택사항, 수정/오탐/반려 시 필수 입력"
            />
          </div>
        </div>

        {/* 푸터 — 5개 액션 버튼 */}
        <div className="sdx-val-modal-footer">
          <button
            className="sdx-val-btn sdx-val-btn-success"
            onClick={() => handleAction('승인')}
          >
            ✅ 승인
          </button>
          <button
            className="sdx-val-btn sdx-val-btn-primary"
            onClick={() => handleAction('등급수정')}
          >
            ✏️ 등급수정
          </button>
          <button
            className="sdx-val-btn sdx-val-btn-warning"
            onClick={() => handleAction('오탐')}
          >
            🚫 오탐처리
          </button>
          <button
            className="sdx-val-btn sdx-val-btn-danger"
            onClick={() => handleAction('반려')}
          >
            ↩️ 반려
          </button>
          <button
            className="sdx-val-btn sdx-val-btn-ghost"
            onClick={() => handleAction('보류')}
          >
            ⏸️ 보류
          </button>
        </div>
      </div>
    </div>
  )
}