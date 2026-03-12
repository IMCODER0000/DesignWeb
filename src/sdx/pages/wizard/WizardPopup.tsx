import { useState } from 'react';
import { Box, Slide, Typography, Button, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import WizardPopupSidebar from './WizardPopupSidebar';
import WizardStep1 from './steps/WizardStep1';
import WizardStep2 from './steps/WizardStep2';
import WizardStep3 from './steps/WizardStep3';
import WizardStep4, { type Step1State } from './steps/WizardStep4';
import WizardStep5, { type WizardSummaryData } from './steps/WizardStep5';

const DEFAULT_STEP1: Step1State = {
  executionType: 'immediate', taskName: '',
  schedDay: '', schedHour: '', schedMinute: '',
  recurMonth: 'every', recurDayType: 'daily',
  recurSpecificDay: '', recurHour: '', recurMinute: '',
};

const STEP_META = [
  { title: '인스턴스 선택', desc: '연결할 데이터베이스 인스턴스를 선택하고 계정 정보를 입력하세요.' },
  { title: '제외대상 필터', desc: '검출 시 제외할 필터를 설정하세요.'                              },
  { title: '검출패턴 선택', desc: '검출에 사용할 패턴을 선택하세요.'                               },
  { title: '실행 설정',     desc: '실행 방식을 선택하고 세부 설정을 완료하세요.'                   },
  { title: '실행 요약',     desc: '설정된 내용을 확인하고 검출 작업을 실행하세요.'                  },
];

const STEP_COUNT = STEP_META.length;

interface WizardPopupProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

const WizardPopup = ({ open, onClose, onComplete }: WizardPopupProps) => {
  const [currentStep,       setCurrentStep]       = useState(0);
  const [maxReachedStep,    setMaxReachedStep]    = useState(0);
  const [step4SelectionCount, setStep4SelectionCount] = useState(0);
  const [summaryData, setSummaryData] = useState<WizardSummaryData>({
    step1:         DEFAULT_STEP1,
    step2Items:    [],
    step4Patterns: [],
  });

  const goToStep = (idx: number) => {
    setCurrentStep(idx);
    setMaxReachedStep(prev => Math.max(prev, idx));
  };

  const handleClose = () => {
    setCurrentStep(0);
    setMaxReachedStep(0);
    setSummaryData({ step1: DEFAULT_STEP1, step2Items: [], step4Patterns: [] });
    onClose();
  };

  const handleComplete = () => {
    onComplete?.();
    handleClose();
  };

  return (
    <Slide direction="up" in={open} mountOnEnter unmountOnExit timeout={380}>
      <Box sx={{ position: 'fixed', inset: 0, zIndex: 1200, display: 'flex', flexDirection: 'column' }}>

        {/* Backdrop */}
        <Box
          onClick={handleClose}
          sx={{ flex: 1, bgcolor: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)', cursor: 'pointer' }}
        />

        {/* Popup body */}
        <Box sx={{
          height: '96vh',
          bgcolor: '#f8fafc',
          borderRadius: '20px 20px 0 0',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 -16px 60px rgba(0,0,0,0.16), 0 -2px 12px rgba(0,0,0,0.06)',
        }}>

          {/* Drag handle */}
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5, pb: 1, bgcolor: '#fff', flexShrink: 0 }}>
            <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: '#dde3ed' }} />
          </Box>

          {/* Horizontal step tracker */}
          <Box sx={{
            flexShrink: 0,
            bgcolor: '#fff',
            px: 3.5,
            py: 4,
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
          }}>
            {STEP_META.flatMap((step, idx) => {
              const isDone   = idx < currentStep;
              const isActive = idx === currentStep;
              const isFuture = idx > currentStep;

              const node = (
                <Box
                  key={`step-${idx}`}
                  onClick={() => !isFuture && setCurrentStep(idx)}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: isFuture ? 'default' : 'pointer', flexShrink: 0 }}
                >
                  <Box sx={{
                    width: 26, height: 26, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    bgcolor: isDone || isActive ? '#2563eb' : '#f1f5f9',
                    transition: 'background-color 0.2s',
                  }}>
                    {isDone
                      ? <CheckIcon sx={{ fontSize: 13, color: '#fff' }} />
                      : <Typography sx={{ fontSize: '11px', fontWeight: 700, color: isActive ? '#fff' : '#94a3b8' }}>{idx + 1}</Typography>
                    }
                  </Box>
                  <Typography sx={{
                    fontSize: '12.5px',
                    fontWeight: isActive ? 600 : isDone ? 500 : 400,
                    color: isActive ? '#0f172a' : isDone ? '#475569' : '#94a3b8',
                    whiteSpace: 'nowrap',
                  }}>
                    {step.title}
                  </Typography>
                </Box>
              );

              if (idx < STEP_META.length - 1) {
                return [
                  node,
                  <Box key={`line-${idx}`} sx={{
                    flex: 1, height: 1.5, mx: 1.5, borderRadius: 1,
                    bgcolor: idx < currentStep ? '#2563eb' : '#e2e8f0',
                    transition: 'background-color 0.35s',
                    minWidth: 20,
                  }} />,
                ];
              }
              return [node];
            })}
            <IconButton
              onClick={handleClose}
              size="small"
              sx={{
                ml: 2, flexShrink: 0,
                color: '#64748b', bgcolor: '#f1f5f9',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                width: 40, height: 40,
                '&:hover': { bgcolor: '#e2e8f0', color: '#0f172a' },
              }}
            >
              <CloseIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Box>

          {/* Body: sidebar + content */}
          <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            <WizardPopupSidebar currentStep={currentStep} maxReachedStep={maxReachedStep} onStepClick={goToStep} />

            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#f8fafc' }}>

              {/* Scrollable content — all steps stay mounted to preserve state */}
              <Box sx={{ flex: 1, overflow: 'auto', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                {Array.from({ length: STEP_COUNT }, (_, idx) => idx).map((idx) => (
                  <Box key={idx} sx={{ display: currentStep === idx ? 'flex' : 'none', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                    {idx === 0 ? (
                      <WizardStep1 onSelectionChange={items => setSummaryData(prev => ({ ...prev, step2Items: items }))} />
                    ) : idx === 1 ? (
                      <WizardStep2 />
                    ) : idx === 2 ? (
                      <WizardStep3 onSelectionChange={(count, patterns) => {
                        setStep4SelectionCount(count);
                        setSummaryData(prev => ({ ...prev, step4Patterns: patterns }));
                      }} />
                    ) : idx === 3 ? (
                      <WizardStep4 onStateChange={s => setSummaryData(prev => ({ ...prev, step1: s }))} />
                    ) : (
                      <WizardStep5 summaryData={summaryData} />
                    )}
                  </Box>
                ))}
              </Box>

              {/* Footer */}
              <Box sx={{
                flexShrink: 0,
                bgcolor: '#fff',
                borderTop: '1px solid #f1f5f9',
                px: 3.5, py: 4,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                {/* Progress dots */}
                <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                  {STEP_META.map((_, idx) => (
                    <Box key={idx} sx={{
                      height: 3, borderRadius: 2,
                      width: idx === currentStep ? 24 : 8,
                      bgcolor: idx <= currentStep ? '#2563eb' : '#e2e8f0',
                      opacity: idx > currentStep ? 0.4 : 1,
                      transition: 'all 0.3s ease',
                    }} />
                  ))}
                </Box>

                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  {currentStep > 0 && (
                    <Button
                      variant="outlined"
                      onClick={() => goToStep(currentStep - 1)}
                      sx={{
                        px: 3, height: 40, borderRadius: '10px',
                        fontSize: '13.5px', fontWeight: 600, textTransform: 'none',
                        borderColor: '#e2e8f0', color: '#334155',
                        '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' },
                      }}
                    >
                      이전
                    </Button>
                  )}
                  {currentStep < STEP_META.length - 1 ? (
                    <Button
                      variant="contained"
                      disabled={currentStep === 2 && step4SelectionCount === 0}
                      onClick={() => goToStep(currentStep + 1)}
                      sx={{
                        px: 3.5, height: 40, borderRadius: '10px',
                        fontSize: '13.5px', fontWeight: 600, textTransform: 'none',
                        bgcolor: '#2563eb',
                        boxShadow: '0 2px 8px rgba(37,99,235,0.25)',
                        '&:hover': { bgcolor: '#1d4ed8', boxShadow: '0 4px 12px rgba(37,99,235,0.35)' },
                        '&.Mui-disabled': { bgcolor: '#e2e8f0', color: '#94a3b8', boxShadow: 'none' },
                      }}
                    >
                      다음 단계 →
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleComplete}
                      sx={{
                        px: 4, height: 40, borderRadius: '10px',
                        fontSize: '13.5px', fontWeight: 700, textTransform: 'none',
                        background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                        boxShadow: '0 2px 10px rgba(37,99,235,0.35)',
                        '&:hover': { background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)', boxShadow: '0 4px 16px rgba(37,99,235,0.45)' },
                      }}
                    >
                      실행 →
                    </Button>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Slide>
  );
};

export default WizardPopup;
