import { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Collapse,
  Card,
  CardContent,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useNavigate, useLocation } from 'react-router-dom';
import WizardSidebar from './WizardSidebar';

type DbType = 'oracle' | 'mysql' | 'mssql' | 'postgresql' | 'tibero';

interface Instance {
  id: number;
  instanceName: string;
  dbType: DbType;
  databaseName: string;
  host: string;
  port: number;
}

const dbConfig: Record<DbType, { color: string; label: string; tagBg: string; tagColor: string }> = {
  oracle:     { color: '#b45309', label: 'Oracle',     tagBg: '#fff3e0', tagColor: '#b45309' },
  mysql:      { color: '#1d4ed8', label: 'MySQL',      tagBg: '#e8f0fe', tagColor: '#1d4ed8' },
  mssql:      { color: '#1e40af', label: 'MSSQL',      tagBg: '#e8eaf6', tagColor: '#1e40af' },
  postgresql: { color: '#1e3a5f', label: 'PostgreSQL', tagBg: '#e3f2fd', tagColor: '#1565c0' },
  tibero:     { color: '#5b21b6', label: 'Tibero',     tagBg: '#f3e5f5', tagColor: '#5b21b6' },
};

const dummyInstances: Instance[] = [
  { id: 1, instanceName: 'PROD-DB-01',   dbType: 'oracle',     databaseName: 'ORCL',      host: '10.0.1.100', port: 1521 },
  { id: 2, instanceName: 'DEV-MYSQL-01', dbType: 'mysql',      databaseName: 'dev_app',   host: '10.0.1.101', port: 3306 },
  { id: 3, instanceName: 'STAGE-MSSQL',  dbType: 'mssql',      databaseName: 'StageDB',   host: '10.0.1.102', port: 1433 },
  { id: 4, instanceName: 'DATA-PG-MAIN', dbType: 'postgresql', databaseName: 'datastore', host: '10.0.1.103', port: 5432 },
  { id: 5, instanceName: 'TIBERO-ERP',   dbType: 'tibero',     databaseName: 'ERP_DB',    host: '10.0.1.104', port: 8629 },
  { id: 6, instanceName: 'PROD-DB-02',   dbType: 'oracle',     databaseName: 'ORCL2',     host: '10.0.2.100', port: 1521 },
  { id: 7, instanceName: 'ANALYTICS-PG', dbType: 'postgresql', databaseName: 'analytics', host: '10.0.2.101', port: 5432 },
  { id: 8, instanceName: 'LOG-MYSQL',    dbType: 'mysql',      databaseName: 'log_data',  host: '10.0.2.102', port: 3306 },
];

const groupedInstances = dummyInstances.reduce<Record<string, typeof dummyInstances>>((acc, inst) => {
  const key = inst.dbType;
  if (!acc[key]) acc[key] = [];
  acc[key].push(inst);
  return acc;
}, {});

interface FormState {
  username: string;
  password: string;
  showPassword: boolean;
  testStatus: 'idle' | 'testing' | 'success' | 'fail';
  saved: boolean;
}

const Wizard2 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const wizardData = location.state || {};

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [forms, setForms] = useState<Record<number, FormState>>({});

  const getForm = (id: number): FormState =>
    forms[id] ?? { username: '', password: '', showPassword: false, testStatus: 'idle', saved: false };

  const updateForm = (id: number, patch: Partial<FormState>) => {
    setForms(prev => ({ ...prev, [id]: { ...getForm(id), ...patch } }));
  };

  const handleRowClick = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleTest = (id: number) => {
    updateForm(id, { testStatus: 'testing' });
    setTimeout(() => {
      updateForm(id, { testStatus: id % 2 === 1 ? 'success' : 'fail' });
    }, 1200);
  };

  const handleSave = (id: number) => {
    updateForm(id, { saved: true });
    setExpandedId(null);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>
      {/* AppBar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e2e8f0', zIndex: 1201, flexShrink: 0 }}>
        <Toolbar sx={{ minHeight: '52px !important', px: 2.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', letterSpacing: '-0.3px' }}>Dataware</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <WizardSidebar currentStep={1} />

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
              <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>인스턴스 선택</Typography>
              <Typography sx={{ fontSize: '12.5px', color: '#94a3b8', mt: 0.3 }}>연결할 데이터베이스 인스턴스를 선택하고 계정 정보를 입력하세요.</Typography>
            </Box>

            {/* 스크롤 콘텐츠 */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {Object.entries(groupedInstances).map(([dbType, instances]) => {
                const isGroupOpen = !collapsedGroups[dbType];
                const cfg = dbConfig[dbType as DbType];
                const savedCount = instances.filter(i => getForm(i.id).saved).length;

                return (
                  <Card key={dbType} sx={{ overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9', borderRadius: '10px' }}>
                    {/* 그룹 헤더 */}
                    <CardContent sx={{ px: 2.5, py: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box
                        onClick={() => setCollapsedGroups(prev => ({ ...prev, [dbType]: !prev[dbType] }))}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderRadius: '6px', '&:hover': { bgcolor: '#f8fafc' }, px: 0.5, py: 0.25 }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Typography sx={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>{cfg.label}</Typography>
                          <Box sx={{ px: 1, py: 0.25, borderRadius: '4px', bgcolor: cfg.tagBg }}>
                            <Typography sx={{ fontSize: '11px', fontWeight: 700, color: cfg.tagColor }}>{cfg.label}</Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box sx={{ px: 1.25, py: 0.25, borderRadius: '10px', bgcolor: '#f1f5f9' }}>
                            <Typography sx={{ fontSize: '11px', fontWeight: 500, color: '#64748b' }}>
                              총 {instances.length}개{savedCount > 0 ? ` · 저장 ${savedCount}` : ''}
                            </Typography>
                          </Box>
                          {isGroupOpen
                            ? <ExpandLessIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                            : <ExpandMoreIcon sx={{ fontSize: 18, color: '#94a3b8' }} />}
                        </Box>
                      </Box>
                    </CardContent>

                    {/* 그룹 내 인스턴스 목록 */}
                    <Collapse in={isGroupOpen} timeout={180}>
                      <Box sx={{ borderTop: '1px solid #f1f5f9' }}>
                        {instances.map((inst, idx) => {
                          const isExpanded = expandedId === inst.id;
                          const form = getForm(inst.id);

                          return (
                            <Box key={inst.id} sx={{ borderBottom: idx < instances.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                              {/* 인스턴스 행 */}
                              <Box
                                onClick={() => handleRowClick(inst.id)}
                                sx={{
                                  display: 'flex', alignItems: 'center',
                                  px: 2.5, py: 1.25,
                                  cursor: 'pointer',
                                  bgcolor: isExpanded ? '#f8fafc' : '#fff',
                                  '&:hover': { bgcolor: '#f8fafc' },
                                  gap: 2,
                                  transition: 'background 0.12s',
                                }}
                              >
                                <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', width: 160, flexShrink: 0 }}>
                                  {inst.instanceName}
                                </Typography>
                                <Typography sx={{ fontSize: '12.5px', color: '#64748b', flex: 1, fontFamily: 'monospace' }}>
                                  {inst.databaseName}
                                </Typography>
                                <Typography sx={{ fontSize: '12px', color: '#94a3b8', width: 140, textAlign: 'right', flexShrink: 0 }}>
                                  {inst.host}:{inst.port}
                                </Typography>
                                {form.saved ? (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: 60, justifyContent: 'flex-end', flexShrink: 0 }}>
                                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#16a34a' }} />
                                    <Typography sx={{ fontSize: '11px', color: '#16a34a', fontWeight: 600 }}>저장됨</Typography>
                                  </Box>
                                ) : (
                                  <Box sx={{ width: 60, flexShrink: 0 }} />
                                )}
                                {isExpanded
                                  ? <ExpandLessIcon sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />
                                  : <ExpandMoreIcon sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />}
                              </Box>

                              {/* 펼쳐지는 폼 */}
                              <Collapse in={isExpanded} timeout={180}>
                                <Box sx={{
                                  mx: 2.5, mb: 2, mt: 0.5,
                                  bgcolor: '#f8fafc',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '8px',
                                  p: 2.5,
                                  display: 'flex',
                                  gap: 2,
                                  alignItems: 'flex-end',
                                }}>
                                  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    <TextField
                                      size="small" fullWidth placeholder="계정"
                                      value={form.username}
                                      onChange={e => updateForm(inst.id, { username: e.target.value, testStatus: 'idle', saved: false })}
                                      sx={{
                                        '& .MuiOutlinedInput-root': {
                                          fontSize: '13px', bgcolor: '#fff',
                                          '& fieldset': { borderColor: '#e2e8f0' },
                                          '&:hover fieldset': { borderColor: '#93c5fd' },
                                          '&.Mui-focused fieldset': { borderColor: '#2563eb' },
                                        },
                                      }}
                                    />
                                    <TextField
                                      size="small" fullWidth placeholder="비밀번호"
                                      type={form.showPassword ? 'text' : 'password'}
                                      value={form.password}
                                      onChange={e => updateForm(inst.id, { password: e.target.value, testStatus: 'idle', saved: false })}
                                      InputProps={{
                                        endAdornment: (
                                          <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => updateForm(inst.id, { showPassword: !form.showPassword })}>
                                              {form.showPassword
                                                ? <VisibilityOffIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
                                                : <VisibilityIcon    sx={{ fontSize: 15, color: '#94a3b8' }} />}
                                            </IconButton>
                                          </InputAdornment>
                                        ),
                                      }}
                                      sx={{
                                        '& .MuiOutlinedInput-root': {
                                          fontSize: '13px', bgcolor: '#fff',
                                          '& fieldset': { borderColor: '#e2e8f0' },
                                          '&:hover fieldset': { borderColor: '#93c5fd' },
                                          '&.Mui-focused fieldset': { borderColor: '#2563eb' },
                                        },
                                      }}
                                    />
                                    {form.testStatus === 'success' && <Typography sx={{ fontSize: '12px', color: '#16a34a', fontWeight: 500 }}>✓ 연결 성공</Typography>}
                                    {form.testStatus === 'fail'    && <Typography sx={{ fontSize: '12px', color: '#dc2626', fontWeight: 500 }}>✕ 연결 실패 — 계정 정보를 확인하세요</Typography>}
                                    {form.testStatus === 'testing' && <Typography sx={{ fontSize: '12px', color: '#64748b' }}>연결 중...</Typography>}
                                  </Box>
                                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    <Button
                                      variant="outlined" size="small"
                                      disabled={!form.username || !form.password || form.testStatus === 'testing'}
                                      onClick={e => { e.stopPropagation(); handleTest(inst.id); }}
                                      sx={{
                                        height: 38, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                        borderColor: '#e2e8f0', color: '#334155', borderRadius: '8px', px: 2,
                                        '&:hover': { bgcolor: '#f8fafc', borderColor: '#94a3b8' },
                                        '&.Mui-disabled': { borderColor: '#e2e8f0', color: '#cbd5e1' },
                                      }}
                                    >
                                      연결 테스트
                                    </Button>
                                    <Button
                                      variant="contained" size="small"
                                      disabled={form.testStatus !== 'success'}
                                      onClick={e => { e.stopPropagation(); handleSave(inst.id); }}
                                      sx={{
                                        height: 38, textTransform: 'none', fontSize: '13px', fontWeight: 600,
                                        bgcolor: '#2563eb', borderRadius: '8px', px: 2, boxShadow: 'none',
                                        '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' },
                                        '&.Mui-disabled': { bgcolor: '#e2e8f0', color: '#94a3b8' },
                                      }}
                                    >
                                      저장
                                    </Button>
                                  </Box>
                                </Box>
                              </Collapse>
                            </Box>
                          );
                        })}
                      </Box>
                    </Collapse>
                  </Card>
                );
              })}
            </Box>

            {/* 고정 푸터 */}
            <Box sx={{ flexShrink: 0, px: 3, py: 2, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/wizard', { state: wizardData })}
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', borderColor: '#e2e8f0', color: '#64748b', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}
              >
                이전
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/wizard3', { state: wizardData })}
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', bgcolor: '#2563eb', boxShadow: 'none', '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' } }}
              >
                다음
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Wizard2;
