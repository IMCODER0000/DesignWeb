import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField, FormControl, Select, MenuItem, ToggleButtonGroup, ToggleButton } from '@mui/material';

type ExecutionType = 'immediate' | 'scheduled' | 'recurring';

export interface Step1State {
  executionType:    ExecutionType;
  taskName:         string;
  schedDay:         string;
  schedHour:        string;
  schedMinute:      string;
  recurMonth:       string;
  recurDayType:     'daily' | 'weekday' | 'weekend' | 'specific';
  recurSpecificDay: string;
  recurHour:        string;
  recurMinute:      string;
}

interface WizardStep1Props {
  onStateChange?: (state: Step1State) => void;
}

const OrangeShapesSvg = () => (
  <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs><linearGradient id="wp_og1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#e0784e" /><stop offset="100%" stopColor="#f5c4a8" /></linearGradient></defs>
    <rect x="4" y="4" width="50" height="34" rx="10" fill="url(#wp_og1)" opacity="0.85" />
    <rect x="62" y="4" width="50" height="34" rx="10" fill="url(#wp_og1)" opacity="0.6" />
    <rect x="4" y="44" width="50" height="34" rx="10" fill="url(#wp_og1)" opacity="0.6" />
    <rect x="62" y="44" width="50" height="34" rx="10" fill="url(#wp_og1)" opacity="0.35" />
  </svg>
);

const BlueShapesSvg = () => (
  <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <defs><linearGradient id="wp_bg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#2563c4" /><stop offset="100%" stopColor="#93c5fd" /></linearGradient></defs>
    <circle cx="60" cy="40" r="32" fill="none" stroke="url(#wp_bg1)" strokeWidth="6" opacity="0.5" />
    <circle cx="60" cy="40" r="22" fill="none" stroke="url(#wp_bg1)" strokeWidth="4" opacity="0.35" />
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
  { id: 'immediate' as ExecutionType, label: '즉시실행',    badge: '즉시', badgeColor: '#e0784e', description: '저장 즉시 바로 실행',         svgBg: '#f5e8dc', borderColor: '#e0784e', activeBg: '#fef3eb', Svg: OrangeShapesSvg },
  { id: 'scheduled' as ExecutionType, label: '예약실행',    badge: '예약', badgeColor: '#2563c4', description: '특정 날짜·시간에 실행',       svgBg: '#dce8f8', borderColor: '#2563c4', activeBg: '#eff6ff', Svg: BlueShapesSvg   },
  { id: 'recurring' as ExecutionType, label: '스케줄 실행', badge: '반복', badgeColor: '#7c3aed', description: '반복 주기 설정 후 자동 실행', svgBg: '#ede9f8', borderColor: '#7c3aed', activeBg: '#f5f3ff', Svg: PurpleCubesSvg  },
];

const inputSx = (color: string) => ({
  '& .MuiOutlinedInput-root': {
    fontSize: '13px', bgcolor: '#fff', borderRadius: '8px',
    '& fieldset': { borderColor: '#e2e8f0' },
    '&:hover fieldset': { borderColor: color },
    '&.Mui-focused fieldset': { borderColor: color, borderWidth: '1.5px' },
  },
});

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#64748b', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
    {children}
  </Typography>
);

/* ── ImmediateForm ───────────────────────────────────────── */
const ImmediateForm = ({
  taskName, setTaskName,
}: {
  taskName: string; setTaskName: (v: string) => void;
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Box>
      <FieldLabel>작업명</FieldLabel>
      <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={inputSx('#e0784e')} />
    </Box>
  </Box>
);

/* ── ScheduledForm ───────────────────────────────────────── */
const ScheduledForm = ({
  taskName, setTaskName,
  day, setDay,
  hour, setHour,
  minute, setMinute,
}: {
  taskName: string; setTaskName: (v: string) => void;
  day: string; setDay: (v: string) => void;
  hour: string; setHour: (v: string) => void;
  minute: string; setMinute: (v: string) => void;
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Box>
      <FieldLabel>작업명</FieldLabel>
      <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={inputSx('#2563c4')} />
    </Box>
    <Box>
      <FieldLabel>실행 일시</FieldLabel>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[
          { val: day,    set: setDay,    ph: '일', items: Array.from({ length: 31 }, (_, i) => ({ v: String(i+1), l: `${i+1}일` })) },
          { val: hour,   set: setHour,   ph: '시', items: Array.from({ length: 24 }, (_, i) => ({ v: String(i),   l: `${i}시`   })) },
          { val: minute, set: setMinute, ph: '분', items: [0,5,10,15,20,25,30,35,40,45,50,55].map(m => ({ v: String(m), l: `${m}분` })) },
        ].map(({ val, set, ph, items }) => (
          <FormControl key={ph} size="small" sx={{ flex: 1 }}>
            <Select value={val} onChange={e => set(e.target.value)} displayEmpty renderValue={v => v || ph}
              sx={{ fontSize: '13px', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: '#e2e8f0' } }}>
              {items.map(({ v, l }) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </Select>
          </FormControl>
        ))}
      </Box>
    </Box>
    <Box sx={{ p: 1.75, bgcolor: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
      <Typography sx={{ fontSize: '12.5px', color: '#1d4ed8', lineHeight: 1.6 }}>
        🔔 예약된 시간에 알림과 함께 작업이 실행됩니다.
      </Typography>
    </Box>
  </Box>
);

/* ── RecurringForm ───────────────────────────────────────── */
const RecurringForm = ({
  taskName, setTaskName,
  month, setMonth,
  dayType, setDayType,
  specificDay, setSpecificDay,
  hour, setHour,
  minute, setMinute,
}: {
  taskName: string; setTaskName: (v: string) => void;
  month: string; setMonth: (v: string) => void;
  dayType: 'daily' | 'weekday' | 'weekend' | 'specific';
  setDayType: (v: 'daily' | 'weekday' | 'weekend' | 'specific') => void;
  specificDay: string; setSpecificDay: (v: string) => void;
  hour: string; setHour: (v: string) => void;
  minute: string; setMinute: (v: string) => void;
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Box>
      <FieldLabel>작업명</FieldLabel>
      <TextField fullWidth size="small" placeholder="작업명을 입력하세요" value={taskName} onChange={e => setTaskName(e.target.value)} sx={inputSx('#7c3aed')} />
    </Box>
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      <Box sx={{ flex: 1 }}>
        <FieldLabel>월</FieldLabel>
        <FormControl size="small" fullWidth>
          <Select value={month} onChange={e => setMonth(e.target.value)}
            sx={{ fontSize: '13px', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: '#e2e8f0' } }}>
            <MenuItem value="every">매월</MenuItem>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <MenuItem key={m} value={String(m)}>{m}월</MenuItem>)}
          </Select>
        </FormControl>
      </Box>
      <Box sx={{ flex: 2 }}>
        <FieldLabel>일 / 요일</FieldLabel>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <ToggleButtonGroup value={dayType} exclusive onChange={(_, v) => v && setDayType(v)} size="small"
            sx={{ '& .MuiToggleButton-root': { fontSize: '11px', px: 1.25, py: 0.6, textTransform: 'none', borderColor: '#e2e8f0', color: '#64748b', '&.Mui-selected': { bgcolor: '#ede9fe', color: '#7c3aed', borderColor: '#c4b5fd' } } }}>
            <ToggleButton value="daily">매일</ToggleButton>
            <ToggleButton value="weekday">평일</ToggleButton>
            <ToggleButton value="weekend">주말</ToggleButton>
            <ToggleButton value="specific">특정일</ToggleButton>
          </ToggleButtonGroup>
          {dayType === 'specific' && (
            <FormControl size="small" sx={{ minWidth: 80 }}>
              <Select value={specificDay} onChange={e => setSpecificDay(e.target.value)} displayEmpty renderValue={v => v ? `${v}일` : '일'}
                sx={{ fontSize: '13px', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: '#e2e8f0' } }}>
                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <MenuItem key={d} value={String(d)}>{d}일</MenuItem>)}
              </Select>
            </FormControl>
          )}
        </Box>
      </Box>
    </Box>
    <Box>
      <FieldLabel>시 / 분</FieldLabel>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[
          { val: hour,   set: setHour,   ph: '시', items: Array.from({ length: 24 }, (_, i) => ({ v: String(i), l: `${i}시` })) },
          { val: minute, set: setMinute, ph: '분', items: [0,5,10,15,20,25,30,35,40,45,50,55].map(m => ({ v: String(m), l: `${m}분` })) },
        ].map(({ val, set, ph, items }) => (
          <FormControl key={ph} size="small" sx={{ flex: 1 }}>
            <Select value={val} onChange={e => set(e.target.value)} displayEmpty renderValue={v => v !== '' ? `${v}${ph}` : ph}
              sx={{ fontSize: '13px', bgcolor: '#fff', borderRadius: '8px', '& fieldset': { borderColor: '#e2e8f0' } }}>
              {items.map(({ v, l }) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </Select>
          </FormControl>
        ))}
      </Box>
    </Box>
  </Box>
);

/* ── WizardStep1 ─────────────────────────────────────────── */
const WizardStep1 = ({ onStateChange }: WizardStep1Props) => {
  const [selectedType,    setSelectedType]    = useState<ExecutionType>('immediate');
  const [immTaskName,     setImmTaskName]     = useState('');
  const [schedTaskName,   setSchedTaskName]   = useState('');
  const [schedDay,        setSchedDay]        = useState('');
  const [schedHour,       setSchedHour]       = useState('');
  const [schedMinute,     setSchedMinute]     = useState('');
  const [recurTaskName,   setRecurTaskName]   = useState('');
  const [recurMonth,      setRecurMonth]      = useState('every');
  const [recurDayType,    setRecurDayType]    = useState<'daily' | 'weekday' | 'weekend' | 'specific'>('daily');
  const [recurSpecificDay,setRecurSpecificDay]= useState('');
  const [recurHour,       setRecurHour]       = useState('');
  const [recurMinute,     setRecurMinute]     = useState('');

  const taskName = selectedType === 'immediate' ? immTaskName
                 : selectedType === 'scheduled'  ? schedTaskName
                 : recurTaskName;

  useEffect(() => {
    onStateChange?.({
      executionType: selectedType, taskName,
      schedDay, schedHour, schedMinute,
      recurMonth, recurDayType, recurSpecificDay, recurHour, recurMinute,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType, immTaskName, schedTaskName, schedDay, schedHour, schedMinute,
      recurTaskName, recurMonth, recurDayType, recurSpecificDay, recurHour, recurMinute]);

  const selected = executionTypes.find(t => t.id === selectedType)!;

  return (
    <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>

      {/* Execution type cards */}
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        {executionTypes.map(type => {
          const isSelected = selectedType === type.id;
          return (
            <Box
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              sx={{
                flex: 1,
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: 'pointer',
                border: `1.5px solid ${isSelected ? type.borderColor : 'transparent'}`,
                boxShadow: isSelected
                  ? `0 0 0 3px ${type.borderColor}1a, 0 4px 16px ${type.borderColor}22`
                  : '0 1px 4px rgba(0,0,0,0.05)',
                bgcolor: type.svgBg,
                transition: 'all 0.18s ease',
                position: 'relative',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'stretch',
                height: 120,
                '&:hover': {
                  border: `1.5px solid ${type.borderColor}aa`,
                  boxShadow: `0 4px 16px ${type.borderColor}22`,
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <Box sx={{ flex: 1, px: 2, py: 1.75, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', zIndex: 1 }}>
                <Box sx={{
                  display: 'inline-flex', alignItems: 'center', gap: 0.6,
                  bgcolor: 'rgba(255,255,255,0.85)',
                  borderRadius: '20px',
                  px: 1.25, py: 0.4,
                  alignSelf: 'flex-start',
                  backdropFilter: 'blur(4px)',
                }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: type.badgeColor, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: '10px', fontWeight: 700, color: type.badgeColor, letterSpacing: '0.04em' }}>
                    {type.badge}
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', mb: 0.3, lineHeight: 1.3 }}>
                    {type.label}
                  </Typography>
                  <Typography sx={{ fontSize: '10.5px', color: '#475569', lineHeight: 1.5 }}>
                    {type.description}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ width: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, pr: 1, opacity: 0.9 }}>
                <type.Svg />
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Settings form */}
      <Box sx={{
        bgcolor: '#fff',
        borderRadius: '12px',
        border: '1px solid #e8edf3',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        overflow: 'hidden',
      }}>
        <Box sx={{
          px: 2.5, py: 1.75,
          borderBottom: '1px solid #f1f5f9',
          display: 'flex', alignItems: 'center', gap: 1,
          bgcolor: '#fafbfd',
        }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: selected.borderColor }} />
          <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>
            {selected.label} 설정
          </Typography>
        </Box>
        <Box sx={{ p: 2.5 }}>
          {selectedType === 'immediate' && (
            <ImmediateForm taskName={immTaskName} setTaskName={setImmTaskName} />
          )}
          {selectedType === 'scheduled' && (
            <ScheduledForm
              taskName={schedTaskName} setTaskName={setSchedTaskName}
              day={schedDay} setDay={setSchedDay}
              hour={schedHour} setHour={setSchedHour}
              minute={schedMinute} setMinute={setSchedMinute}
            />
          )}
          {selectedType === 'recurring' && (
            <RecurringForm
              taskName={recurTaskName} setTaskName={setRecurTaskName}
              month={recurMonth} setMonth={setRecurMonth}
              dayType={recurDayType} setDayType={setRecurDayType}
              specificDay={recurSpecificDay} setSpecificDay={setRecurSpecificDay}
              hour={recurHour} setHour={setRecurHour}
              minute={recurMinute} setMinute={setRecurMinute}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default WizardStep1;
