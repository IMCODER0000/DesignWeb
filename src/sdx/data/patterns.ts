/* ============================================
   SDX 위자드 — 패턴 + 결과 목업 데이터
   - SddWizard.js patterns[], resultData[] 배열에서 추출
   ============================================ */

export interface PatternItem {
    id: string
    name: string
    regex: string
    verify: string
    rec: boolean
}

export interface PatternGroup {
    group: string
    groupClass: 'sdx-wiz-badge-critical' | 'sdx-wiz-badge-sensitive' | 'sdx-wiz-badge-general'
    law: string
    items: PatternItem[]
}

export const PATTERNS: PatternGroup[] = [
    {
        group: '고유식별정보', groupClass: 'sdx-wiz-badge-critical', law: '개인정보보호법 제24조',
        items: [
            { id: 'p1', name: '주민등록번호', regex: '\\d{6}-[1-4]\\d{6}', verify: '체크섬 검증', rec: true },
            { id: 'p2', name: '여권번호', regex: '[A-Z]\\d{8}', verify: '형식 검증', rec: true },
            { id: 'p3', name: '운전면허번호', regex: '\\d{2}-\\d{6}-\\d{2}', verify: '지역코드 검증', rec: false },
            { id: 'p4', name: '외국인등록번호', regex: '\\d{6}-[5-8]\\d{6}', verify: '체크섬 검증', rec: false },
        ],
    },
    {
        group: '민감정보', groupClass: 'sdx-wiz-badge-sensitive', law: '개인정보보호법 제23조',
        items: [
            { id: 'p5', name: '건강정보', regex: '의료/질병 키워드', verify: '컨텍스트 분석', rec: false },
            { id: 'p6', name: '사상/신념', regex: '종교/정치 키워드', verify: '컨텍스트 분석', rec: false },
            { id: 'p7', name: '유전정보', regex: 'DNA/유전자 패턴', verify: '형식 검증', rec: false },
            { id: 'p8', name: '범죄경력', regex: '범죄/전과 키워드', verify: '컨텍스트 분석', rec: false },
        ],
    },
    {
        group: '일반 개인정보', groupClass: 'sdx-wiz-badge-general', law: '개인정보보호법 제2조',
        items: [
            { id: 'p9', name: '휴대전화번호', regex: '010-\\d{4}-\\d{4}', verify: '형식 검증', rec: true },
            { id: 'p10', name: '일반전화번호', regex: '0\\d{1,2}-\\d{3,4}-\\d{4}', verify: '지역번호 검증', rec: false },
            { id: 'p11', name: '이메일주소', regex: 'RFC5322 패턴', verify: '도메인 검증', rec: true },
            { id: 'p12', name: '신용카드번호', regex: '\\d{4}-\\d{4}-\\d{4}-\\d{4}', verify: 'Luhn 검증', rec: true },
            { id: 'p13', name: '은행계좌번호', regex: '은행별 10~14자리', verify: '은행코드 검증', rec: false },
            { id: 'p14', name: 'IP주소', regex: 'IPv4/IPv6 패턴', verify: '범위 검증', rec: false },
            { id: 'p15', name: '주소', regex: '도/시/구/동 키워드', verify: '행정구역 DB', rec: false },
            { id: 'p16', name: '생년월일', regex: '\\d{4}[./-]\\d{2}[./-]\\d{2}', verify: '날짜 유효성', rec: false },
            { id: 'p17', name: '사업자등록번호', regex: '\\d{3}-\\d{2}-\\d{5}', verify: '체크섬 검증', rec: false },
            { id: 'p18', name: '건강보험번호', regex: '건강보험 형식 패턴', verify: '체크섬 검증', rec: false },
            { id: 'p19', name: '차량번호', regex: '\\d{2,3}[가-힣]\\d{4}', verify: '형식 검증', rec: false },
            { id: 'p20', name: '학번/사번', regex: '기관별 커스텀 패턴', verify: '기관 설정', rec: false },
        ],
    },
]

/* 스캔 결과 목업 데이터 */
export type ResultStatus = 'pending' | 'approved'
export type GradeClass = 'sdx-wiz-grade-critical' | 'sdx-wiz-grade-sensitive' | 'sdx-wiz-grade-general'

export interface ResultRecord {
    tbl: string
    col: string
    grade: string
    gradeClass: GradeClass
    cnt: number
    score: number
    status: ResultStatus
}

export const INITIAL_RESULTS: ResultRecord[] = [
    { tbl: 'employees', col: 'resident_no', grade: '고유식별', gradeClass: 'sdx-wiz-grade-critical', cnt: 15, score: 92, status: 'pending' },
    { tbl: 'employees', col: 'passport_no', grade: '고유식별', gradeClass: 'sdx-wiz-grade-critical', cnt: 8, score: 88, status: 'pending' },
    { tbl: 'employees', col: 'phone', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 142, score: 45, status: 'pending' },
    { tbl: 'employees', col: 'email', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 142, score: 42, status: 'pending' },
    { tbl: 'employees', col: 'address', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 138, score: 38, status: 'pending' },
    { tbl: 'payroll', col: 'account_no', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 87, score: 52, status: 'pending' },
    { tbl: 'payroll', col: 'card_no', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 52, score: 55, status: 'pending' },
    { tbl: 'customers', col: 'resident_no', grade: '고유식별', gradeClass: 'sdx-wiz-grade-critical', cnt: 3200, score: 95, status: 'pending' },
    { tbl: 'customers', col: 'phone', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 4500, score: 40, status: 'pending' },
    { tbl: 'customers', col: 'email', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 4500, score: 38, status: 'pending' },
    { tbl: 'contacts', col: 'health_info', grade: '민감', gradeClass: 'sdx-wiz-grade-sensitive', cnt: 8, score: 78, status: 'pending' },
    { tbl: 'access_log', col: 'user_ip', grade: '일반', gradeClass: 'sdx-wiz-grade-general', cnt: 15000, score: 25, status: 'pending' },
]

/* 스캔 시뮬레이션 로그 */
export const SCAN_TABLES = [
    { name: 'employees', totalCols: 15 },
    { name: 'payroll', totalCols: 12 },
    { name: 'customers', totalCols: 22 },
    { name: 'contacts', totalCols: 20 },
    { name: 'access_log', totalCols: 12 },
]

export const SCAN_LOGS = [
    'employees.resident_no - 주민번호 15건 검출',
    'employees.passport_no - 여권번호 8건 검출',
    'employees.phone - 전화번호 142건 검출',
    'employees.email - 이메일 142건 검출',
    'payroll.account_no - 계좌번호 87건 검출',
    'payroll.card_no - 카드번호 52건 검출',
    'customers.resident_no - 주민번호 3,200건 검출',
    'customers.phone - 전화번호 4,500건 검출',
    'contacts.health_info - 건강정보 8건 검출',
    'access_log.user_ip - IP주소 15,000건 검출',
]