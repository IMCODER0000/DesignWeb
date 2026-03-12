// frontend/sdx/src/data/validationData.ts

export interface ScoreBreakdown {
  grade: number
  volume: number
  exposure: number
  protection: number
}

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low'

export type ValidationStatus =
  | '검토대기'
  | '승인'
  | '등급수정'
  | '오탐'
  | '반려'
  | '보류'
  | '확정'

export type LegalCategory = '고유식별정보' | '민감정보' | '일반개인정보'

export interface ValidationItem {
  id: number
  db: string
  schema: string
  table: string
  col: string
  pii: string
  code: string
  cat: LegalCategory
  count: number
  risk: RiskLevel
  score: number
  breakdown: ScoreBreakdown
  status: ValidationStatus
  sample: string[]
  action: string
  deadline: string
}

export interface AuditLog {
  time: string
  who: string
  action: string
  target: string
  note: string
}

export const VALIDATION_DATA: ValidationItem[] = [
  { id: 1, db: 'HR_DB', schema: 'public', table: 'employees', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 12450, risk: 'Critical', score: 92, breakdown: { grade: 100, volume: 100, exposure: 60, protection: 100 }, status: '검토대기', sample: ['850101-1●●●●●●', '920315-2●●●●●●', '780723-1●●●●●●', '001205-4●●●●●●', '881130-1●●●●●●'], action: '즉시 비식별화', deadline: '즉시' },
  { id: 2, db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 34200, risk: 'Critical', score: 95, breakdown: { grade: 100, volume: 100, exposure: 100, protection: 100 }, status: '검토대기', sample: ['910503-1●●●●●●', '880712-2●●●●●●', '950120-1●●●●●●'], action: '즉시 비식별화', deadline: '즉시' },
  { id: 3, db: 'HR_DB', schema: 'public', table: 'dependents', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 3400, risk: 'Critical', score: 88, breakdown: { grade: 100, volume: 70, exposure: 60, protection: 100 }, status: '검토대기', sample: ['120305-3●●●●●●', '150830-4●●●●●●'], action: '즉시 비식별화', deadline: '즉시' },
  { id: 4, db: 'BILLING_DB', schema: 'fin', table: 'invoices', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 18900, risk: 'High', score: 76, breakdown: { grade: 50, volume: 100, exposure: 60, protection: 100 }, status: '검토대기', sample: ['4532-●●●●-●●●●-7891', '5412-●●●●-●●●●-3456'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 5, db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 15600, risk: 'High', score: 73, breakdown: { grade: 50, volume: 100, exposure: 60, protection: 100 }, status: '검토대기', sample: ['9410-●●●●-●●●●-2345'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 6, db: 'HR_DB', schema: 'public', table: 'employees', col: 'dl_no', pii: '운전면허번호', code: 'DL', cat: '고유식별정보', count: 4800, risk: 'High', score: 78, breakdown: { grade: 100, volume: 70, exposure: 60, protection: 50 }, status: '검토대기', sample: ['12-34-●●●●●●-56'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 7, db: 'BILLING_DB', schema: 'fin', table: 'payments', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 9800, risk: 'High', score: 71, breakdown: { grade: 50, volume: 70, exposure: 60, protection: 100 }, status: '검토대기', sample: ['5234-●●●●-●●●●-8901'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 8, db: 'HR_DB', schema: 'public', table: 'payroll', col: 'bank_account', pii: '계좌번호', code: 'BANK', cat: '일반개인정보', count: 8900, risk: 'High', score: 70, breakdown: { grade: 50, volume: 70, exposure: 60, protection: 100 }, status: '검토대기', sample: ['110-●●●-●●●●●●'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 9, db: 'HR_DB', schema: 'public', table: 'employees', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 12300, risk: 'Medium', score: 54, breakdown: { grade: 50, volume: 100, exposure: 20, protection: 0 }, status: '검토대기', sample: ['010-●●●●-●●●●'], action: '30일 내 검토', deadline: '30일' },
  { id: 10, db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 34100, risk: 'Medium', score: 58, breakdown: { grade: 50, volume: 100, exposure: 60, protection: 0 }, status: '검토대기', sample: ['010-●●●●-●●●●'], action: '30일 내 검토', deadline: '30일' },
  { id: 11, db: 'HR_DB', schema: 'public', table: 'health_check', col: 'health_ins_no', pii: '건강보험번호', code: 'HEALTH', cat: '민감정보', count: 5600, risk: 'High', score: 82, breakdown: { grade: 80, volume: 70, exposure: 60, protection: 100 }, status: '검토대기', sample: ['1234●●●●●●'], action: '7일 내 비식별화', deadline: '7일' },
  { id: 12, db: 'CRM_DB', schema: 'sales', table: 'vip_members', col: 'passport_no', pii: '여권번호', code: 'PASSPORT', cat: '고유식별정보', count: 1200, risk: 'High', score: 74, breakdown: { grade: 100, volume: 40, exposure: 60, protection: 50 }, status: '검토대기', sample: ['M●●●●●●●●'], action: '7일 내 비식별화', deadline: '7일' },
]

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { time: '2026-02-10 09:45', who: 'admin@company.co.kr', action: '승인', target: 'LOG_DB.access_log.ip_addr', note: '정기 자동승인 규칙 적용' },
  { time: '2026-02-10 09:42', who: 'admin@company.co.kr', action: '승인', target: 'LOG_DB.access_log.email', note: '' },
  { time: '2026-02-10 09:38', who: 'admin@company.co.kr', action: '등급수정', target: 'CRM_DB.customers.name', note: '성명 단독은 일반개인정보 → Low로 하향' },
  { time: '2026-02-10 09:35', who: 'admin@company.co.kr', action: '오탐', target: 'PARTNER_DB.products.serial_no', note: '상품 시리얼번호가 주민번호 패턴과 유사하나 PII 아님' },
  { time: '2026-02-10 09:30', who: 'admin@company.co.kr', action: '승인', target: 'HR_DB.employees.email', note: '' },
  { time: '2026-02-10 09:28', who: 'admin@company.co.kr', action: '승인', target: 'HR_DB.employees.address', note: '' },
  { time: '2026-02-10 09:25', who: 'admin@company.co.kr', action: '반려', target: 'CRM_DB.temp_import.col_7', note: '임시 테이블 데이터 — 삭제 예정으로 반려' },
]

/** 차트용 정적 데이터 */
export const CHART_DATA = {
  grade: {
    labels: ['고유식별정보', '민감정보', '일반개인정보'],
    series: [55850, 5600, 95600],
    colors: ['#e53e3e', '#ed8936', '#3182ce'],
  },
  risk: {
    categories: ['Critical', 'High', 'Medium', 'Low', 'Info'],
    data: [50050, 69200, 46400, 8000, 0],
    colors: ['#e53e3e', '#ed8936', '#ecc94b', '#48bb78', '#a0aec0'],
  },
  fpTrend: {
    categories: ['9월', '10월', '11월', '12월', '1월', '2월'],
    actual: [8.2, 7.1, 6.3, 5.5, 4.8, 4.2],
    target: [5, 5, 5, 5, 5, 5],
  },
}

export const RISK_META: Record<RiskLevel, { cls: string; label: string }> = {
  Critical: { cls: 'crit', label: 'Critical — 즉시 조치' },
  High: { cls: 'high', label: 'High — 7일 내 조치' },
  Medium: { cls: 'med', label: 'Medium — 30일 내 검토' },
  Low: { cls: 'low', label: 'Low — 분기 내 검토' },
}

export const AUTO_RULES = [
  { name: '이전 승인 항목 자동승인', condition: '이전 스캔에서 "승인"된 동일 DB.테이블.컬럼', scope: '전체 DB', active: true, recent: '142건 (2026-02-10)' },
  { name: 'Info 등급 자동승인', condition: '위험도 "Info" 이하', scope: '전체 DB', active: true, recent: '23건 (2026-02-10)' },
  { name: 'LOG_DB IP주소 자동승인', condition: 'LOG_DB + PII유형=IP주소', scope: 'LOG_DB', active: true, recent: '2건 (2026-02-10)' },
]