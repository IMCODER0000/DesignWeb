import { useState } from 'react';
import {
  Box, Typography, Checkbox, Table, TableHead, TableBody, TableRow, TableCell,
  TableContainer, Chip, InputAdornment, TextField, Button, IconButton, Tooltip,
} from '@mui/material';
import SearchIcon        from '@mui/icons-material/Search';
import StorageIcon       from '@mui/icons-material/Storage';
import AccountTreeIcon   from '@mui/icons-material/AccountTree';
import ArrowBackIcon     from '@mui/icons-material/ArrowBack';
import CheckCircleIcon   from '@mui/icons-material/CheckCircle';
import GppMaybeIcon      from '@mui/icons-material/GppMaybe';
import WarningAmberIcon  from '@mui/icons-material/WarningAmber';
import { useNavigate } from 'react-router-dom';

/* ── 타입 ── */
type StatusKey = 'managed' | 'sensitive' | 'previous';

interface DbItem {
  dbId:     string;
  dbNm:     string;
  instNm:   string;   // 유저명
  dbType:   string;
  statuses: StatusKey[];
}

/* ── 상태 뱃지 설정 ── */
const STATUS_CONFIG: Record<StatusKey, {
  label: string;
  icon:  React.ReactNode;
  iconColor: string;
  bg:    string;
  border: string;
}> = {
  managed:   { label: '관리 대상', icon: <CheckCircleIcon  sx={{ fontSize: 13 }} />, iconColor: '#16a34a', bg: '#dcfce7', border: '#bbf7d0' },
  sensitive: { label: '민감 의심', icon: <GppMaybeIcon     sx={{ fontSize: 13 }} />, iconColor: '#b45309', bg: '#fef9c3', border: '#fde68a' },
  previous:  { label: '이전 결과', icon: <WarningAmberIcon sx={{ fontSize: 13 }} />, iconColor: '#dc2626', bg: '#fee2e2', border: '#fecaca' },
};

/* ── DB 유형 맵 ── */
const DB_TYPE_MAP: Record<string, { label: string }> = {
  '0001': { label: 'Oracle'     },
  '0011': { label: 'MySQL'      },
  '0006': { label: 'SQL Server' },
  '0014': { label: 'PostgreSQL' },
  '0013': { label: 'Tibero'     },
};

/* ── 임시 데이터 (실제 데이터로 교체) ── */
const DB_LIST: DbItem[] = [
  { dbId: 'DB001', dbNm: '통계청1만건',                    instNm: 'dataware', dbType: '0001', statuses: ['managed']              },
  { dbId: 'DB002', dbNm: 'DB_ORACLE2',                     instNm: 'qa',       dbType: '0001', statuses: ['sensitive']             },
  { dbId: 'DB003', dbNm: '프로젝트팀_테스트_정대혁_ORACLE', instNm: 'e2518040', dbType: '0001', statuses: ['previous']             },
  { dbId: 'DB004', dbNm: '유주아_oracle_test',             instNm: 'e2218011', dbType: '0001', statuses: ['managed', 'sensitive']  },
  { dbId: 'DB005', dbNm: 'PROJECT_ORACLE_2518039',         instNm: 'e2518039', dbType: '0001', statuses: ['managed', 'previous']  },
];

const SCHEMA_MAP: Record<string, string[]> = {
  'DB001': ['HR', 'SCOTT', 'SYSTEM', 'SYS', 'USERS', 'EXAMPLE', 'APEX_PUBLIC_USER'],
  'DB002': ['information_schema', 'mysql', 'performance_schema', 'test', 'app_db'],
  'DB003': ['public', 'pg_catalog', 'information_schema', 'app', 'audit', 'reporting'],
  'DB004': ['dbo', 'sys', 'INFORMATION_SCHEMA', 'guest', 'app', 'audit'],
  'DB005': ['SYS', 'SYSTEM', 'HR', 'SCOTT', 'APP', 'AUDIT'],
};

/* ── 공통 스타일 ── */
const headSx = {
  fontSize: '10.5px', fontWeight: 700, color: '#9ca3af',
  textTransform: 'uppercase' as const, letterSpacing: '0.05em',
  bgcolor: '#f9fafb', borderBottom: '1px solid #f3f4f6', py: 1.25,
};

/* ── 상태 아이콘 뱃지 컴포넌트 ── */
const StatusBadge = ({ statusKey }: { statusKey: StatusKey }) => {
  const cfg = STATUS_CONFIG[statusKey];
  return (
    <Tooltip title={cfg.label} placement="top" arrow>
      <Box sx={{
        width: 22, height: 22, borderRadius: '50%',
        bgcolor: cfg.bg, border: `1px solid ${cfg.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: cfg.iconColor, cursor: 'default', flexShrink: 0,
      }}>
        {cfg.icon}
      </Box>
    </Tooltip>
  );
};

/* ── 상태 범례 ── */
const StatusLegend = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, bgcolor: '#f9fafb', borderBottom: '1px solid #f3f4f6', flexWrap: 'wrap' }}>
    {(Object.entries(STATUS_CONFIG) as [StatusKey, typeof STATUS_CONFIG[StatusKey]][]).map(([key, cfg]) => (
      <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{
          width: 16, height: 16, borderRadius: '50%',
          bgcolor: cfg.bg, border: `1px solid ${cfg.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: cfg.iconColor,
        }}>
          {/* 범례용 아이콘: fontSize 강제 지정 */}
          {key === 'managed'   && <CheckCircleIcon  sx={{ fontSize: 11 }} />}
          {key === 'sensitive' && <GppMaybeIcon     sx={{ fontSize: 11 }} />}
          {key === 'previous'  && <WarningAmberIcon sx={{ fontSize: 11 }} />}
        </Box>
        <Typography sx={{ fontSize: '10px', color: '#6b7280' }}>{cfg.label}</Typography>
      </Box>
    ))}
  </Box>
);

/* ════════════════════════════════════════════ */
const InstanceSchemaSplit = () => {
  const navigate = useNavigate();
  const [dbSearch,       setDbSearch]       = useState('');
  const [schemaSearch,   setSchemaSearch]   = useState('');
  const [selectedDb,     setSelectedDb]     = useState<string>(DB_LIST[0].dbId);
  const [checkedDbs,     setCheckedDbs]     = useState<Set<string>>(new Set());
  const [checkedSchemas, setCheckedSchemas] = useState<Record<string, Set<string>>>({});

  /* 필터 */
  const filteredDbs = dbSearch.trim()
    ? DB_LIST.filter(d =>
        d.dbNm.toLowerCase().includes(dbSearch.toLowerCase()) ||
        d.instNm.toLowerCase().includes(dbSearch.toLowerCase()) ||
        (DB_TYPE_MAP[d.dbType]?.label ?? '').toLowerCase().includes(dbSearch.toLowerCase())
      )
    : DB_LIST;

  const schemas         = SCHEMA_MAP[selectedDb] ?? [];
  const filteredSchemas = schemaSearch.trim()
    ? schemas.filter(s => s.toLowerCase().includes(schemaSearch.toLowerCase()))
    : schemas;

  const selectedDbItem = DB_LIST.find(d => d.dbId === selectedDb);

  /* DB 체크박스 */
  const allDbChecked  = filteredDbs.length > 0 && filteredDbs.every(d => checkedDbs.has(d.dbId));
  const someDbChecked = filteredDbs.some(d => checkedDbs.has(d.dbId)) && !allDbChecked;
  const toggleDb      = (id: string) =>
    setCheckedDbs(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAllDb   = () =>
    setCheckedDbs(allDbChecked ? new Set() : new Set(filteredDbs.map(d => d.dbId)));

  /* 스키마 체크박스 */
  const curSchemas     = checkedSchemas[selectedDb] ?? new Set<string>();
  const allSchChecked  = filteredSchemas.length > 0 && filteredSchemas.every(s => curSchemas.has(s));
  const someSchChecked = filteredSchemas.some(s => curSchemas.has(s)) && !allSchChecked;
  const toggleSchema   = (s: string) =>
    setCheckedSchemas(prev => {
      const cur = new Set(prev[selectedDb] ?? []);
      cur.has(s) ? cur.delete(s) : cur.add(s);
      return { ...prev, [selectedDb]: cur };
    });
  const toggleAllSchema = () =>
    setCheckedSchemas(prev => ({ ...prev, [selectedDb]: allSchChecked ? new Set() : new Set(filteredSchemas) }));

  const resetAll = () => { setCheckedDbs(new Set()); setCheckedSchemas({}); };

  const totalDbChecked     = checkedDbs.size;
  const totalSchemaChecked = Object.values(checkedSchemas).reduce((sum, s) => sum + s.size, 0);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f8fafc' }}>

      {/* 헤더 */}
      <Box sx={{ flexShrink: 0, bgcolor: '#fff', px: 3, py: 2, borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton size="small" onClick={() => navigate(-1)} sx={{ color: '#6b7280', '&:hover': { bgcolor: '#f3f4f6' } }}>
          <ArrowBackIcon sx={{ fontSize: 18 }} />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>인스턴스 &amp; 스키마 분할 선택</Typography>
        </Box>
        {(totalDbChecked > 0 || totalSchemaChecked > 0) && (
          <Button variant="outlined" size="small" onClick={resetAll}
            sx={{ minWidth: 0, height: 28, px: 1.5, fontSize: '11px', fontWeight: 500, textTransform: 'none', color: '#6b7280', borderColor: '#d1d5db', borderRadius: '6px', '&:hover': { color: '#374151', borderColor: '#9ca3af', bgcolor: '#f3f4f6' } }}>
            전체 초기화
          </Button>
        )}
      </Box>

      {/* 선택 요약 배지 */}
      <Box sx={{ flexShrink: 0, px: 3, py: 1.5, bgcolor: '#fff', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <StorageIcon sx={{ fontSize: 14, color: '#6b7280' }} />
          <Typography sx={{ fontSize: '12px', color: '#374151' }}>인스턴스 <strong>{totalDbChecked}</strong>개 선택</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <AccountTreeIcon sx={{ fontSize: 14, color: '#6b7280' }} />
          <Typography sx={{ fontSize: '12px', color: '#374151' }}>스키마 <strong>{totalSchemaChecked}</strong>개 선택</Typography>
        </Box>
      </Box>

      {/* 분할 본문 */}
      <Box sx={{ flex: 1, display: 'flex', minHeight: 0, p: 2.5, gap: 2 }}>

        {/* ── 왼쪽: 인스턴스 ── */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, bgcolor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          {/* 패널 헤더 */}
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#fafafa' }}>
            <StorageIcon sx={{ fontSize: 15, color: '#6b7280' }} />
            <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#374151', flex: 1 }}>DB 인스턴스</Typography>
            <Typography sx={{ fontSize: '11px', color: '#9ca3af' }}>{DB_LIST.length}개</Typography>
          </Box>

          {/* 상태 범례 */}
          <StatusLegend />

          {/* 검색 */}
          <Box sx={{ px: 1.5, py: 1, borderBottom: '1px solid #f3f4f6' }}>
            <TextField size="small" fullWidth placeholder="인스턴스 검색..." value={dbSearch} onChange={e => setDbSearch(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14, color: '#9ca3af' }} /></InputAdornment> }}
              sx={{ '& .MuiOutlinedInput-root': { fontSize: '12px', bgcolor: '#fff', borderRadius: '7px', '& fieldset': { borderColor: '#e5e7eb' }, '&:hover fieldset': { borderColor: '#d1d5db' }, '&.Mui-focused fieldset': { borderColor: '#6b7280', borderWidth: '1.5px' } } }} />
          </Box>

          {/* 리스트 */}
          <TableContainer sx={{ flex: 1, overflowY: 'auto' }}>
            <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', width: '100%' }}>
              {/* checkbox 36 | 유형 chip 56 | 이름+상태 auto */}
              <colgroup>
                <col style={{ width: 36 }} />
                <col style={{ width: 56 }} />
                <col />
              </colgroup>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ ...headSx, pl: 1.5 }}>
                    <Checkbox size="small" checked={allDbChecked} indeterminate={someDbChecked} onChange={toggleAllDb}
                      sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked,&.MuiCheckbox-indeterminate': { color: '#6b7280' } }} />
                  </TableCell>
                  <TableCell sx={headSx}>유형</TableCell>
                  <TableCell sx={headSx}>DB명 / 유저</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDbs.map((item, idx) => {
                  const isChecked = checkedDbs.has(item.dbId);
                  const isActive  = selectedDb === item.dbId;
                  const info      = DB_TYPE_MAP[item.dbType];
                  return (
                    <TableRow key={item.dbId}
                      onClick={() => setSelectedDb(item.dbId)}
                      sx={{
                        cursor: 'pointer',
                        bgcolor: isActive ? '#eff6ff' : isChecked ? '#f9fafb' : idx % 2 === 0 ? '#fff' : '#fcfcfd',
                        '& td': { borderBottom: idx === filteredDbs.length - 1 ? 'none' : '1px solid #f3f4f6' },
                        '&:hover td': { bgcolor: isActive ? '#dbeafe' : '#f3f4f6' },
                        transition: 'background 0.1s',
                      }}>

                      {/* 체크박스 */}
                      <TableCell padding="checkbox"
                        sx={{ pl: 1.5, py: 1, borderLeft: `2.5px solid ${isActive ? '#2563eb' : isChecked ? '#9ca3af' : 'transparent'}` }}
                        onClick={e => e.stopPropagation()}>
                        <Checkbox size="small" checked={isChecked} onChange={() => toggleDb(item.dbId)}
                          sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked': { color: '#6b7280' } }} />
                      </TableCell>

                      {/* DB 유형 칩 */}
                      <TableCell sx={{ py: 1, pr: 0.5 }}>
                        <Chip
                          label={info?.label ?? item.dbType}
                          size="small"
                          sx={{
                            fontSize: '9.5px', fontWeight: 700, height: 18,
                            bgcolor: '#f3f4f6', color: '#374151',
                            border: '1px solid #e5e7eb', borderRadius: '4px',
                            '& .MuiChip-label': { px: 0.75 },
                          }}
                        />
                      </TableCell>

                      {/* DB명 + 유저 + 상태 뱃지 */}
                      <TableCell sx={{ py: 0.875, pr: 1.25 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>

                          {/* 이름 + 유저 (좌측 flex grow, 줄임표 처리) */}
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{
                              fontSize: '12px', fontWeight: isActive ? 700 : 600,
                              color: isActive ? '#1d4ed8' : '#111827',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                              lineHeight: 1.4,
                            }}>
                              {item.dbNm}
                            </Typography>
                            <Typography sx={{
                              fontSize: '10.5px', color: '#9ca3af',
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                              lineHeight: 1.4,
                            }}>
                              유저: {item.instNm}
                            </Typography>
                          </Box>

                          {/* 상태 아이콘 뱃지 (우측 고정) */}
                          {item.statuses.length > 0 && (
                            <Box sx={{ display: 'flex', gap: 0.4, flexShrink: 0 }}>
                              {item.statuses.map(s => (
                                <StatusBadge key={s} statusKey={s} />
                              ))}
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* ── 오른쪽: 스키마 ── */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, bgcolor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          {/* 패널 헤더 */}
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#fafafa' }}>
            <AccountTreeIcon sx={{ fontSize: 15, color: '#6b7280' }} />
            <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#374151', flex: 1 }}>
              스키마
              {selectedDbItem && (
                <Box component="span" sx={{ ml: 1, fontSize: '11px', fontWeight: 400, color: '#9ca3af' }}>
                  — {selectedDbItem.dbNm}
                </Box>
              )}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: '#9ca3af' }}>{schemas.length}개</Typography>
          </Box>
          {/* 검색 */}
          <Box sx={{ px: 1.5, py: 1, borderBottom: '1px solid #f3f4f6' }}>
            <TextField size="small" fullWidth placeholder="스키마 검색..." value={schemaSearch} onChange={e => setSchemaSearch(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14, color: '#9ca3af' }} /></InputAdornment> }}
              sx={{ '& .MuiOutlinedInput-root': { fontSize: '12px', bgcolor: '#fff', borderRadius: '7px', '& fieldset': { borderColor: '#e5e7eb' }, '&:hover fieldset': { borderColor: '#d1d5db' }, '&.Mui-focused fieldset': { borderColor: '#6b7280', borderWidth: '1.5px' } } }} />
          </Box>
          {/* 리스트 */}
          <TableContainer sx={{ flex: 1, overflowY: 'auto' }}>
            <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', width: '100%' }}>
              <colgroup><col style={{ width: 36 }} /><col /></colgroup>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ ...headSx, pl: 1.5 }}>
                    <Checkbox size="small" checked={allSchChecked} indeterminate={someSchChecked} onChange={toggleAllSchema}
                      sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked,&.MuiCheckbox-indeterminate': { color: '#6b7280' } }} />
                  </TableCell>
                  <TableCell sx={headSx}>스키마명</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSchemas.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} sx={{ textAlign: 'center', py: 4, color: '#9ca3af', fontSize: '12px', border: 'none' }}>
                      검색 결과가 없습니다.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSchemas.map((schema, idx) => {
                    const isSel = curSchemas.has(schema);
                    return (
                      <TableRow key={schema} onClick={() => toggleSchema(schema)}
                        sx={{ cursor: 'pointer', bgcolor: isSel ? '#f3f4f6' : idx % 2 === 0 ? '#fff' : '#fcfcfd', '& td': { borderBottom: idx === filteredSchemas.length - 1 ? 'none' : '1px solid #f3f4f6' }, '&:hover td': { bgcolor: '#f3f4f6' } }}>
                        <TableCell padding="checkbox" sx={{ pl: 1.5, borderLeft: `2px solid ${isSel ? '#9ca3af' : 'transparent'}`, py: 0.75 }} onClick={e => e.stopPropagation()}>
                          <Checkbox size="small" checked={isSel} onChange={() => toggleSchema(schema)}
                            sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked': { color: '#6b7280' } }} />
                        </TableCell>
                        <TableCell sx={{ py: 0.75 }}>
                          <Typography sx={{ fontSize: '12.5px', fontWeight: isSel ? 600 : 400, color: isSel ? '#111827' : '#4b5563' }}>
                            {schema}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>
    </Box>
  );
};

export default InstanceSchemaSplit;
