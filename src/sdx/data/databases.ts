/* ============================================
   SDX 위자드 — DB 목업 데이터
   - SddWizard.js databases[] 배열에서 추출
   ============================================ */

export interface TableInfo {
    name: string
    cols: number
    suspect: boolean
    suspectReason?: string
}

export interface DatabaseInfo {
    id: string
    name: string
    type: string
    ip: string
    icon: 'oracle' | 'pg' | 'mysql' | 'mssql'
    tables: TableInfo[]
}

export const DATABASES: DatabaseInfo[] = [
    {
        id: 'hr', name: 'HR_DB', type: 'Oracle 19c', ip: '192.168.1.10', icon: 'oracle',
        tables: [
            { name: 'employees', cols: 15, suspect: true, suspectReason: 'name, ssn, phone, email 컬럼 포함' },
            { name: 'payroll', cols: 12, suspect: true, suspectReason: 'account_no, card_no 컬럼 포함' },
            { name: 'departments', cols: 8, suspect: false },
            { name: 'job_history', cols: 6, suspect: false },
        ],
    },
    {
        id: 'sales', name: 'SALES_DB', type: 'PostgreSQL 15', ip: '192.168.1.20', icon: 'pg',
        tables: [
            { name: 'customers', cols: 22, suspect: true, suspectReason: 'name, phone, email, address 컬럼 포함' },
            { name: 'orders', cols: 18, suspect: false },
            { name: 'products', cols: 10, suspect: false },
            { name: 'reviews', cols: 8, suspect: false },
        ],
    },
    {
        id: 'log', name: 'LOG_DB', type: 'MySQL 8.0', ip: '192.168.1.30', icon: 'mysql',
        tables: [
            { name: 'access_log', cols: 12, suspect: true, suspectReason: 'user_ip, user_agent 컬럼 포함' },
            { name: 'error_log', cols: 8, suspect: false },
            { name: 'audit_trail', cols: 15, suspect: false },
        ],
    },
    {
        id: 'crm', name: 'CRM_DB', type: 'MSSQL 2019', ip: '192.168.1.40', icon: 'mssql',
        tables: [
            { name: 'contacts', cols: 20, suspect: true, suspectReason: 'resident_no, passport_no 컬럼 포함' },
            { name: 'companies', cols: 14, suspect: false },
            { name: 'deals', cols: 16, suspect: false },
            { name: 'activities', cols: 10, suspect: false },
        ],
    },
]