import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Card,
  CardContent,
  Chip,
  Popover,
  Menu,
  MenuItem,
  Button,
  IconButton,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import WizardSidebar from './WizardSidebar';

type DbType = 'oracle' | 'mysql' | 'mssql' | 'postgresql' | 'tibero';

interface FilterItem {
  id: number;
  filterTarget: string;
  filterItem: string;
  filterValue: string;
  minValue: string;
  maxValue: string;
  excludeReason: string;
  usageStatus: '사용' | '미사용';
}

interface DbInstance {
  id: number;
  instanceName: string;
  databaseName: string;
  dbType: DbType;
  filters: FilterItem[];
}

const dbConfig: Record<DbType, { bg: string; color: string; label: string; border: string }> = {
  oracle:     { bg: '#f5e6d3', color: '#c74d12', label: 'ORA', border: '#e8a87c' },
  mysql:      { bg: '#e3f0fb', color: '#1a6fa8', label: 'MY',  border: '#7eb8e0' },
  mssql:      { bg: '#dce8f8', color: '#1c4e9e', label: 'SQL', border: '#7da8dd' },
  postgresql: { bg: '#e6edf7', color: '#336791', label: 'PG',  border: '#7fa8c9' },
  tibero:     { bg: '#eee6f5', color: '#6c3aad', label: 'TIB', border: '#b48dd4' },
};

const dummyInstances: DbInstance[] = [
  {
    id: 1, instanceName: 'PROD-DB-01', databaseName: 'ORCL', dbType: 'oracle',
    filters: [
      { id: 1, filterTarget: '주민등록번호', filterItem: '개인식별정보', filterValue: '123456-1234567',      minValue: '',         maxValue: '',        excludeReason: '개인정보보호법 민감정보',   usageStatus: '사용'  },
      { id: 2, filterTarget: '신용카드번호', filterItem: '금융정보',     filterValue: '1234-5678-9012-3456', minValue: '',         maxValue: '',        excludeReason: '전자금융거래법 보호대상',   usageStatus: '사용'  },
      { id: 3, filterTarget: '법인등록번호', filterItem: '사업자정보',   filterValue: '123456-1234567',      minValue: '',         maxValue: '',        excludeReason: '상법 보호대상',            usageStatus: '미사용'},
      { id: 4, filterTarget: '음성정보',     filterItem: '생체정보',     filterValue: 'VOICE_PRINT_DATA',    minValue: '',         maxValue: '',        excludeReason: '생체정보보호법 음성',       usageStatus: '사용'  },
    ],
  },
  {
    id: 2, instanceName: 'DEV-MYSQL-01', databaseName: 'dev_app', dbType: 'mysql',
    filters: [
      { id: 1, filterTarget: '여권번호', filterItem: '여권정보',     filterValue: 'M12345678',         minValue: '',         maxValue: '',        excludeReason: '여권법 보호대상',           usageStatus: '미사용'},
      { id: 2, filterTarget: '계좌번호', filterItem: '금융정보',     filterValue: '123-456789-01-234', minValue: '0',        maxValue: '',        excludeReason: '금융실명법 보호대상',       usageStatus: '미사용'},
      { id: 3, filterTarget: '생년월일', filterItem: '개인식별정보', filterValue: '19900101',          minValue: '19000101', maxValue: '20991231',excludeReason: '개인정보보호법 생년월일',   usageStatus: '사용'  },
    ],
  },
  {
    id: 3, instanceName: 'STAGE-MSSQL', databaseName: 'StageDB', dbType: 'mssql',
    filters: [
      { id: 1, filterTarget: '운전면허번호', filterItem: '면허정보', filterValue: '12-34-567890',  minValue: '', maxValue: '', excludeReason: '도로교통법 개인정보',       usageStatus: '사용'  },
      { id: 2, filterTarget: '휴대폰번호',   filterItem: '통신정보', filterValue: '010-1234-5678', minValue: '', maxValue: '', excludeReason: '통신비밀보호법 보호대상',   usageStatus: '사용'  },
      { id: 3, filterTarget: '건강보험번호', filterItem: '의료정보', filterValue: '1234567890',    minValue: '', maxValue: '', excludeReason: '의료법 보호대상',           usageStatus: '미사용'},
    ],
  },
  {
    id: 4, instanceName: 'DATA-PG-MAIN', databaseName: 'datastore', dbType: 'postgresql',
    filters: [
      { id: 1, filterTarget: '외국인등록번호', filterItem: '외국인정보', filterValue: '987654-1234567',   minValue: '',   maxValue: '',  excludeReason: '출입국관리법 보호대상',   usageStatus: '미사용'},
      { id: 2, filterTarget: '전화번호',       filterItem: '통신정보',   filterValue: '02-1234-5678',     minValue: '',   maxValue: '',  excludeReason: '통신비밀보호법 보호대상', usageStatus: '사용'  },
      { id: 3, filterTarget: '위치좌표',       filterItem: '위치정보',   filterValue: '37.5665,126.9780', minValue: '-90',maxValue: '90',excludeReason: '위치정보보호법 좌표',     usageStatus: '사용'  },
    ],
  },
  {
    id: 5, instanceName: 'TIBERO-ERP', databaseName: 'ERP_DB', dbType: 'tibero',
    filters: [
      { id: 1, filterTarget: '사업자등록번호', filterItem: '사업자정보', filterValue: '123-45-67890',  minValue: '', maxValue: '', excludeReason: '사업자정보 보호',         usageStatus: '사용'  },
      { id: 2, filterTarget: '약물정보',       filterItem: '의료정보',   filterValue: 'MEDICINE_DATA', minValue: '', maxValue: '', excludeReason: '의료법 약물정보',         usageStatus: '미사용'},
      { id: 3, filterTarget: '카드비밀번호',   filterItem: '금융정보',   filterValue: '****',          minValue: '', maxValue: '', excludeReason: '전자금융거래법 비밀번호', usageStatus: '미사용'},
    ],
  },
];

const DbLogo = ({ dbType, size = 28 }: { dbType: DbType; size?: number }) => {
  const cfg = dbConfig[dbType];
  return (
    <Box sx={{
      width: size, height: size, borderRadius: '50%',
      bgcolor: cfg.bg, border: `1.5px solid ${cfg.border}`,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Typography sx={{ fontSize: size * 0.3, fontWeight: 800, color: cfg.color, letterSpacing: '-0.5px' }}>
        {cfg.label}
      </Typography>
    </Box>
  );
};

const Wizard3 = () => {
  const navigate = useNavigate();

  const [expandedId,          setExpandedId]          = useState<number | null>(null);
  const [selectedItems,       setSelectedItems]       = useState<number[]>([]);
  const [selectedDetailItems, setSelectedDetailItems] = useState<Record<number, number[]>>({});
  const [infoAnchor,          setInfoAnchor]          = useState<{ el: HTMLElement; instId: number; idx: number } | null>(null);
  const [detailMenuAnchor,    setDetailMenuAnchor]    = useState<{ el: HTMLElement; instId: number; idx: number } | null>(null);

  const toggleItemSelection = (id: number) =>
    setSelectedItems(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const toggleDetailItemSelection = (instId: number, idx: number) => {
    setSelectedDetailItems(prev => {
      const current = prev[instId] ?? [];
      const next = current.includes(idx) ? current.filter(i => i !== idx) : [...current, idx];
      if (next.length === 0) { const s = { ...prev }; delete s[instId]; return s; }
      return { ...prev, [instId]: next };
    });
  };

  const toggleAllDetailSelection = (instId: number, count: number) => {
    setSelectedDetailItems(prev => {
      const current = prev[instId] ?? [];
      if (current.length === count) { const s = { ...prev }; delete s[instId]; return s; }
      return { ...prev, [instId]: Array.from({ length: count }, (_, i) => i) };
    });
  };

  const infoInstance = infoAnchor ? dummyInstances.find(i => i.id === infoAnchor.instId) : null;
  const infoFilter   = infoInstance ? infoInstance.filters[infoAnchor!.idx] : null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>
      {/* AppBar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e2e8f0', zIndex: 1201, flexShrink: 0 }}>
        <Toolbar sx={{ minHeight: '52px !important', px: 2.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', letterSpacing: '-0.3px' }}>Dataware</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <WizardSidebar currentStep={2} />

        <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {/* 단일 흰색 카드 */}
          <Box sx={{
            flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
            maxWidth: 900, mx: 'auto', width: '100%',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.06)',
            bgcolor: '#fff',
          }}>
            {/* 고정 헤더 */}
            <Box sx={{ flexShrink: 0, px: 3, pt: 2.5, pb: 2, borderBottom: '1px solid #f1f5f9' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>제외대상 필터</Typography>
                  <Typography sx={{ fontSize: '12.5px', color: '#94a3b8', mt: 0.3 }}>검출 시 제외할 필터를 설정하세요.</Typography>
                </Box>
                {selectedItems.length > 0 ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontSize: '12.5px', color: '#64748b', fontWeight: 500 }}>{selectedItems.length}개 선택됨</Typography>
                    <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>수정</Button>
                    <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#fca5a5', color: '#ef4444', borderRadius: '6px', '&:hover': { borderColor: '#ef4444', bgcolor: '#fef2f2' } }}>삭제</Button>
                    <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>+ 추가</Button>
                  </Box>
                ) : (
                  <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>+ 추가</Button>
                )}
              </Box>
            </Box>

            {/* 스크롤 콘텐츠 */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {dummyInstances.map(inst => (
                <Card key={inst.id} sx={{
                  boxShadow: selectedItems.includes(inst.id) ? '0 0 0 2px #2563eb' : '0 1px 4px rgba(0,0,0,0.06)',
                  border: selectedItems.includes(inst.id) ? '1px solid #2563eb' : '1px solid #f1f5f9',
                  borderRadius: '10px',
                  transition: 'all 0.15s',
                  '&:hover': { boxShadow: selectedItems.includes(inst.id) ? '0 0 0 2px #2563eb' : '0 2px 8px rgba(0,0,0,0.08)' },
                }}>
                  <CardContent sx={{ py: 1.75, px: 2.5, '&:last-child': { pb: 1.75 } }}>
                    {/* 카드 헤더 행 */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <input type="checkbox" checked={selectedItems.includes(inst.id)}
                        onChange={e => { e.stopPropagation(); toggleItemSelection(inst.id); }}
                        style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#2563eb' }} />
                      <DbLogo dbType={inst.dbType} size={26} />
                      <Box
                        sx={{ flex: 1, cursor: 'pointer' }}
                        onClick={() => setExpandedId(expandedId === inst.id ? null : inst.id)}
                      >
                        <Typography sx={{ fontSize: '13.5px', color: '#0f172a', fontWeight: 600 }}>{inst.instanceName}</Typography>
                        <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>{inst.databaseName}</Typography>
                      </Box>
                      <Chip
                        label={`${inst.filters.length}개`}
                        size="small"
                        sx={{ bgcolor: '#f1f5f9', color: '#64748b', fontSize: '11px', fontWeight: 600, height: 20 }}
                      />
                      <Box
                        sx={{ cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
                        onClick={() => setExpandedId(expandedId === inst.id ? null : inst.id)}
                      >
                        {expandedId === inst.id
                          ? <ExpandLessIcon sx={{ fontSize: 18 }} />
                          : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                      </Box>
                    </Box>

                    {/* 펼쳐진 영역 */}
                    {expandedId === inst.id && (
                      <Box sx={{ mt: 2.5, pt: 2.5, borderTop: '1px solid #f1f5f9' }}>
                        {/* 서브 헤더 */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <DbLogo dbType={inst.dbType} size={22} />
                            <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{inst.instanceName}</Typography>
                            <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>{inst.databaseName}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {(selectedDetailItems[inst.id]?.length ?? 0) > 0 && (
                              <>
                                <Typography sx={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>{selectedDetailItems[inst.id].length}개 선택됨</Typography>
                                <Button onClick={() => toggleAllDetailSelection(inst.id, inst.filters.length)} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>전체 선택</Button>
                                <Button onClick={() => toggleAllDetailSelection(inst.id, inst.filters.length)} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>선택 해제</Button>
                                <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { bgcolor: '#f8fafc', borderColor: '#94a3b8' } }}>수정</Button>
                                <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#fca5a5', color: '#ef4444', borderRadius: '6px', '&:hover': { borderColor: '#ef4444', bgcolor: '#fef2f2' } }}>삭제</Button>
                              </>
                            )}
                            <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { bgcolor: '#f8fafc', borderColor: '#94a3b8' } }}>+ 추가</Button>
                          </Box>
                        </Box>

                        {/* 필터 항목 목록 */}
                        {inst.filters.length === 0 && (
                          <Box sx={{ py: 3, textAlign: 'center' }}>
                            <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>등록된 필터가 없습니다.</Typography>
                          </Box>
                        )}
                        {inst.filters.map((filter, idx) => {
                          const isUsed = filter.usageStatus === '사용';
                          return (
                            <Box key={filter.id} sx={{
                              display: 'flex', alignItems: 'center', gap: 2,
                              py: 1.25, px: 0.5,
                              borderBottom: idx < inst.filters.length - 1 ? '1px solid #f8fafc' : 'none',
                            }}>
                              <input type="checkbox"
                                checked={selectedDetailItems[inst.id]?.includes(idx) ?? false}
                                onChange={e => { e.stopPropagation(); toggleDetailItemSelection(inst.id, idx); }}
                                style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb' }} />
                              <Typography sx={{ fontSize: '13px', color: '#0f172a', fontWeight: 500, minWidth: 130 }}>{filter.filterTarget}</Typography>
                              <Typography sx={{ fontSize: '12.5px', color: '#64748b', fontFamily: 'monospace', flex: 1 }}>{filter.filterValue}</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: isUsed ? '#16a34a' : '#e2e8f0', flexShrink: 0 }} />
                                <Chip
                                  label={filter.usageStatus}
                                  size="small"
                                  sx={{ fontSize: '11px', height: 20, minWidth: 52, bgcolor: isUsed ? '#f0fdf4' : '#f1f5f9', color: isUsed ? '#16a34a' : '#94a3b8', fontWeight: 600 }}
                                />
                              </Box>
                              <IconButton size="small"
                                onClick={e => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, instId: inst.id, idx }); }}
                                sx={{ color: '#94a3b8', '&:hover': { color: '#2563eb' } }}>
                                <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                              <IconButton size="small"
                                onClick={e => { e.stopPropagation(); setDetailMenuAnchor({ el: e.currentTarget, instId: inst.id, idx }); }}
                                sx={{ color: '#94a3b8', '&:hover': { color: '#334155' } }}>
                                <MoreVertIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Box>
                          );
                        })}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              ))}
            </Box>

            {/* 고정 푸터 */}
            <Box sx={{ flexShrink: 0, px: 3, py: 2, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/wizard2')}
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', borderColor: '#e2e8f0', color: '#64748b', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}
              >
                이전
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/wizard4')}
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', bgcolor: '#2563eb', boxShadow: 'none', '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' } }}
              >
                다음
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ⋮ 메뉴 */}
      <Menu
        anchorEl={detailMenuAnchor?.el}
        open={Boolean(detailMenuAnchor)}
        onClose={() => setDetailMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { minWidth: 100, borderRadius: '8px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' } }}
      >
        <MenuItem sx={{ fontSize: '13px', color: '#334155' }}>수정</MenuItem>
        <MenuItem sx={{ fontSize: '13px', color: '#ef4444', '&:hover': { bgcolor: '#fef2f2' } }}>삭제</MenuItem>
      </Menu>

      {/* ⓘ Popover */}
      <Popover
        open={Boolean(infoAnchor)}
        anchorEl={infoAnchor?.el}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 360, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 2.5 } }}
      >
        {infoFilter && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[
              { label: '필터대상', value: infoFilter.filterTarget },
              { label: '필터항목', value: infoFilter.filterItem },
              { label: '필터값',   value: infoFilter.filterValue || '-' },
              { label: '최소값',   value: infoFilter.minValue    || '-' },
              { label: '최대값',   value: infoFilter.maxValue    || '-' },
              { label: '제외사유', value: infoFilter.excludeReason },
            ].map(({ label, value }) => (
              <Box key={label} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <Typography sx={{ fontSize: '11.5px', fontWeight: 600, color: '#94a3b8', minWidth: 60, pt: 0.1 }}>{label}</Typography>
                <Typography sx={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>{value}</Typography>
              </Box>
            ))}
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default Wizard3;
