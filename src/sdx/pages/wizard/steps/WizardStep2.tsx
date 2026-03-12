import { useState } from 'react';
import { Box, Typography, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import {
  IconColumns,
  IconTable,
} from '@tabler/icons-react';
import DbTypeIcon from '../../../components/DbTypeIcon';

type DbType = 'oracle' | 'mysql' | 'mssql' | 'postgresql' | 'tibero';
type FilterTarget = '컬럼' | '테이블';

/* ── 필터 규칙 ─────────────────────────────── */
interface FilterRule {
  id:           number;
  filterTarget: FilterTarget;
  filterItem:   string;         // TYPE | NAME | LENGTH | VALUE
  filterValues: string[];
  minValue?:    string;
  maxValue?:    string;
  reason:       string;
}

/* ── 필터 대상 아이콘 매핑 ────────────────── */
const TARGET_ICON: Record<FilterTarget, { icon: React.ElementType; color: string }> = {
  '컬럼':  { icon: IconColumns, color: '#2563eb' },
  '테이블': { icon: IconTable,   color: '#7c3aed' },
};

/* ── filterItem 키워드 색상 ─────────────────── */
const ITEM_COLOR: Record<string, string> = {
  TYPE:   '#0369a1',
  NAME:   '#065f46',
  LENGTH: '#92400e',
  VALUE:  '#7c2d12',
};

/* ── DB 유형 그룹 설정 ─────────────────────── */
const dbTypeCodeMap: Record<DbType, string> = {
  oracle:     '0001',
  mysql:      '0011',
  mssql:      '0006',
  postgresql: '0014',
  tibero:     '0013',
};

const groupConfig: Record<DbType, {
  label:        string;
  borderAccent: string;
  tagBg:        string;
  tagColor:     string;
}> = {
  oracle:     { label: 'Oracle',        borderAccent: '#e03000', tagBg: '#fff1f0', tagColor: '#b91c1c' },
  mysql:      { label: 'MySQL',         borderAccent: '#4479a1', tagBg: '#eff6ff', tagColor: '#1d4ed8' },
  mssql:      { label: 'MS SQL Server', borderAccent: '#cc2927', tagBg: '#fef2f2', tagColor: '#991b1b' },
  postgresql: { label: 'PostgreSQL',    borderAccent: '#4169e1', tagBg: '#eef2ff', tagColor: '#3730a3' },
  tibero:     { label: 'Tibero',        borderAccent: '#005bac', tagBg: '#e6f0fa', tagColor: '#004080' },
};

/* ── DB 유형별 필터 규칙 데이터 ─────────────── */
const filterData: Record<DbType, FilterRule[]> = {
  oracle: [
    { id: 1, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['DATE', 'TIMESTAMP', 'INTERVAL'],      reason: '날짜·시간 형식은 패턴 매칭 대상 아님'   },
    { id: 2, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['NUMBER', 'INTEGER', 'FLOAT'],          reason: '순수 숫자는 민감정보 패턴과 불일치'     },
    { id: 3, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['BLOB', 'CLOB', 'RAW', 'LONG'],        reason: '이진·대용량 데이터는 텍스트 검출 불가'  },
    { id: 4, filterTarget: '컬럼',  filterItem: 'NAME',   filterValues: ['*_DT', '*_SEQ', '*_YN', '*_CD'],      reason: '날짜·순번·플래그·코드 컬럼은 식별 불가' },
    { id: 5, filterTarget: '컬럼',  filterItem: 'LENGTH', filterValues: [], minValue: '1', maxValue: '3',        reason: '해당 범위 데이터는 유효 패턴 성립 불가' },
    { id: 6, filterTarget: '컬럼',  filterItem: 'VALUE',  filterValues: [], minValue: '0', maxValue: '9999',    reason: '코드·상태·플래그성 정수는 민감정보 아님' },
    { id: 7, filterTarget: '테이블', filterItem: 'NAME',  filterValues: ['SYS*', 'DBA_*', 'ALL_*', 'V$*'],     reason: '시스템·딕셔너리 테이블은 검출 대상 아님' },
    { id: 8, filterTarget: '테이블', filterItem: 'TYPE',  filterValues: ['VIEW', 'SYNONYM', 'MATERIALIZED VIEW'], reason: '뷰·시노님은 실제 저장 데이터 아님'   },
  ],
  mysql: [
    { id: 1, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['DATE', 'DATETIME', 'TIMESTAMP', 'TIME'], reason: '날짜·시간 형식은 패턴 매칭 대상 아님'   },
    { id: 2, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['INT', 'TINYINT', 'SMALLINT', 'BIGINT'], reason: '순수 숫자는 민감정보 패턴과 불일치'     },
    { id: 3, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['BLOB', 'LONGBLOB', 'MEDIUMBLOB'],       reason: '이진 데이터는 텍스트 검출 불가'        },
    { id: 4, filterTarget: '컬럼',  filterItem: 'NAME',   filterValues: ['*_at', '*_cnt', '*_flag', '*_status'], reason: '타임스탬프·카운터·상태 컬럼은 식별 불가' },
    { id: 5, filterTarget: '컬럼',  filterItem: 'LENGTH', filterValues: [], minValue: '1', maxValue: '3',        reason: '해당 범위 데이터는 유효 패턴 성립 불가' },
    { id: 6, filterTarget: '컬럼',  filterItem: 'VALUE',  filterValues: [], minValue: '0', maxValue: '9999',    reason: '코드·상태·플래그성 정수는 민감정보 아님' },
    { id: 7, filterTarget: '테이블', filterItem: 'NAME',  filterValues: ['information_schema.*', 'mysql.*', 'performance_schema.*'], reason: '내부 시스템 스키마 테이블은 검출 대상 아님' },
    { id: 8, filterTarget: '테이블', filterItem: 'TYPE',  filterValues: ['VIEW', 'TEMPORARY'],                  reason: '뷰·임시 테이블은 실제 저장 데이터 아님' },
  ],
  mssql: [
    { id: 1, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['DATETIME', 'DATETIME2', 'DATE', 'DATETIMEOFFSET'], reason: '날짜·시간 형식은 패턴 매칭 대상 아님'   },
    { id: 2, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['INT', 'SMALLINT', 'BIGINT', 'DECIMAL'],           reason: '순수 숫자는 민감정보 패턴과 불일치'     },
    { id: 3, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['BINARY', 'VARBINARY', 'IMAGE'],                   reason: '이진 데이터는 텍스트 검출 불가'        },
    { id: 4, filterTarget: '컬럼',  filterItem: 'NAME',   filterValues: ['*At', '*Date', '*Code', 'Sort*'],                 reason: '날짜·코드·정렬 컬럼은 식별 불가'      },
    { id: 5, filterTarget: '컬럼',  filterItem: 'LENGTH', filterValues: [], minValue: '1', maxValue: '3',                   reason: '해당 범위 데이터는 유효 패턴 성립 불가' },
    { id: 6, filterTarget: '컬럼',  filterItem: 'VALUE',  filterValues: [], minValue: '0', maxValue: '32767',               reason: '소규모 정수값은 코드·상태성 데이터'   },
    { id: 7, filterTarget: '테이블', filterItem: 'NAME',  filterValues: ['sys.*', 'INFORMATION_SCHEMA.*', '##*'],           reason: '시스템 뷰·임시 테이블은 검출 대상 아님' },
    { id: 8, filterTarget: '테이블', filterItem: 'TYPE',  filterValues: ['VIEW', 'SYSTEM TABLE'],                           reason: '뷰·시스템 테이블은 실제 저장 데이터 아님' },
  ],
  postgresql: [
    { id: 1, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['DATE', 'TIMESTAMP', 'TIMESTAMPTZ', 'TIMETZ'], reason: '날짜·시간 형식은 패턴 매칭 대상 아님'   },
    { id: 2, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['INTEGER', 'BIGINT', 'NUMERIC', 'REAL'],       reason: '순수 숫자는 민감정보 패턴과 불일치'     },
    { id: 3, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['BYTEA', 'BIT', 'BIT VARYING'],               reason: '이진 데이터는 텍스트 검출 불가'        },
    { id: 4, filterTarget: '컬럼',  filterItem: 'NAME',   filterValues: ['*_at', '*_time', '*_hash', 'is_*'],          reason: '타임스탬프·해시·불리언 컬럼은 식별 불가' },
    { id: 5, filterTarget: '컬럼',  filterItem: 'LENGTH', filterValues: [], minValue: '1', maxValue: '3',              reason: '해당 범위 데이터는 유효 패턴 성립 불가' },
    { id: 6, filterTarget: '컬럼',  filterItem: 'VALUE',  filterValues: [], minValue: '0', maxValue: '9999',           reason: '코드·상태·플래그성 정수는 민감정보 아님' },
    { id: 7, filterTarget: '테이블', filterItem: 'NAME',  filterValues: ['pg_*', 'information_schema.*'],              reason: '시스템 카탈로그·스키마는 검출 대상 아님' },
    { id: 8, filterTarget: '테이블', filterItem: 'TYPE',  filterValues: ['VIEW', 'FOREIGN TABLE', 'MATERIALIZED VIEW'], reason: '뷰·외부·구체화 뷰는 실제 저장 데이터 아님' },
  ],
  tibero: [
    { id: 1, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['DATE', 'TIMESTAMP', 'INTERVAL'],       reason: '날짜·시간 형식은 패턴 매칭 대상 아님'   },
    { id: 2, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['NUMBER', 'INTEGER', 'SMALLINT'],       reason: '순수 숫자는 민감정보 패턴과 불일치'     },
    { id: 3, filterTarget: '컬럼',  filterItem: 'TYPE',   filterValues: ['BLOB', 'CLOB', 'RAW'],                reason: '이진·대용량 데이터는 텍스트 검출 불가'  },
    { id: 4, filterTarget: '컬럼',  filterItem: 'NAME',   filterValues: ['*_DT', '*_CD', '*_YN', '*_SEQ'],      reason: '날짜·코드·플래그·순번 컬럼은 식별 불가' },
    { id: 5, filterTarget: '컬럼',  filterItem: 'LENGTH', filterValues: [], minValue: '1', maxValue: '3',       reason: '해당 범위 데이터는 유효 패턴 성립 불가' },
    { id: 6, filterTarget: '컬럼',  filterItem: 'VALUE',  filterValues: [], minValue: '0', maxValue: '9999',   reason: '코드·상태·플래그성 정수는 민감정보 아님' },
    { id: 7, filterTarget: '테이블', filterItem: 'NAME',  filterValues: ['SYS*', 'DBA_*', 'ALL_*'],             reason: '시스템·딕셔너리 테이블은 검출 대상 아님' },
    { id: 8, filterTarget: '테이블', filterItem: 'TYPE',  filterValues: ['VIEW', 'SYNONYM'],                    reason: '뷰·시노님은 실제 저장 데이터 아님'      },
  ],
};

const COLUMN_HEADERS = [
  { label: '필터 대상', width: 80  },
  { label: '필터 항목', width: 90  },
  { label: '필터 값',   flex: 1   },
  { label: '최솟값',    width: 68  },
  { label: '최댓값',    width: 68  },
  { label: '적용 사유', flex: 1   },
] as const;

/* ── 메인 컴포넌트 ───────────────────────────── */
const WizardStep3 = () => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (dbType: string) =>
    setCollapsedGroups(prev => ({ ...prev, [dbType]: !prev[dbType] }));

  return (
    <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {(Object.keys(filterData) as DbType[]).map(dbType => {
        const cfg    = groupConfig[dbType];
        const code   = dbTypeCodeMap[dbType];
        const rules  = filterData[dbType];
        const isOpen = !collapsedGroups[dbType];

        const colCount  = rules.filter(r => r.filterTarget === '컬럼').length;
        const tblCount  = rules.filter(r => r.filterTarget === '테이블').length;

        return (
          <Box
            key={dbType}
            sx={{
              borderRadius: '12px',
              border: '1px solid #e8edf3',
              bgcolor: '#fff',
              overflow: 'hidden',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              borderLeft: `3px solid ${cfg.borderAccent}`,
            }}
          >
            {/* ── 그룹 헤더 ── */}
            <Box
              onClick={() => toggleGroup(dbType)}
              sx={{
                px: 2.5, py: 1.5,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer',
                '&:hover': { bgcolor: '#fafbfd' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <DbTypeIcon dbType={code} size={20} />
                <Typography sx={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>
                  {cfg.label}
                </Typography>
                <Box sx={{ px: 1, py: 0.25, borderRadius: '5px', bgcolor: cfg.tagBg, border: `1px solid ${cfg.borderAccent}22` }}>
                  <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: cfg.tagColor }}>
                    {cfg.label}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.25, py: 0.3, borderRadius: '20px', bgcolor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <IconColumns size={11} color="#2563eb" />
                  <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#2563eb' }}>{colCount}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.25, py: 0.3, borderRadius: '20px', bgcolor: '#f5f3ff', border: '1px solid #ddd6fe' }}>
                  <IconTable size={11} color="#7c3aed" />
                  <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#7c3aed' }}>{tblCount}</Typography>
                </Box>
                {isOpen
                  ? <ExpandLessIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                  : <ExpandMoreIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                }
              </Box>
            </Box>

            {/* ── 필터 규칙 목록 ── */}
            <Collapse in={isOpen} timeout={180}>
              <Box sx={{ borderTop: '1px solid #f1f5f9' }}>

                {/* 헤더 행 */}
                <Box sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 1, gap: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                  {COLUMN_HEADERS.map(({ label, ...rest }) => (
                    <Typography key={label} sx={{
                      fontSize: '10.5px', fontWeight: 700, color: '#94a3b8',
                      textTransform: 'uppercase', letterSpacing: '0.07em',
                      ...('flex' in rest ? { flex: rest.flex } : { width: rest.width, flexShrink: 0 }),
                    }}>
                      {label}
                    </Typography>
                  ))}
                </Box>

                {/* 규칙 행 */}
                {rules.map((rule, idx) => {
                  const iconCfg  = TARGET_ICON[rule.filterTarget];
                  const IconComp = iconCfg?.icon;
                  const itemColor = ITEM_COLOR[rule.filterItem] ?? '#334155';
                  const isLast   = idx === rules.length - 1;

                  return (
                    <Box key={rule.id} sx={{
                      display: 'flex', alignItems: 'center', gap: 2,
                      px: 2.5, py: 1.4,
                      borderBottom: isLast ? 'none' : '1px solid #f8fafc',
                      bgcolor: idx % 2 === 0 ? '#fff' : '#fafbfd',
                    }}>

                      {/* 필터 대상 — 컬럼 / 테이블 */}
                      <Box sx={{ width: 80, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        {IconComp && (
                          <IconComp size={14} color={iconCfg.color} stroke={2} style={{ flexShrink: 0 }} />
                        )}
                        <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: iconCfg.color }}>
                          {rule.filterTarget}
                        </Typography>
                      </Box>

                      {/* 필터 항목 — TYPE / NAME / LENGTH / VALUE 키워드 배지 */}
                      <Box sx={{ width: 90, flexShrink: 0 }}>
                        <Box sx={{
                          display: 'inline-flex', px: 1, py: 0.2,
                          bgcolor: `${itemColor}12`,
                          border: `1px solid ${itemColor}30`,
                          borderRadius: '5px',
                        }}>
                          <Typography sx={{
                            fontSize: '11px', fontWeight: 700,
                            fontFamily: 'monospace', letterSpacing: '0.06em',
                            color: itemColor,
                          }}>
                            {rule.filterItem}
                          </Typography>
                        </Box>
                      </Box>

                      {/* 필터 값 */}
                      <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                        {rule.filterValues.length > 0
                          ? rule.filterValues.map(v => (
                            <Box key={v} sx={{
                              px: 0.75, py: 0.15,
                              bgcolor: '#f1f5f9',
                              border: '1px solid #e2e8f0',
                              borderRadius: '4px',
                            }}>
                              <Typography sx={{ fontSize: '11px', fontWeight: 600, fontFamily: 'monospace', color: '#334155' }}>
                                {v}
                              </Typography>
                            </Box>
                          ))
                          : <Typography sx={{ fontSize: '12px', color: '#cbd5e1' }}>—</Typography>
                        }
                      </Box>

                      {/* 최솟값 */}
                      <Box sx={{ width: 68, flexShrink: 0, textAlign: 'center' }}>
                        {rule.minValue
                          ? <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.25, px: 0.75, py: 0.15, bgcolor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                              <Typography sx={{ fontSize: '11px', fontWeight: 600, fontFamily: 'monospace', color: '#334155' }}>{rule.minValue}</Typography>
                              {rule.filterItem === 'LENGTH' && (
                                <Typography sx={{ fontSize: '10px', color: '#94a3b8' }}>자</Typography>
                              )}
                            </Box>
                          : <Typography sx={{ fontSize: '12px', color: '#cbd5e1' }}>—</Typography>
                        }
                      </Box>

                      {/* 최댓값 */}
                      <Box sx={{ width: 68, flexShrink: 0, textAlign: 'center' }}>
                        {rule.maxValue
                          ? <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.25, px: 0.75, py: 0.15, bgcolor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                              <Typography sx={{ fontSize: '11px', fontWeight: 600, fontFamily: 'monospace', color: '#334155' }}>{rule.maxValue}</Typography>
                              {rule.filterItem === 'LENGTH' && (
                                <Typography sx={{ fontSize: '10px', color: '#94a3b8' }}>자</Typography>
                              )}
                            </Box>
                          : <Typography sx={{ fontSize: '12px', color: '#cbd5e1' }}>—</Typography>
                        }
                      </Box>

                      {/* 적용 사유 */}
                      <Typography sx={{ flex: 1, fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {rule.reason}
                      </Typography>

                    </Box>
                  );
                })}
              </Box>
            </Collapse>
          </Box>
        );
      })}
    </Box>
  );
};

export default WizardStep3;
