import { useState } from 'react';
import { Box, Typography, TextField, Button, InputAdornment, IconButton, Collapse } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import SearchIcon from '@mui/icons-material/Search';

type DbType = 'oracle' | 'mysql' | 'mssql' | 'postgresql' | 'tibero';

interface Instance {
  id: number;
  instanceName: string;
  dbType: DbType;
  databaseName: string;
  host: string;
  port: number;
}

const dbConfig: Record<DbType, { accentColor: string; label: string; tagBg: string; tagColor: string; borderAccent: string }> = {
  oracle:     { accentColor: '#b45309', label: 'Oracle',     tagBg: '#fff7ed', tagColor: '#c2410c', borderAccent: '#f97316' },
  mysql:      { accentColor: '#1d4ed8', label: 'MySQL',      tagBg: '#eff6ff', tagColor: '#1d4ed8', borderAccent: '#3b82f6' },
  mssql:      { accentColor: '#1e40af', label: 'MSSQL',      tagBg: '#eef2ff', tagColor: '#3730a3', borderAccent: '#6366f1' },
  postgresql: { accentColor: '#1e3a5f', label: 'PostgreSQL', tagBg: '#eff6ff', tagColor: '#1565c0', borderAccent: '#0ea5e9' },
  tibero:     { accentColor: '#5b21b6', label: 'Tibero',     tagBg: '#faf5ff', tagColor: '#7c3aed', borderAccent: '#a855f7' },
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
  if (!acc[inst.dbType]) acc[inst.dbType] = [];
  acc[inst.dbType].push(inst);
  return acc;
}, {});

interface FormState {
  username: string;
  password: string;
  showPassword: boolean;
  testStatus: 'idle' | 'testing' | 'success' | 'fail';
  saved: boolean;
}

const WizardStep2 = () => {
  const [expandedId,      setExpandedId]      = useState<number | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [forms,           setForms]           = useState<Record<number, FormState>>({});
  const [searchQuery,     setSearchQuery]     = useState('');
  const [selectedIds,     setSelectedIds]     = useState<Set<number>>(new Set());

  const getForm = (id: number): FormState =>
    forms[id] ?? { username: '', password: '', showPassword: false, testStatus: 'idle', saved: false };

  const updateForm = (id: number, patch: Partial<FormState>) =>
    setForms(prev => ({ ...prev, [id]: { ...getForm(id), ...patch } }));

  const handleTest = (id: number) => {
    updateForm(id, { testStatus: 'testing' });
    setTimeout(() => updateForm(id, { testStatus: id % 2 === 1 ? 'success' : 'fail' }), 1200);
  };

  const handleSave = (id: number) => {
    updateForm(id, { saved: true });
    setSelectedIds(prev => new Set(prev).add(id));
    setSearchQuery('');
    setExpandedId(null);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    setSearchQuery('');
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredInstances = q
    ? dummyInstances.filter(i =>
        i.instanceName.toLowerCase().includes(q) ||
        i.databaseName.toLowerCase().includes(q) ||
        i.host.toLowerCase().includes(q) ||
        dbConfig[i.dbType].label.toLowerCase().includes(q)
      )
    : dummyInstances;

  const filteredGrouped = filteredInstances.reduce<Record<string, typeof dummyInstances>>((acc, inst) => {
    if (!acc[inst.dbType]) acc[inst.dbType] = [];
    acc[inst.dbType].push(inst);
    return acc;
  }, {});

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      fontSize: '13px', bgcolor: '#fff', borderRadius: '8px',
      '& fieldset': { borderColor: '#e2e8f0' },
      '&:hover fieldset': { borderColor: '#93c5fd' },
      '&.Mui-focused fieldset': { borderColor: '#2563eb', borderWidth: '1.5px' },
    },
  };

  return (
    <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>

      {/* 검색창 */}
      <TextField
        size="small"
        fullWidth
        placeholder="인스턴스명, DB명, 호스트 검색..."
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 16, color: '#94a3b8' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            fontSize: '13px', bgcolor: '#fff', borderRadius: '9px',
            '& fieldset': { borderColor: '#e2e8f0' },
            '&:hover fieldset': { borderColor: '#93c5fd' },
            '&.Mui-focused fieldset': { borderColor: '#2563eb', borderWidth: '1.5px' },
          },
        }}
      />

      {filteredInstances.length === 0 && (
        <Box sx={{ py: 5, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>검색 결과가 없습니다.</Typography>
        </Box>
      )}

      {Object.entries(filteredGrouped).map(([dbType, instances]) => {
        const isGroupOpen   = !collapsedGroups[dbType];
        const cfg           = dbConfig[dbType as DbType];
        const savedCount    = instances.filter(i => getForm(i.id).saved).length;
        const selectedCount = instances.filter(i => selectedIds.has(i.id)).length;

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
            {/* Group header */}
            <Box
              onClick={() => setCollapsedGroups(prev => ({ ...prev, [dbType]: !prev[dbType] }))}
              sx={{
                px: 2.5, py: 1.5,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                cursor: 'pointer',
                '&:hover': { bgcolor: '#fafbfd' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>
                  {cfg.label}
                </Typography>
                <Box sx={{ px: 1, py: 0.25, borderRadius: '5px', bgcolor: cfg.tagBg }}>
                  <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: cfg.tagColor }}>
                    {cfg.label}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {selectedCount > 0 && (
                    <Box sx={{ px: 1.25, py: 0.3, borderRadius: '20px', bgcolor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                      <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#2563eb' }}>
                        {selectedCount}개 선택
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ px: 1.25, py: 0.3, borderRadius: '20px', bgcolor: '#f1f5f9' }}>
                    <Typography sx={{ fontSize: '11px', fontWeight: 500, color: '#64748b' }}>
                      총 {instances.length}개{savedCount > 0 ? ` · 저장 ${savedCount}` : ''}
                    </Typography>
                  </Box>
                </Box>
                {isGroupOpen
                  ? <ExpandLessIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                  : <ExpandMoreIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                }
              </Box>
            </Box>

            <Collapse in={isGroupOpen} timeout={180}>
              <Box sx={{ borderTop: '1px solid #f1f5f9' }}>
                {instances.map((inst, idx) => {
                  const isExpanded = expandedId === inst.id;
                  const form       = getForm(inst.id);

                  const isSelected = selectedIds.has(inst.id);

                  return (
                    <Box key={inst.id} sx={{ borderBottom: idx < instances.length - 1 ? '1px solid #f8fafc' : 'none' }}>
                      {/* Instance row */}
                      <Box
                        onClick={() => setExpandedId(prev => prev === inst.id ? null : inst.id)}
                        sx={{
                          display: 'flex', alignItems: 'center',
                          px: 2.5, py: 1.5,
                          cursor: 'pointer',
                          bgcolor: isSelected ? '#f0f6ff' : isExpanded ? '#f8fafc' : '#fff',
                          gap: 2,
                          transition: 'background 0.12s',
                          '&:hover': { bgcolor: isSelected ? '#e8f0fe' : '#f8fafc' },
                        }}
                      >
                        {/* 체크박스 */}
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={e => { e.stopPropagation(); toggleSelect(inst.id); }}
                          onClick={e => e.stopPropagation()}
                          style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb', flexShrink: 0 }}
                        />
                        <Typography sx={{ fontSize: '13px', fontWeight: isSelected ? 600 : 500, color: '#0f172a', width: 150, flexShrink: 0 }}>
                          {inst.instanceName}
                        </Typography>
                        <Typography sx={{ fontSize: '12.5px', color: '#64748b', flex: 1, fontFamily: 'monospace' }}>
                          {inst.databaseName}
                        </Typography>
                        <Typography sx={{ fontSize: '12px', color: '#94a3b8', width: 130, textAlign: 'right', flexShrink: 0 }}>
                          {inst.host}:{inst.port}
                        </Typography>
                        {form.saved ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: 60, justifyContent: 'flex-end', flexShrink: 0 }}>
                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#16a34a' }} />
                            <Typography sx={{ fontSize: '11px', color: '#16a34a', fontWeight: 600 }}>저장됨</Typography>
                          </Box>
                        ) : <Box sx={{ width: 60, flexShrink: 0 }} />}
                        {isExpanded
                          ? <ExpandLessIcon sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />
                          : <ExpandMoreIcon sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />
                        }
                      </Box>

                      {/* Credential form */}
                      <Collapse in={isExpanded} timeout={180}>
                        <Box sx={{
                          mx: 2.5, mb: 2, mt: 0.5,
                          bgcolor: '#f8fafc',
                          border: '1px solid #e8edf3',
                          borderRadius: '10px',
                          p: 2,
                          display: 'flex', gap: 2, alignItems: 'flex-end',
                        }}>
                          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            <TextField size="small" fullWidth placeholder="계정"
                              value={form.username}
                              onChange={e => updateForm(inst.id, { username: e.target.value, testStatus: 'idle', saved: false })}
                              sx={inputSx}
                            />
                            <TextField size="small" fullWidth placeholder="비밀번호"
                              type={form.showPassword ? 'text' : 'password'}
                              value={form.password}
                              onChange={e => updateForm(inst.id, { password: e.target.value, testStatus: 'idle', saved: false })}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => updateForm(inst.id, { showPassword: !form.showPassword })}>
                                      {form.showPassword
                                        ? <VisibilityOffIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
                                        : <VisibilityIcon    sx={{ fontSize: 15, color: '#94a3b8' }} />
                                      }
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                              sx={inputSx}
                            />
                            {form.testStatus === 'success' && (
                              <Typography sx={{ fontSize: '12px', color: '#16a34a', fontWeight: 500 }}>✓ 연결 성공</Typography>
                            )}
                            {form.testStatus === 'fail' && (
                              <Typography sx={{ fontSize: '12px', color: '#dc2626', fontWeight: 500 }}>✕ 연결 실패 — 계정 정보를 확인하세요</Typography>
                            )}
                            {form.testStatus === 'testing' && (
                              <Typography sx={{ fontSize: '12px', color: '#64748b' }}>연결 중...</Typography>
                            )}
                          </Box>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Button variant="outlined" size="small"
                              disabled={!form.username || !form.password || form.testStatus === 'testing'}
                              onClick={e => { e.stopPropagation(); handleTest(inst.id); }}
                              sx={{
                                height: 36, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                borderColor: '#e2e8f0', color: '#334155', borderRadius: '8px', px: 2,
                                '&:hover': { bgcolor: '#f8fafc', borderColor: '#94a3b8' },
                                '&.Mui-disabled': { borderColor: '#e2e8f0', color: '#cbd5e1' },
                              }}>
                              연결 테스트
                            </Button>
                            <Button variant="contained" size="small"
                              disabled={form.testStatus !== 'success'}
                              onClick={e => { e.stopPropagation(); handleSave(inst.id); }}
                              sx={{
                                height: 36, textTransform: 'none', fontSize: '13px', fontWeight: 600,
                                bgcolor: '#2563eb', borderRadius: '8px', px: 2, boxShadow: 'none',
                                '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' },
                                '&.Mui-disabled': { bgcolor: '#e2e8f0', color: '#94a3b8' },
                              }}>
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
          </Box>
        );
      })}
    </Box>
  );
};

export default WizardStep2;
