import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import WizardSidebar from '../wizard/page/WizardSidebar';
import WizardStep1V2 from './steps/WizardStep1V2';
import WizardStep2 from './steps/WizardStep2';
import WizardStep3 from './steps/WizardStep3';
import WizardStep4 from './steps/WizardStep4';
import WizardStep5 from './steps/WizardStep5';

const STEP_META = [
  { title: '실행 설정'     },
  { title: '인스턴스 선택' },
  { title: '제외대상 필터' },
  { title: '검출패턴 선택' },
  { title: '실행 요약'     },
];

const STEP_CONTENTS = [WizardStep1V2, WizardStep2, WizardStep3, WizardStep4, WizardStep5];

const WizardPage2 = () => {
  const navigate = useNavigate();
  const [currentStep,    setCurrentStep]    = useState(0);
  const [maxReachedStep, setMaxReachedStep] = useState(0);

  const goToStep = (idx: number) => {
    setCurrentStep(idx);
    setMaxReachedStep(prev => Math.max(prev, idx));
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>

      {/* AppBar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e2e8f0', zIndex: 1201, flexShrink: 0 }}>
        <Toolbar sx={{ minHeight: '52px !important', px: 2.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', letterSpacing: '-0.3px' }}>
            Dataware
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* 기존 사이드바 */}
        <WizardSidebar currentStep={currentStep} maxReachedStep={maxReachedStep} onStepClick={goToStep} />

        {/* 메인 콘텐츠 */}
        <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* 수평 스텝 트래커 */}
          <Box sx={{
            flexShrink: 0, bgcolor: '#fff',
            px: 3.5, py: 4,
            borderBottom: '1px solid #f1f5f9',
            display: 'flex', alignItems: 'center',
          }}>
            {STEP_META.flatMap((step, idx) => {
              const isDone   = idx < currentStep;
              const isActive = idx === currentStep;
              const isFuture = idx > currentStep;

              const node = (
                <Box
                  key={`step-${idx}`}
                  onClick={() => !isFuture && goToStep(idx)}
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
          </Box>

          {/* 스텝 콘텐츠 */}
          <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
            {STEP_CONTENTS.map((Step, idx) => (
              <Box key={idx} sx={{ display: currentStep === idx ? 'flex' : 'none', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                <Step />
              </Box>
            ))}
          </Box>

          {/* 푸터 */}
          <Box sx={{
            flexShrink: 0, bgcolor: '#fff', borderTop: '1px solid #f1f5f9',
            px: 3.5, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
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
                  onClick={() => goToStep(currentStep + 1)}
                  sx={{
                    px: 3.5, height: 40, borderRadius: '10px',
                    fontSize: '13.5px', fontWeight: 600, textTransform: 'none',
                    bgcolor: '#2563eb',
                    boxShadow: '0 2px 8px rgba(37,99,235,0.25)',
                    '&:hover': { bgcolor: '#1d4ed8', boxShadow: '0 4px 12px rgba(37,99,235,0.35)' },
                  }}
                >
                  다음 단계 →
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => navigate('/')}
                  sx={{
                    px: 4, height: 40, borderRadius: '10px',
                    fontSize: '13.5px', fontWeight: 700, textTransform: 'none',
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    boxShadow: '0 2px 10px rgba(37,99,235,0.35)',
                    '&:hover': { background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)' },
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
  );
};

export default WizardPage2;
