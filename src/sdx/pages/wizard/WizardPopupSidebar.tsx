import { Box, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

const STEPS = [
  { label: '인스턴스 선택', desc: 'DB 연결 설정'        },
  { label: '제외 필터',     desc: '제외 대상 필터 설정' },
  { label: '검출패턴 선택', desc: '검출 패턴 지정'      },
  { label: '실행 설정',     desc: '실행 방식 선택'      },
  { label: '실행 요약',     desc: '설정 확인 및 실행'   },
];

interface WizardPopupSidebarProps {
  currentStep: number;
  maxReachedStep: number;
  onStepClick: (step: number) => void;
}

const WizardPopupSidebar = ({ currentStep, maxReachedStep, onStepClick }: WizardPopupSidebarProps) => {
  const progressPct = Math.round(((currentStep + 1) / STEPS.length) * 100);

  return (
    <Box sx={{
      width: 210,
      flexShrink: 0,
      borderRight: '1px solid #f1f5f9',
      bgcolor: '#fff',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      pt: 2.5,
      pb: 2,
    }}>

      {/* Progress section */}
      <Box sx={{ px: 2.5, mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={{
            fontSize: '10.5px', fontWeight: 600, color: '#94a3b8',
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            진행 현황
          </Typography>
          <Typography sx={{ fontSize: '11.5px', fontWeight: 700, color: '#2563eb' }}>
            {progressPct}%
          </Typography>
        </Box>
        <Box sx={{ height: 4, bgcolor: '#f1f5f9', borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{
            height: '100%', borderRadius: 2,
            background: 'linear-gradient(90deg, #60a5fa, #2563eb)',
            width: `${progressPct}%`,
            transition: 'width 0.4s ease',
          }} />
        </Box>
        <Typography sx={{ fontSize: '11px', color: '#94a3b8', mt: 0.75 }}>
          {currentStep + 1} / {STEPS.length} 단계
        </Typography>
      </Box>

      {/* Step list */}
      <Box sx={{ px: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {STEPS.map((step, idx) => {
          const isDone    = idx < currentStep;
          const isActive  = idx === currentStep;
          const isVisited = idx <= maxReachedStep && idx > currentStep; // 방문했지만 현재가 아닌 스텝
          const isFuture  = idx > maxReachedStep;

          return (
            <Box
              key={step.label}
              onClick={() => !isFuture && onStepClick(idx)}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                px: 1.5, py: 1.25,
                borderRadius: '8px',
                cursor: isFuture ? 'not-allowed' : 'pointer',
                bgcolor: isActive ? '#eff6ff' : isDone ? '#f0fdf4' : isVisited ? '#fffbeb' : 'transparent',
                borderLeft: isActive ? '3px solid #2563eb' : isDone ? '3px solid #22c55e' : isVisited ? '3px solid #f59e0b' : '3px solid transparent',
                opacity: isFuture ? 0.3 : 1,
                transition: 'all 0.15s',
                '&:hover': !isFuture ? { bgcolor: isActive ? '#dbeafe' : isDone ? '#dcfce7' : isVisited ? '#fef3c7' : '#f8fafc' } : {},
              }}
            >
              {/* Step circle */}
              <Box sx={{
                width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: isActive ? '#2563eb' : isDone ? '#dcfce7' : isVisited ? '#fef9c3' : '#f1f5f9',
                border: isDone && !isActive ? '2px solid #22c55e' : isVisited ? '2px solid #f59e0b' : 'none',
                boxShadow: isActive ? '0 0 0 4px rgba(37,99,235,0.18)' : isDone ? '0 0 0 3px rgba(34,197,94,0.15)' : isVisited ? '0 0 0 3px rgba(245,158,11,0.2)' : 'none',
                transition: 'all 0.2s',
              }}>
                {isDone
                  ? <CheckIcon sx={{ fontSize: 13, color: '#16a34a' }} />
                  : isVisited
                    ? <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#b45309', lineHeight: 1 }}>{idx + 1}</Typography>
                    : <Typography sx={{ fontSize: '11px', fontWeight: 700, color: isActive ? '#fff' : '#94a3b8', lineHeight: 1 }}>{idx + 1}</Typography>
                }
              </Box>

              {/* Text */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography sx={{
                    fontSize: '12.5px',
                    fontWeight: isActive ? 700 : isDone ? 600 : 400,
                    color: isActive ? '#1e40af' : isDone ? '#15803d' : isVisited ? '#92400e' : '#cbd5e1',
                    lineHeight: 1.3,
                  }}>
                    {step.label}
                  </Typography>
                  {(isDone || isVisited) && (
                    <Box sx={{
                      px: 0.75, py: 0.1,
                      borderRadius: '4px',
                      bgcolor: isDone ? '#22c55e' : '#f59e0b',
                      flexShrink: 0,
                    }}>
                      <Typography sx={{ fontSize: '9.5px', fontWeight: 700, color: '#fff', lineHeight: 1.5 }}>
                        {isDone ? '완료' : '방문'}
                      </Typography>
                    </Box>
                  )}
                </Box>
                <Typography sx={{ fontSize: '11px', color: isActive ? '#60a5fa' : isDone ? '#16a34a' : isVisited ? '#d97706' : '#e2e8f0', mt: '1px' }}>
                  {isDone ? '클릭하여 수정 가능' : isVisited ? '클릭하여 돌아가기' : step.desc}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default WizardPopupSidebar;
