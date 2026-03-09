import React, { useState } from 'react';
import { Box, AppBar, Toolbar, Typography, TextField, Button, FormControl, Select, MenuItem, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import WizardSidebar from './WizardSidebar';

type ExecutionType = 'immediate' | 'scheduled' | 'recurring';

interface ImmediateData { taskName: string; }
interface ScheduledData { taskName: string; day: string; hour: string; minute: string; }
interface RecurringData { taskName: string; month: string; dayType: 'daily' | 'weekday' | 'weekend' | 'specific'; specificDay: string; hour: string; minute: string; }

const OrangeShapesSvg = () => (
  <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs><linearGradient id="og1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#e0784e" /><stop offset="100%" stopColor="#f5c4a8" /></linearGradient></defs>
    <rect x="4" y="4" width="50" height="34" rx="10" fill="url(#og1)" opacity="0.85" />
    <rect x="62" y="4" width="50" height="34" rx="10" fill="url(#og1)" opacity="0.6" />
    <rect x="4" y="44" width="50" height="34" rx="10" fill="url(#og1)" opacity="0.6" />
    <rect x="62" y="44" width="50" height="34" rx="10" fill="url(#og1)" opacity="0.35" />
  </svg>
);

const BlueShapesSvg = () => (
  <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs><linearGradient id="bg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#2563c4" /><stop offset="100%" stopColor="#93c5fd" /></linearGradient></defs>
    <circle cx="60" cy="40" r="32" fill="none" stroke="url(#bg1)" strokeWidth="6" opacity="0.5" />
    <circle cx="60" cy="40" r="22" fill="none" stroke="url(#bg1)" strokeWidth="4" opacity="0.35" />
    <line x1="60" y1="40" x2="60" y2="14" stroke="#2563c4" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
    <line x1="60" y1="40" x2="76" y2="50" stroke="#2563c4" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
    <circle cx="60" cy="40" r="4" fill="#2563c4" opacity="0.85" />
  </svg>
);

const PurpleCubesSvg = () => (
  <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <polygon points="40,6 58,16 58,36 40,46 22,36 22,16" fill="none" stroke="#9b6fd4" strokeWidth="3.5" opacity="0.8" />
    <polygon points="40,6 58,16 40,26 22,16" fill="#c4b5fd" opacity="0.35" />
    <polygon points="22,16 40,26 40,46 22,36" fill="#9b6fd4" opacity="0.4" />
    <rect x="34" y="46" width="12" height="14" rx="3" fill="#9b6fd4" opacity="0.55" />
    <polygon points="90,10 108,20 108,40 90,50 72,40 72,20" fill="none" stroke="#9b6fd4" strokeWidth="3" opacity="0.55" />
    <polygon points="90,10 108,20 90,30 72,20" fill="#c4b5fd" opacity="0.2" />
  </svg>
);

const executionTypes = [
  { id: 'immediate' as ExecutionType, label: '즉시실행',   badge: '즉시', badgeColor: '#e0784e', description: '저장 즉시 바로 실행',         bg: '#fdf0e8', selectedBg: '#fce4d0', borderColor: '#e0784e', svgBg: '#f5d0b5', Svg: OrangeShapesSvg },
  { id: 'scheduled' as ExecutionType, label: '예약실행',   badge: '예약', badgeColor: '#2563c4', description: '특정 날짜·시간에 실행',       bg: '#eef4ff', selectedBg: '#d8e9ff', borderColor: '#2563c4', svgBg: '#c2d9f8', Svg: BlueShapesSvg   },
  { id: 'recurring' as ExecutionType, label: '스케줄 실행', badge: '반복', badgeColor: '#7c3aed', description: '반복 주기 설정 후 자동 실행', bg: '#f0ecfb', selectedBg: '#e3d9f8', borderColor: '#7c3aed', svgBg: '#cfc0f0', Svg: PurpleCubesSvg  },
];

const fieldSx = (color: string) => ({
  '& .MuiOutlinedInput-root': {
    fontSize: '13px', bgcolor: '#f8fafc',
    '& fieldset': { borderColor: '#e2e8f0' },
    '&:hover fieldset': { borderColor: color },
    '&.Mui-focused fieldset': { borderColor: color },
  },
});

const ImmediateForm = ({ taskName, setTaskName }: { taskName: string; setTaskName: (v: string) => void }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Box>
      <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>작업명</Typography>
      <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={fieldSx('#e0784e')} />
    </Box>
    <Box sx={{ p: 1.5, bgcolor: '#fff8f5', borderRadius: '8px', border: '1px solid #fed7aa' }}>
      <Typography sx={{ fontSize: '12px', color: '#c2410c' }}>⚡ 저장 즉시 작업이 실행됩니다. 설정을 다시 한번 확인해 주세요.</Typography>
    </Box>
  </Box>
);

const ScheduledForm = () => {
  const [day, setDay] = useState('');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [taskName, setTaskName] = useState('');
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>작업명</Typography>
        <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={fieldSx('#2563c4')} />
      </Box>
      <Box>
        <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>실행 일시</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {[
            { val: day,    set: setDay,    ph: '일', items: Array.from({ length: 31 }, (_, i) => ({ v: String(i+1), l: `${i+1}일` })) },
            { val: hour,   set: setHour,   ph: '시', items: Array.from({ length: 24 }, (_, i) => ({ v: String(i),   l: `${i}시`   })) },
            { val: minute, set: setMinute, ph: '분', items: [0,5,10,15,20,25,30,35,40,45,50,55].map(m => ({ v: String(m), l: `${m}분` })) },
          ].map(({ val, set, ph, items }) => (
            <FormControl key={ph} size="small" sx={{ flex: 1 }}>
              <Select value={val} onChange={e => set(e.target.value)} displayEmpty renderValue={v => v || ph}
                sx={{ fontSize: '13px', bgcolor: '#f8fafc', '& fieldset': { borderColor: '#e2e8f0' } }}>
                {items.map(({ v, l }) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
              </Select>
            </FormControl>
          ))}
        </Box>
      </Box>
      <Box sx={{ p: 1.5, bgcolor: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
        <Typography sx={{ fontSize: '12px', color: '#1d4ed8' }}>🔔 예약된 시간에 알림과 함께 작업이 실행됩니다.</Typography>
      </Box>
    </Box>
  );
};

const RecurringForm = () => {
  const [month, setMonth] = useState('every');
  const [dayType, setDayType] = useState<'daily' | 'weekday' | 'weekend' | 'specific'>('daily');
  const [specificDay, setSpecificDay] = useState('');
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [taskName, setTaskName] = useState('');
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>작업명</Typography>
        <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={fieldSx('#7c3aed')} />
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>월</Typography>
          <FormControl size="small" fullWidth>
            <Select value={month} onChange={e => setMonth(e.target.value)} sx={{ fontSize: '13px', bgcolor: '#f8fafc', '& fieldset': { borderColor: '#e2e8f0' } }}>
              <MenuItem value="every">매월</MenuItem>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <MenuItem key={m} value={String(m)}>{m}월</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
        <Box sx={{ flex: 2 }}>
          <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>일 / 요일</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <ToggleButtonGroup value={dayType} exclusive onChange={(_, v) => v && setDayType(v)} size="small"
              sx={{ '& .MuiToggleButton-root': { fontSize: '11px', px: 1.2, py: 0.5, textTransform: 'none', borderColor: '#e2e8f0', color: '#64748b', '&.Mui-selected': { bgcolor: '#ede9fe', color: '#7c3aed', borderColor: '#c4b5fd' } } }}>
              <ToggleButton value="daily">매일</ToggleButton>
              <ToggleButton value="weekday">평일</ToggleButton>
              <ToggleButton value="weekend">주말</ToggleButton>
              <ToggleButton value="specific">특정일</ToggleButton>
            </ToggleButtonGroup>
            {dayType === 'specific' && (
              <FormControl size="small" sx={{ minWidth: 80 }}>
                <Select value={specificDay} onChange={e => setSpecificDay(e.target.value)} displayEmpty renderValue={v => v ? `${v}일` : '일'}
                  sx={{ fontSize: '13px', bgcolor: '#f8fafc', '& fieldset': { borderColor: '#e2e8f0' } }}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <MenuItem key={d} value={String(d)}>{d}일</MenuItem>)}
                </Select>
              </FormControl>
            )}
          </Box>
        </Box>
      </Box>
      <Box>
        <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>시 / 분</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {[
            { val: hour,   set: setHour,   ph: '시', items: Array.from({ length: 24 }, (_, i) => ({ v: String(i), l: `${i}시` })) },
            { val: minute, set: setMinute, ph: '분', items: [0,5,10,15,20,25,30,35,40,45,50,55].map(m => ({ v: String(m), l: `${m}분` })) },
          ].map(({ val, set, ph, items }) => (
            <FormControl key={ph} size="small" sx={{ flex: 1 }}>
              <Select value={val} onChange={e => set(e.target.value)} displayEmpty renderValue={v => v !== '' ? `${v}${ph}` : ph}
                sx={{ fontSize: '13px', bgcolor: '#f8fafc', '& fieldset': { borderColor: '#e2e8f0' } }}>
                {items.map(({ v, l }) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
              </Select>
            </FormControl>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

const Wizard = () => {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<ExecutionType>('immediate');
  const [immediateData, setImmediateData] = useState<ImmediateData>({ taskName: '' });
  const [scheduledData, setScheduledData] = useState<ScheduledData>({ taskName: '', day: '', hour: '', minute: '' });
  const [recurringData, setRecurringData] = useState<RecurringData>({ taskName: '', month: 'every', dayType: 'daily', specificDay: '', hour: '', minute: '' });

  const handleNext = () => {
    let data: object = { executionType: selectedType };
    if (selectedType === 'immediate') data = { ...data, ...immediateData };
    else if (selectedType === 'scheduled') data = { ...data, ...scheduledData };
    else data = { ...data, ...recurringData };
    navigate('/wizard2', { state: data });
  };

  const selected = executionTypes.find(t => t.id === selectedType)!;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>
      {/* AppBar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e2e8f0', zIndex: 1201, flexShrink: 0 }}>
        <Toolbar sx={{ minHeight: '52px !important', px: 2.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', letterSpacing: '-0.3px' }}>Dataware</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <WizardSidebar currentStep={0} />

        <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', maxWidth: 780, mx: 'auto', width: '100%', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)', bgcolor: '#fff' }}>

            {/* 고정 헤더 */}
            <Box sx={{ flexShrink: 0, px: 3, pt: 2.5, pb: 2, borderBottom: '1px solid #f1f5f9' }}>
              <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>실행 설정</Typography>
              <Typography sx={{ fontSize: '12.5px', color: '#94a3b8', mt: 0.3 }}>실행 방식을 선택하고 세부 설정을 완료하세요.</Typography>
            </Box>

            {/* 스크롤 콘텐츠 */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* 실행 타입 선택 카드 3개 */}
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                {executionTypes.map(type => {
                  const isSelected = selectedType === type.id;
                  return (
                    <Box key={type.id} onClick={() => setSelectedType(type.id)}
                      sx={{
                        flex: 1, borderRadius: '10px', overflow: 'hidden', cursor: 'pointer',
                        border: `1.5px solid ${isSelected ? type.borderColor : '#e2e8f0'}`,
                        boxShadow: isSelected ? `0 2px 12px ${type.borderColor}22` : 'none',
                        transition: 'all 0.16s ease',
                        '&:hover': { border: `1.5px solid ${type.borderColor}88`, transform: 'translateY(-1px)' },
                      }}>
                      <Box sx={{ bgcolor: type.svgBg, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 1.5 }}>
                        <type.Svg />
                      </Box>
                      <Box sx={{ bgcolor: isSelected ? type.selectedBg : type.bg, px: 2, py: 1.25 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.3 }}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: type.badgeColor }} />
                          <Typography sx={{ fontSize: '10px', fontWeight: 600, color: type.badgeColor }}>{type.badge}</Typography>
                        </Box>
                        <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', mb: 0.2 }}>{type.label}</Typography>
                        <Typography sx={{ fontSize: '11px', color: '#64748b', lineHeight: 1.4 }}>{type.description}</Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              {/* 설정 폼 */}
              <Box sx={{ bgcolor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', p: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: selected.badgeColor }} />
                  <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>{selected.label} 설정</Typography>
                </Box>
                {selectedType === 'immediate' && <ImmediateForm taskName={immediateData.taskName} setTaskName={v => setImmediateData(p => ({ ...p, taskName: v }))} />}
                {selectedType === 'scheduled' && <ScheduledForm />}
                {selectedType === 'recurring' && <RecurringForm />}
              </Box>
            </Box>

            {/* 고정 푸터 */}
            <Box sx={{ flexShrink: 0, px: 3, py: 2, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="contained" onClick={handleNext}
                sx={{ px: 3, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', bgcolor: selected.borderColor, boxShadow: 'none', '&:hover': { bgcolor: selected.borderColor, opacity: 0.88, boxShadow: 'none' } }}>
                다음
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Wizard;
