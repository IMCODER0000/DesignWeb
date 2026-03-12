/* ============================================
   SDX 대시보드 목업 데이터
   - SddDashboard.js DATA 배열에서 추출
   ============================================ */

export interface PiiRecord {
    db: string
    schema: string
    table: string
    col: string
    pii: string
    code: string
    cat: '고유식별정보' | '민감정보' | '일반개인정보'
    count: number
    risk: 'high' | 'med' | 'low'
    status: '확인완료' | '검토대기' | '미확인'
}

export const DASHBOARD_DATA: PiiRecord[] = [
    { db: 'HR_DB', schema: 'public', table: 'employees', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 12450, risk: 'high', status: '확인완료' },
    { db: 'HR_DB', schema: 'public', table: 'employees', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 12300, risk: 'med', status: '확인완료' },
    { db: 'HR_DB', schema: 'public', table: 'employees', col: 'email', pii: '이메일', code: 'EMAIL', cat: '일반개인정보', count: 12300, risk: 'med', status: '확인완료' },
    { db: 'HR_DB', schema: 'public', table: 'employees', col: 'address', pii: '주소', code: 'ADDR', cat: '일반개인정보', count: 11200, risk: 'low', status: '확인완료' },
    { db: 'HR_DB', schema: 'public', table: 'payroll', col: 'bank_account', pii: '계좌번호', code: 'BANK', cat: '일반개인정보', count: 8900, risk: 'high', status: '검토대기' },
    { db: 'HR_DB', schema: 'public', table: 'health_check', col: 'health_ins_no', pii: '건강보험번호', code: 'HEALTH', cat: '민감정보', count: 5600, risk: 'high', status: '미확인' },
    { db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 34200, risk: 'high', status: '검토대기' },
    { db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 34100, risk: 'med', status: '확인완료' },
    { db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'email', pii: '이메일', code: 'EMAIL', cat: '일반개인정보', count: 28700, risk: 'med', status: '확인완료' },
    { db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 15600, risk: 'high', status: '미확인' },
    { db: 'CRM_DB', schema: 'sales', table: 'orders', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 22400, risk: 'med', status: '확인완료' },
    { db: 'CRM_DB', schema: 'sales', table: 'orders', col: 'address', pii: '주소', code: 'ADDR', cat: '일반개인정보', count: 22100, risk: 'low', status: '확인완료' },
    { db: 'BILLING_DB', schema: 'fin', table: 'invoices', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 18900, risk: 'high', status: '검토대기' },
    { db: 'BILLING_DB', schema: 'fin', table: 'invoices', col: 'bank_account', pii: '계좌번호', code: 'BANK', cat: '일반개인정보', count: 15200, risk: 'high', status: '미확인' },
    { db: 'BILLING_DB', schema: 'fin', table: 'payments', col: 'card_no', pii: '신용카드번호', code: 'CARD', cat: '일반개인정보', count: 9800, risk: 'high', status: '미확인' },
    { db: 'BILLING_DB', schema: 'fin', table: 'payments', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 9500, risk: 'med', status: '확인완료' },
    { db: 'LOG_DB', schema: 'audit', table: 'access_log', col: 'ip_addr', pii: 'IP주소', code: 'IP', cat: '일반개인정보', count: 89000, risk: 'low', status: '확인완료' },
    { db: 'LOG_DB', schema: 'audit', table: 'access_log', col: 'email', pii: '이메일', code: 'EMAIL', cat: '일반개인정보', count: 45000, risk: 'med', status: '확인완료' },
    { db: 'PARTNER_DB', schema: 'ext', table: 'vendors', col: 'biz_no', pii: '사업자등록번호', code: 'BIZ_NO', cat: '일반개인정보', count: 2300, risk: 'low', status: '확인완료' },
    { db: 'PARTNER_DB', schema: 'ext', table: 'vendors', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 2200, risk: 'low', status: '확인완료' },
    { db: 'PARTNER_DB', schema: 'ext', table: 'contacts', col: 'email', pii: '이메일', code: 'EMAIL', cat: '일반개인정보', count: 1800, risk: 'low', status: '확인완료' },
    { db: 'PARTNER_DB', schema: 'ext', table: 'contacts', col: 'phone', pii: '전화번호', code: 'PHONE', cat: '일반개인정보', count: 1700, risk: 'low', status: '확인완료' },
    { db: 'HR_DB', schema: 'public', table: 'dependents', col: 'resident_no', pii: '주민등록번호', code: 'RRN', cat: '고유식별정보', count: 3400, risk: 'high', status: '미확인' },
    { db: 'CRM_DB', schema: 'sales', table: 'vip_members', col: 'passport_no', pii: '여권번호', code: 'PASSPORT', cat: '고유식별정보', count: 1200, risk: 'high', status: '미확인' },
    { db: 'HR_DB', schema: 'public', table: 'employees', col: 'dl_no', pii: '운전면허번호', code: 'DL', cat: '고유식별정보', count: 4800, risk: 'high', status: '검토대기' },
    { db: 'BILLING_DB', schema: 'fin', table: 'refunds', col: 'bank_account', pii: '계좌번호', code: 'BANK', cat: '일반개인정보', count: 6200, risk: 'high', status: '미확인' },
    { db: 'CRM_DB', schema: 'sales', table: 'customers', col: 'name', pii: '성명', code: 'NAME', cat: '일반개인정보', count: 34200, risk: 'med', status: '확인완료' },
]

/* 필터 옵션 상수 */
export const PII_OPTIONS = [
    { value: 'RRN', label: '주민등록번호' },
    { value: 'CARD', label: '신용카드번호' },
    { value: 'PHONE', label: '전화번호' },
    { value: 'EMAIL', label: '이메일' },
    { value: 'PASSPORT', label: '여권번호' },
    { value: 'BANK', label: '계좌번호' },
    { value: 'HEALTH', label: '건강보험번호' },
    { value: 'ADDR', label: '주소' },
    { value: 'NAME', label: '성명' },
    { value: 'BIZ_NO', label: '사업자등록번호' },
    { value: 'IP', label: 'IP주소' },
    { value: 'DL', label: '운전면허번호' },
]

export const RISK_OPTIONS = [
    { value: 'high', label: '상 (위험)' },
    { value: 'med', label: '중 (주의)' },
    { value: 'low', label: '하 (양호)' },
]

export const STATUS_OPTIONS = ['확인완료', '검토대기', '미확인']

/* 히트맵 행 순서 */
export const PII_TYPES_HEATMAP = [
    '주민등록번호', '여권번호', '운전면허번호', '신용카드번호', '계좌번호',
    '건강보험번호', '전화번호', '이메일', '주소', '성명', '사업자등록번호', 'IP주소',
]