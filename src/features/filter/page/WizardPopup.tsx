import { useState } from 'react';
import { Box, Slide, Typography, Button, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import StorageIcon from '@mui/icons-material/Storage';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import SearchIcon from '@mui/icons-material/Search';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Checkbox, Table, TableHead, TableBody, TableRow, TableCell,
  TableContainer, Chip, InputAdornment, TextField,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

/* ── 임시 데이터 ── */
interface WizardDbItem {
  dbId: string;
  dbNm: string;
  instNm: string;
  dbType: string;
}

const DB_TYPE_MAP: Record<string, { label: string }> = {
  '0001': { label: 'Oracle' },
  '0011': { label: 'MySQL' },
  '0006': { label: 'SQL Server' },
  '0014': { label: 'PostgreSQL' },
  '0013': { label: 'Tibero' },
};

const MOCK_ITEMS: WizardDbItem[] = [
  { dbId: 'DB001', dbNm: '운영 Oracle DB',    instNm: 'ora-prod-01',     dbType: '0001' },
  { dbId: 'DB002', dbNm: '개발 MySQL DB',     instNm: 'mysql-dev-01',    dbType: '0011' },
  { dbId: 'DB003', dbNm: '분석 PostgreSQL',   instNm: 'pg-analytics-01', dbType: '0014' },
  { dbId: 'DB004', dbNm: '백업 SQL Server',   instNm: 'mssql-backup-01', dbType: '0006' },
  { dbId: 'DB005', dbNm: 'Tibero ERP DB',     instNm: 'tibero-erp-01',   dbType: '0013' },
  { dbId: 'DB006', dbNm: '통계 PostgreSQL',   instNm: 'pg-stats-02',     dbType: '0014' },
  { dbId: 'DB007', dbNm: '테스트 Oracle',     instNm: 'ora-test-01',     dbType: '0001' },
];

const MOCK_SCHEMAS: Record<string, string[]> = {
  'DB001': ['HR', 'SCOTT', 'SYSTEM', 'SYS', 'USERS', 'EXAMPLE', 'APEX_PUBLIC_USER'],
  'DB002': ['information_schema', 'mysql', 'performance_schema', 'test', 'app_db', 'analytics'],
  'DB003': ['public', 'pg_catalog', 'information_schema', 'app', 'audit', 'reporting'],
  'DB004': ['dbo', 'sys', 'INFORMATION_SCHEMA', 'guest', 'app', 'audit'],
  'DB005': ['SYS', 'SYSTEM', 'HR', 'SCOTT', 'APP', 'AUDIT'],
  'DB006': ['public', 'analytics', 'reporting', 'staging', 'archive'],
  'DB007': ['HR', 'SCOTT', 'TEST', 'DEV', 'SYS'],
};

const getSchemas = (dbId: string) => MOCK_SCHEMAS[dbId] ?? ['DEFAULT', 'PUBLIC'];

const STEP_META = [
  { title: '실행 설정' },
  { title: '인스턴스 선택' },
  { title: '제외대상 필터' },
  { title: '검출패턴 선택' },
  { title: '실행 요약' },
];
const CURRENT_STEP = 1;

/* ── 화살표 스텝 배너 ── */
const ARROW_STEPS = [
  { icon: StorageIcon,     label: 'DB 인스턴스', sub: '연결 인스턴스 선택' },
  { icon: AccountTreeIcon, label: '스키마 선택',  sub: '검출 대상 스키마 지정' },
];

const ArrowSteps = ({ activeStep, counts }: { activeStep: number; counts: number[] }) => (
  <Box sx={{ display: 'flex', height: 44, mb: 2.5 }}>
    {ARROW_STEPS.map((step, idx) => {
      const Icon     = step.icon;
      const isActive = idx === activeStep;
      const isDone   = idx < activeStep;
      const isFirst  = idx === 0;
      const isLast   = idx === ARROW_STEPS.length - 1;
      const bg       = isActive ? '#374151' : isDone ? '#6b7280' : '#e5e7eb';
      const fg       = isActive || isDone ? '#fff' : '#9ca3af';
      const clipL    = isFirst ? '0' : '18px';
      const clipR    = isLast  ? '0' : '18px';
      const clipPath = `polygon(${clipL} 0%,calc(100% - ${clipR}) 0%,100% 50%,calc(100% - ${clipR}) 100%,${clipL} 100%${isFirst ? '' : `,0% 100%,${clipL} 50%,0% 0%`})`;
      return (
        <Box key={idx} sx={{ flex: 1, clipPath, bgcolor: bg, display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 1, ml: isFirst ? 0 : '-1px',
          pl: isFirst ? 0 : 3, pr: isLast ? 0 : 3 }}>
          <Icon sx={{ fontSize: 15, color: fg, flexShrink: 0 }} />
          <Box>
            <Typography sx={{ fontSize: '12px', fontWeight: 600, color: fg, lineHeight: 1.3 }}>{step.label}</Typography>
            <Typography sx={{ fontSize: '10px', color: isActive || isDone ? 'rgba(255,255,255,0.65)' : '#c3cdd6', lineHeight: 1.3 }}>
              {counts[idx] > 0 ? `${counts[idx]}개 선택됨` : step.sub}
            </Typography>
          </Box>
        </Box>
      );
    })}
  </Box>
);

/* ── 팝업 내 Step2 콘텐츠 ── */
const Step2Content = () => {
  const [searchQuery,      setSearchQuery]      = useState('');
  const [selectedDbIds,    setSelectedDbIds]    = useState<Set<string>>(new Set());
  const [activeDbId,       setActiveDbId]       = useState<string | null>(null);
  const [confirmedSchemas, setConfirmedSchemas] = useState<Record<string, Set<string>>>({});

  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? MOCK_ITEMS.filter(i =>
        i.dbNm.toLowerCase().includes(q) ||
        i.instNm.toLowerCase().includes(q) ||
        (DB_TYPE_MAP[i.dbType]?.label ?? '').toLowerCase().includes(q)
      )
    : MOCK_ITEMS;

  const allDbSelected  = filtered.length > 0 && filtered.every(i => selectedDbIds.has(i.dbId));
  const someDbSelected = filtered.some(i => selectedDbIds.has(i.dbId)) && !allDbSelected;

  const toggleDb = (id: string) =>
    setSelectedDbIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAllDb = () =>
    setSelectedDbIds(allDbSelected ? new Set() : new Set(filtered.map(i => i.dbId)));
  const resetAll = () => { setSelectedDbIds(new Set()); setConfirmedSchemas({}); };

  const activeItem    = MOCK_ITEMS.find(i => i.dbId === activeDbId);
  const schemas       = activeDbId ? getSchemas(activeDbId) : [];
  const activeSchemas = activeDbId ? (confirmedSchemas[activeDbId] ?? new Set<string>()) : new Set<string>();
  const allSchema     = schemas.length > 0 && schemas.every(s => activeSchemas.has(s));
  const someSchema    = schemas.some(s => activeSchemas.has(s)) && !allSchema;

  const toggleSchema = (schema: string) =>
    setConfirmedSchemas(prev => {
      const cur = new Set(prev[activeDbId!] ?? []);
      cur.has(schema) ? cur.delete(schema) : cur.add(schema);
      return { ...prev, [activeDbId!]: cur };
    });
  const toggleAllSchema = () =>
    setConfirmedSchemas(prev => ({ ...prev, [activeDbId!]: allSchema ? new Set() : new Set(schemas) }));
  const resetSchemas = () =>
    setConfirmedSchemas(prev => ({ ...prev, [activeDbId!]: new Set() }));

  const totalSelectedSchemas = Object.values(confirmedSchemas).reduce((sum, s) => sum + s.size, 0);

  const headSx = {
    fontSize: '10.5px', fontWeight: 700, color: '#9ca3af',
    textTransform: 'uppercase' as const, letterSpacing: '0.05em',
    bgcolor: '#f9fafb', borderBottom: '1px solid #f3f4f6', py: 1.25,
  };
  const resetBtnSx = {
    minWidth: 0, height: 22, px: 1, fontSize: '10.5px', fontWeight: 500,
    textTransform: 'none' as const, color: '#6b7280', borderColor: '#d1d5db',
    borderRadius: '5px', lineHeight: 1,
    '&:hover': { color: '#374151', borderColor: '#9ca3af', bgcolor: '#f3f4f6' },
  };

  return (
    <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <ArrowSteps activeStep={activeDbId ? 1 : 0} counts={[selectedDbIds.size, totalSelectedSchemas]} />
      <TextField
        size="small" fullWidth placeholder="DB명, 인스턴스명, DB 유형 검색..."
        value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: '#9ca3af' }} /></InputAdornment> }}
        sx={{ mb: 2, '& .MuiOutlinedInput-root': { fontSize: '13px', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: '#e5e7eb' }, '&:hover fieldset': { borderColor: '#d1d5db' }, '&.Mui-focused fieldset': { borderColor: '#6b7280', borderWidth: '1.5px' } } }}
      />
      {filtered.length === 0 && (
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>검색 결과가 없습니다.</Typography>
        </Box>
      )}
      {filtered.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, flex: 1, minHeight: 0 }}>
          {/* 왼쪽: 인스턴스 */}
          <Box sx={{ width: activeDbId ? '45%' : '100%', flexShrink: 0, transition: 'width 0.3s ease', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mb: 0.75, minHeight: 24 }}>
              {selectedDbIds.size > 0 && <Button variant="outlined" size="small" onClick={resetAll} sx={resetBtnSx}>선택 초기화</Button>}
            </Box>
            <TableContainer sx={{ borderRadius: '10px', border: '1px solid #e5e7eb', flex: 1, overflowX: 'hidden', overflowY: 'auto' }}>
              <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', width: '100%' }}>
                <colgroup><col style={{ width: 40 }} /><col style={{ width: 90 }} /><col /></colgroup>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ ...headSx, pl: 1.5 }}>
                      <Checkbox size="small" checked={allDbSelected} indeterminate={someDbSelected} onChange={toggleAllDb}
                        sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked,&.MuiCheckbox-indeterminate': { color: '#6b7280' } }} />
                    </TableCell>
                    <TableCell sx={headSx}>DB 유형</TableCell>
                    <TableCell sx={headSx}>DB명 / 인스턴스</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((item, idx) => {
                    const isSelected = selectedDbIds.has(item.dbId);
                    const isActive   = activeDbId === item.dbId;
                    const label      = DB_TYPE_MAP[item.dbType]?.label ?? item.dbType;
                    const schCnt     = confirmedSchemas[item.dbId]?.size ?? 0;
                    return (
                      <TableRow key={item.dbId}
                        onClick={() => isActive ? setActiveDbId(null) : setActiveDbId(item.dbId)}
                        sx={{ cursor: 'pointer', bgcolor: isActive ? '#f3f4f6' : isSelected ? '#f9fafb' : idx % 2 === 0 ? '#fff' : '#fcfcfd', '& td': { borderBottom: idx === filtered.length - 1 ? 'none' : '1px solid #f3f4f6' }, '&:hover td': { bgcolor: '#f3f4f6' }, transition: 'background 0.1s' }}>
                        <TableCell padding="checkbox" sx={{ pl: 1.5, borderLeft: `2px solid ${isActive || isSelected ? '#9ca3af' : 'transparent'}`, py: 0.75 }} onClick={e => e.stopPropagation()}>
                          <Checkbox size="small" checked={isSelected} onChange={() => toggleDb(item.dbId)}
                            sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked': { color: '#6b7280' } }} />
                        </TableCell>
                        <TableCell sx={{ py: 0.75 }}>
                          <Chip label={label} size="small" sx={{ fontSize: '10px', fontWeight: 600, height: 18, bgcolor: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '4px', '& .MuiChip-label': { px: 0.75 } }} />
                        </TableCell>
                        <TableCell sx={{ py: 0.75, pr: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.dbNm}</Typography>
                              <Typography sx={{ fontSize: '11px', color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.instNm}</Typography>
                            </Box>
                            {schCnt > 0 && <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', flexShrink: 0 }}>{schCnt}</Typography>}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* 오른쪽: 스키마 */}
          <Box sx={{ flex: 1, minWidth: 0, display: activeDbId ? 'flex' : 'none', flexDirection: 'column' }}>
            {activeItem && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.75, minHeight: 24 }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeItem.dbNm}</Typography>
                  </Box>
                  {activeSchemas.size > 0 && <Button variant="outlined" size="small" onClick={resetSchemas} sx={{ ...resetBtnSx, mr: 0.75 }}>선택 초기화</Button>}
                  <IconButton size="small" onClick={() => setActiveDbId(null)} sx={{ p: 0.5, color: '#9ca3af', '&:hover': { color: '#374151', bgcolor: '#f3f4f6' } }}>
                    <CloseIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Box>
                <TableContainer sx={{ borderRadius: '10px', border: '1px solid #e5e7eb', flex: 1, overflowX: 'hidden', overflowY: 'auto' }}>
                  <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', width: '100%' }}>
                    <colgroup><col style={{ width: 40 }} /><col /></colgroup>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox" sx={{ ...headSx, pl: 1.5 }}>
                          <Checkbox size="small" checked={allSchema} indeterminate={someSchema} onChange={toggleAllSchema}
                            sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked,&.MuiCheckbox-indeterminate': { color: '#6b7280' } }} />
                        </TableCell>
                        <TableCell sx={headSx}>스키마명</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {schemas.map((schema, idx) => {
                        const isSel = activeSchemas.has(schema);
                        return (
                          <TableRow key={schema} onClick={() => toggleSchema(schema)}
                            sx={{ cursor: 'pointer', bgcolor: isSel ? '#f3f4f6' : idx % 2 === 0 ? '#fff' : '#fcfcfd', '& td': { borderBottom: idx === schemas.length - 1 ? 'none' : '1px solid #f3f4f6' }, '&:hover td': { bgcolor: '#f3f4f6' } }}>
                            <TableCell padding="checkbox" sx={{ pl: 1.5, borderLeft: `2px solid ${isSel ? '#9ca3af' : 'transparent'}`, py: 0.75 }} onClick={e => e.stopPropagation()}>
                              <Checkbox size="small" checked={isSel} onChange={() => toggleSchema(schema)}
                                sx={{ p: 0.5, color: '#d1d5db', '&.Mui-checked': { color: '#6b7280' } }} />
                            </TableCell>
                            <TableCell sx={{ py: 0.75 }}>
                              <Typography sx={{ fontSize: '12.5px', fontWeight: isSel ? 600 : 400, color: isSel ? '#111827' : '#4b5563' }}>{schema}</Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                  <Button variant="outlined" size="small" onClick={() => setActiveDbId(null)} sx={{ ...resetBtnSx, height: 30, px: 2 }}>닫기</Button>
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
};

/* ── 팝업 컴포넌트 ── */
interface WizardPopupProps {
  open: boolean;
  onClose: () => void;
}

const WizardPopup = ({ open, onClose }: WizardPopupProps) => (
  <Slide direction="up" in={open} mountOnEnter unmountOnExit timeout={380}>
    <Box sx={{ position: 'fixed', inset: 0, zIndex: 1200, display: 'flex', flexDirection: 'column' }}>
      {/* Backdrop */}
      <Box onClick={onClose} sx={{ flex: 1, bgcolor: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)', cursor: 'pointer' }} />

      {/* Popup body */}
      <Box sx={{ height: '96vh', bgcolor: '#f8fafc', borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 -16px 60px rgba(0,0,0,0.16), 0 -2px 12px rgba(0,0,0,0.06)' }}>
        {/* Drag handle */}
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5, pb: 1, bgcolor: '#fff', flexShrink: 0 }}>
          <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: '#dde3ed' }} />
        </Box>

        {/* 수평 스텝 트래커 */}
        <Box sx={{ flexShrink: 0, bgcolor: '#fff', px: 3.5, py: 4, borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center' }}>
          {STEP_META.flatMap((step, idx) => {
            const isDone   = idx < CURRENT_STEP;
            const isActive = idx === CURRENT_STEP;
            const node = (
              <Box key={`step-${idx}`} sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'default', flexShrink: 0 }}>
                <Box sx={{ width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: isDone || isActive ? '#2563eb' : '#f1f5f9', transition: 'background-color 0.2s' }}>
                  {isDone
                    ? <CheckIcon sx={{ fontSize: 13, color: '#fff' }} />
                    : <Typography sx={{ fontSize: '11px', fontWeight: 700, color: isActive ? '#fff' : '#94a3b8' }}>{idx + 1}</Typography>
                  }
                </Box>
                <Typography sx={{ fontSize: '12.5px', fontWeight: isActive ? 600 : isDone ? 500 : 400, color: isActive ? '#0f172a' : isDone ? '#475569' : '#94a3b8', whiteSpace: 'nowrap' }}>
                  {step.title}
                </Typography>
              </Box>
            );
            if (idx < STEP_META.length - 1) {
              return [node, <Box key={`line-${idx}`} sx={{ flex: 1, height: 1.5, mx: 1.5, borderRadius: 1, bgcolor: idx < CURRENT_STEP ? '#2563eb' : '#e2e8f0', minWidth: 20 }} />];
            }
            return [node];
          })}
          <IconButton onClick={onClose} size="small" sx={{ ml: 2, flexShrink: 0, color: '#64748b', bgcolor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', width: 40, height: 40, '&:hover': { bgcolor: '#e2e8f0', color: '#0f172a' } }}>
            <CloseIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </Box>

        {/* 본문 */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#f8fafc' }}>
          <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
            <Step2Content />
          </Box>

          {/* 푸터 */}
          <Box sx={{ flexShrink: 0, bgcolor: '#fff', borderTop: '1px solid #f1f5f9', px: 3.5, py: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
              {STEP_META.map((_, idx) => (
                <Box key={idx} sx={{ height: 3, borderRadius: 2, width: idx === CURRENT_STEP ? 24 : 8, bgcolor: idx <= CURRENT_STEP ? '#2563eb' : '#e2e8f0', opacity: idx > CURRENT_STEP ? 0.4 : 1, transition: 'all 0.3s ease' }} />
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button variant="outlined" sx={{ px: 3, height: 40, borderRadius: '10px', fontSize: '13.5px', fontWeight: 600, textTransform: 'none', borderColor: '#e2e8f0', color: '#334155', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>
                이전
              </Button>
              <Button variant="contained" sx={{ px: 3.5, height: 40, borderRadius: '10px', fontSize: '13.5px', fontWeight: 600, textTransform: 'none', bgcolor: '#2563eb', boxShadow: '0 2px 8px rgba(37,99,235,0.25)', '&:hover': { bgcolor: '#1d4ed8' } }}>
                다음 단계 →
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  </Slide>
);

/* ── 페이지 (팝업 트리거) ── */
const WizardPopupPage = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f8fafc' }}>
      <Box sx={{ flexShrink: 0, bgcolor: '#fff', px: 3, py: 2, borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton size="small" onClick={() => navigate(-1)} sx={{ color: '#6b7280', '&:hover': { bgcolor: '#f3f4f6' } }}>
          <ArrowBackIcon sx={{ fontSize: 18 }} />
        </IconButton>
        <Box>
          <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>인스턴스 선택 팝업</Typography>
          <Typography sx={{ fontSize: '12px', color: '#9ca3af', lineHeight: 1.3 }}>WizardPopup — 임시 데이터</Typography>
        </Box>
      </Box>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2 }}>
        <Typography sx={{ fontSize: '14px', color: '#6b7280' }}>아래 버튼을 클릭하면 슬라이드업 팝업이 열립니다.</Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => setOpen(true)}
          sx={{ px: 5, height: 52, borderRadius: '14px', fontSize: '15px', fontWeight: 700, textTransform: 'none', bgcolor: '#2563eb', boxShadow: '0 4px 14px rgba(37,99,235,0.35)', '&:hover': { bgcolor: '#1d4ed8' } }}
        >
          팝업 열기
        </Button>
      </Box>
      <WizardPopup open={open} onClose={() => setOpen(false)} />
    </Box>
  );
};

export default WizardPopupPage;
