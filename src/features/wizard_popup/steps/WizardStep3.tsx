import { useState } from 'react';
import { Box, Typography, Chip, Popover, Button, IconButton, TextField, InputAdornment } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';

type DbType = 'oracle' | 'mysql' | 'mssql' | 'postgresql' | 'tibero';

interface ColumnItem {
  id:            number;
  columnName:    string;
  dataType:      string;
  length:        number | null;
  minLength:     number | null;
  maxLength:     number | null;
  excludeReason: string;
}

interface DbInstance {
  id:           number;
  instanceName: string;
  databaseName: string;
  tableName:    string;
  dbType:       DbType;
  columns:      ColumnItem[];
}

/* ── DB 뱃지 설정 ───────────────────────────── */
const dbConfig: Record<DbType, { bg: string; color: string; label: string; border: string }> = {
  oracle:     { bg: '#fff7ed', color: '#c2410c', label: 'ORA', border: '#fed7aa' },
  mysql:      { bg: '#eff6ff', color: '#1d4ed8', label: 'MY',  border: '#bfdbfe' },
  mssql:      { bg: '#eef2ff', color: '#3730a3', label: 'SQL', border: '#c7d2fe' },
  postgresql: { bg: '#f0f9ff', color: '#0369a1', label: 'PG',  border: '#bae6fd' },
  tibero:     { bg: '#faf5ff', color: '#7c3aed', label: 'TIB', border: '#e9d5ff' },
};

/* ── 데이터 타입 카테고리 색상 ─────────────────── */
const DATA_TYPE_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  // 날짜/시간형
  DATE:        { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  DATETIME:    { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  DATETIME2:   { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  TIMESTAMP:   { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  TIMESTAMPTZ: { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' },
  // 숫자형
  NUMBER:   { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  INT:      { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  TINYINT:  { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  SMALLINT: { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  // 바이너리형
  LONGBLOB: { bg: '#fdf2f8', color: '#9d174d', border: '#f9a8d4' },
  BYTEA:    { bg: '#fdf2f8', color: '#9d174d', border: '#f9a8d4' },
  // 문자형
  CHAR:    { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
  NVARCHAR:{ bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
  VARCHAR: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
};

const getDataTypeStyle = (t: string) =>
  DATA_TYPE_STYLES[t] ?? { bg: '#f8fafc', color: '#475569', border: '#e2e8f0' };

/* ── 더미 데이터 ─────────────────────────────── */
const dummyInstances: DbInstance[] = [
  { id: 1, instanceName: 'PROD-DB-01',   databaseName: 'ORCL',      tableName: 'TB_MEMBER',        dbType: 'oracle',
    columns: [
      { id: 1, columnName: 'REG_DT',      dataType: 'DATE',        length: null, minLength: null, maxLength: null, excludeReason: 'DATE 형식 — 패턴 매칭 불가'          },
      { id: 2, columnName: 'MEMBER_SEQ',  dataType: 'NUMBER',      length: 10,   minLength: 1,    maxLength: 10,   excludeReason: '자동 증가 시퀀스 — 민감 데이터 아님' },
      { id: 3, columnName: 'USE_YN',      dataType: 'CHAR',        length: 1,    minLength: 1,    maxLength: 1,    excludeReason: '단일 문자 플래그(Y/N) — 길이 부적합' },
      { id: 4, columnName: 'LAST_UPD_DT', dataType: 'TIMESTAMP',   length: null, minLength: null, maxLength: null, excludeReason: 'TIMESTAMP 형식 — 패턴 매칭 불가'    },
    ],
  },
  { id: 2, instanceName: 'DEV-MYSQL-01', databaseName: 'dev_app',   tableName: 'tbl_user_info',    dbType: 'mysql',
    columns: [
      { id: 1, columnName: 'created_at',  dataType: 'DATETIME',    length: null, minLength: null, maxLength: null, excludeReason: 'DATETIME 형식 — 패턴 매칭 불가'      },
      { id: 2, columnName: 'status_cd',   dataType: 'TINYINT',     length: 3,    minLength: 1,    maxLength: 3,    excludeReason: '숫자 상태 코드(0~9) — 민감 데이터 아님'},
      { id: 3, columnName: 'profile_img', dataType: 'LONGBLOB',    length: null, minLength: null, maxLength: null, excludeReason: 'BLOB 이진 데이터 — 텍스트 검출 제외' },
      { id: 4, columnName: 'login_cnt',   dataType: 'INT',         length: 11,   minLength: 1,    maxLength: 11,   excludeReason: '접속 횟수 카운터 — 민감 데이터 아님' },
    ],
  },
  { id: 3, instanceName: 'STAGE-MSSQL',  databaseName: 'StageDB',   tableName: 'dbo.UserPersonal', dbType: 'mssql',
    columns: [
      { id: 1, columnName: 'UpdatedAt',   dataType: 'DATETIME2',   length: null, minLength: null, maxLength: null, excludeReason: 'DATETIME2 형식 — 패턴 매칭 불가'     },
      { id: 2, columnName: 'RegionCode',  dataType: 'NVARCHAR',    length: 6,    minLength: 2,    maxLength: 6,    excludeReason: '지역 코드값 — 개인식별 불가'          },
      { id: 3, columnName: 'SortOrder',   dataType: 'SMALLINT',    length: 5,    minLength: 1,    maxLength: 5,    excludeReason: '정렬 순서 번호 — 민감 데이터 아님'   },
    ],
  },
  { id: 4, instanceName: 'DATA-PG-MAIN', databaseName: 'datastore', tableName: 'public.user_log',  dbType: 'postgresql',
    columns: [
      { id: 1, columnName: 'log_time',    dataType: 'TIMESTAMPTZ', length: null, minLength: null, maxLength: null, excludeReason: 'TIMESTAMPTZ 형식 — 패턴 매칭 불가'  },
      { id: 2, columnName: 'event_type',  dataType: 'VARCHAR',     length: 20,   minLength: 3,    maxLength: 20,   excludeReason: '이벤트 구분 코드 — 개인식별 불가'    },
      { id: 3, columnName: 'ip_hash',     dataType: 'BYTEA',       length: null, minLength: null, maxLength: null, excludeReason: '해시 처리된 IP — 복호화 불가, 검출 제외'},
    ],
  },
  { id: 5, instanceName: 'TIBERO-ERP',   databaseName: 'ERP_DB',    tableName: 'TB_BIZ_INFO',      dbType: 'tibero',
    columns: [
      { id: 1, columnName: 'CREATED_DT',  dataType: 'DATE',        length: null, minLength: null, maxLength: null, excludeReason: 'DATE 형식 — 패턴 매칭 불가'          },
      { id: 2, columnName: 'BIZ_TYPE_CD', dataType: 'CHAR',        length: 2,    minLength: 2,    maxLength: 2,    excludeReason: '업종 구분 코드 2자리 — 길이 부적합'  },
      { id: 3, columnName: 'AMOUNT',      dataType: 'NUMBER',      length: 15,   minLength: 1,    maxLength: 15,   excludeReason: '금액 숫자 데이터 — 패턴 매칭 불가'   },
    ],
  },
];

/* ── 서브 컴포넌트 ────────────────────────────── */
const DbBadge = ({ dbType, size = 28 }: { dbType: DbType; size?: number }) => {
  const cfg = dbConfig[dbType];
  return (
    <Box sx={{
      width: size, height: size, borderRadius: '6px',
      bgcolor: cfg.bg, border: `1px solid ${cfg.border}`,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Typography sx={{ fontSize: size * 0.28, fontWeight: 800, color: cfg.color, letterSpacing: '-0.3px' }}>
        {cfg.label}
      </Typography>
    </Box>
  );
};

const COLUMN_HEADERS = [
  { label: '컬럼명',    width: 150 },
  { label: '데이터유형', width: 110 },
  { label: '길이',      width: 44  },
  { label: '최소',      width: 44  },
  { label: '최대',      width: 44  },
  { label: '제외사유',  flex: 1    },
] as const;

/* ── 메인 컴포넌트 ───────────────────────────── */
const WizardStep3 = () => {
  const [expandedIds,         setExpandedIds]         = useState<Set<number>>(
    () => new Set(dummyInstances.map(i => i.id))
  );
  const [selectedItems,       setSelectedItems]       = useState<number[]>(
    () => dummyInstances.map(i => i.id)
  );
  const [selectedDetailItems, setSelectedDetailItems] = useState<Record<number, number[]>>(
    () => Object.fromEntries(
      dummyInstances.map(inst => [inst.id, Array.from({ length: inst.columns.length }, (_, i) => i)])
    )
  );
  const [infoAnchor,  setInfoAnchor]  = useState<{ el: HTMLElement; instId: number; idx: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id: number) =>
    setExpandedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  const toggleRootCheckbox = (instId: number, count: number) => {
    const allSelected = (selectedDetailItems[instId] ?? []).length === count;
    setSelectedDetailItems(prev => {
      if (allSelected) { const s = { ...prev }; delete s[instId]; return s; }
      return { ...prev, [instId]: Array.from({ length: count }, (_, i) => i) };
    });
    setSelectedItems(prev =>
      allSelected ? prev.filter(x => x !== instId) : prev.includes(instId) ? prev : [...prev, instId]
    );
  };

  const toggleDetailItem = (instId: number, idx: number) => {
    setSelectedDetailItems(prev => {
      const current = prev[instId] ?? [];
      const next = current.includes(idx) ? current.filter(i => i !== idx) : [...current, idx];
      if (next.length === 0) { const s = { ...prev }; delete s[instId]; return s; }
      return { ...prev, [instId]: next };
    });
  };

  const selectAll = () => {
    setSelectedDetailItems(
      Object.fromEntries(dummyInstances.map(inst => [inst.id, Array.from({ length: inst.columns.length }, (_, i) => i)]))
    );
    setSelectedItems(dummyInstances.map(i => i.id));
  };

  const deselectAll = () => {
    setSelectedDetailItems({});
    setSelectedItems([]);
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredInstances = q
    ? dummyInstances
        .map(inst => {
          const instMatch =
            inst.instanceName.toLowerCase().includes(q) ||
            inst.databaseName.toLowerCase().includes(q) ||
            inst.tableName.toLowerCase().includes(q);
          const filteredColumns = instMatch
            ? inst.columns
            : inst.columns.filter(col =>
                col.columnName.toLowerCase().includes(q) ||
                col.dataType.toLowerCase().includes(q) ||
                col.excludeReason.toLowerCase().includes(q)
              );
          return filteredColumns.length > 0 ? { ...inst, columns: filteredColumns } : null;
        })
        .filter(Boolean) as typeof dummyInstances
    : dummyInstances;

  const infoInst   = infoAnchor ? dummyInstances.find(i => i.id === infoAnchor.instId) : null;
  const infoColumn = infoInst   ? infoInst.columns[infoAnchor!.idx] : null;

  const btnSx = {
    textTransform: 'none' as const, fontSize: '12px', borderRadius: '7px',
    borderColor: '#e2e8f0', color: '#334155',
    '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' },
  };

  return (
    <>
      {/* Top bar */}
      <Box sx={{ px: 3.5, pt: 2.5, pb: 0, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <TextField
          size="small"
          placeholder="인스턴스, 테이블, 컬럼, 제외사유 검색..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-root': {
              fontSize: '12.5px', bgcolor: '#fff', borderRadius: '8px',
              '& fieldset': { borderColor: '#e2e8f0' },
              '&:hover fieldset': { borderColor: '#93c5fd' },
              '&.Mui-focused fieldset': { borderColor: '#2563eb', borderWidth: '1.5px' },
            },
          }}
        />
        <Button size="small" variant="outlined" onClick={selectAll}   sx={btnSx}>전체 선택</Button>
        <Button size="small" variant="outlined" onClick={deselectAll} sx={btnSx}>전체 선택 해제</Button>
      </Box>

      <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {filteredInstances.length === 0 && (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>검색 결과가 없습니다.</Typography>
          </Box>
        )}
        {filteredInstances.map(inst => {
          const selCount    = selectedDetailItems[inst.id]?.length ?? 0;
          const allSelected = selCount === inst.columns.length;
          const cfg         = dbConfig[inst.dbType];

          return (
            <Box key={inst.id} sx={{
              borderRadius: '12px',
              border: allSelected ? '1.5px solid #2563eb' : '1px solid #e8edf3',
              bgcolor: '#fff',
              boxShadow: allSelected
                ? '0 0 0 3px rgba(37,99,235,0.08), 0 2px 8px rgba(0,0,0,0.06)'
                : '0 1px 4px rgba(0,0,0,0.05)',
              overflow: 'hidden',
              transition: 'all 0.15s',
            }}>

              {/* Instance header */}
              <Box sx={{ px: 2.5, py: 1.75, display: 'flex', alignItems: 'center', gap: 2 }}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={e => { e.stopPropagation(); toggleRootCheckbox(inst.id, inst.columns.length); }}
                  style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb' }}
                />
                <DbBadge dbType={inst.dbType} size={28} />
                <Box sx={{ flex: 1, cursor: 'pointer' }} onClick={() => toggleExpand(inst.id)}>
                  <Typography sx={{ fontSize: '13.5px', color: '#0f172a', fontWeight: 600 }}>
                    {inst.instanceName}
                  </Typography>
                  <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>
                    {inst.databaseName} ·{' '}
                    <Box component="span" sx={{ color: cfg.color, fontFamily: 'monospace', fontSize: '11.5px' }}>
                      {inst.tableName}
                    </Box>
                  </Typography>
                </Box>

                {/* 선택 카운터 */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontSize: '12px', fontWeight: 700, color: selCount > 0 ? '#2563eb' : '#cbd5e1' }}>
                    {selCount}
                  </Typography>
                  <Typography sx={{ fontSize: '12px', color: '#cbd5e1' }}>/ {inst.columns.length}</Typography>
                </Box>

                <Box
                  sx={{ cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
                  onClick={() => toggleExpand(inst.id)}
                >
                  {expandedIds.has(inst.id)
                    ? <ExpandLessIcon sx={{ fontSize: 18 }} />
                    : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                </Box>
              </Box>

              {/* Expanded column list */}
              {expandedIds.has(inst.id) && (
                <Box sx={{ borderTop: '1px solid #f1f5f9' }}>

                  {/* Column list header */}
                  <Box sx={{
                    display: 'flex', alignItems: 'center',
                    px: 2.5, py: 1,
                    bgcolor: '#f8fafc',
                    gap: 2,
                  }}>
                    <Box sx={{ width: 14, flexShrink: 0 }} />
                    {COLUMN_HEADERS.map(({ label, ...rest }) => (
                      <Typography key={label} sx={{
                        fontSize: '10.5px', fontWeight: 700, color: '#64748b',
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        ...('flex' in rest ? { flex: rest.flex } : { width: rest.width, flexShrink: 0 }),
                      }}>
                        {label}
                      </Typography>
                    ))}
                    <Box sx={{ width: 28, flexShrink: 0 }} />
                  </Box>

                  {/* Column rows */}
                  <Box sx={{ px: 2.5, pb: 1.5 }}>
                    {inst.columns.map((col, idx) => {
                      const dtStyle   = getDataTypeStyle(col.dataType);
                      const isChecked = selectedDetailItems[inst.id]?.includes(idx) ?? false;

                      return (
                        <Box key={col.id} sx={{
                          display: 'flex', alignItems: 'center', gap: 2,
                          py: 1, px: 0.5,
                          borderBottom: idx < inst.columns.length - 1 ? '1px solid #f1f5f9' : 'none',
                          bgcolor: idx % 2 === 1 ? '#fafbfd' : 'transparent',
                          borderRadius: '6px',
                          '&:hover': { bgcolor: '#f0f6ff' },
                          transition: 'background 0.1s',
                        }}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={e => { e.stopPropagation(); toggleDetailItem(inst.id, idx); }}
                            style={{ width: 14, height: 14, cursor: 'pointer', accentColor: '#2563eb', flexShrink: 0 }}
                          />

                          {/* 컬럼명 */}
                          <Typography sx={{
                            fontSize: '12.5px', color: '#0f172a', fontWeight: 600,
                            fontFamily: 'monospace', width: 150, flexShrink: 0,
                          }}>
                            {col.columnName}
                          </Typography>

                          {/* 데이터유형 (카테고리 색상) */}
                          <Box sx={{
                            width: 110, flexShrink: 0,
                            px: 1, py: 0.25,
                            bgcolor: dtStyle.bg, color: dtStyle.color,
                            border: `1px solid ${dtStyle.border}`,
                            borderRadius: '5px', display: 'inline-flex', alignItems: 'center',
                          }}>
                            <Typography sx={{ fontSize: '11px', fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {col.dataType}
                            </Typography>
                          </Box>

                          {/* 길이 / 최소 / 최대 */}
                          {[col.length, col.minLength, col.maxLength].map((val, i) => (
                            <Typography key={i} sx={{
                              fontSize: '12px', width: 44, flexShrink: 0, textAlign: 'center',
                              color: val != null ? '#475569' : '#d1d5db',
                              fontWeight: val != null ? 500 : 400,
                            }}>
                              {val ?? '—'}
                            </Typography>
                          ))}

                          {/* 제외사유 */}
                          <Typography sx={{
                            flex: 1, fontSize: '12px', color: '#64748b',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {col.excludeReason}
                          </Typography>

                          <IconButton
                            size="small"
                            onClick={e => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, instId: inst.id, idx }); }}
                            sx={{ color: '#94a3b8', '&:hover': { color: '#2563eb' }, flexShrink: 0 }}
                          >
                            <InfoOutlinedIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      {/* Info popover */}
      <Popover
        open={Boolean(infoAnchor)}
        anchorEl={infoAnchor?.el}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 300, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', p: 2.5, border: '1px solid #f1f5f9' } }}
      >
        {infoColumn && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {[
              { label: '컬럼명',    value: infoColumn.columnName,    mono: true  },
              { label: '데이터유형', value: infoColumn.dataType,      mono: true  },
              { label: '길이',      value: infoColumn.length    != null ? String(infoColumn.length)    : '—', mono: false },
              { label: '최소길이',  value: infoColumn.minLength != null ? String(infoColumn.minLength) : '—', mono: false },
              { label: '최대길이',  value: infoColumn.maxLength != null ? String(infoColumn.maxLength) : '—', mono: false },
              { label: '제외사유',  value: infoColumn.excludeReason, mono: false },
            ].map(({ label, value, mono }) => (
              <Box key={label} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', minWidth: 58, textTransform: 'uppercase', letterSpacing: '0.04em', pt: 0.1 }}>
                  {label}
                </Typography>
                <Typography sx={{ fontSize: '13px', color: '#334155', fontFamily: mono ? 'monospace' : 'inherit', lineHeight: 1.6 }}>
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Popover>
    </>
  );
};

export default WizardStep3;
