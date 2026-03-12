import { useState } from 'react';
import { Box, Typography, Button, IconButton, Tooltip } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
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

const WizardWebPage = () => {
  const [currentStep,          setCurrentStep]          = useState(0);
  const [maxReachedStep,       setMaxReachedStep]       = useState(0);
  const [step4SelectionCount,  setStep4SelectionCount]  = useState(0);
  const [sidebarOpen,          setSidebarOpen]          = useState(true);
  const [summaryData,          setSummaryData]          = useState<WizardSummaryData>({
    step1:         DEFAULT_STEP1,
    step2Items:    [],
    step4Patterns: [],
  });

  const goToStep = (idx: number) => {
    setCurrentStep(idx);
    setMaxReachedStep(prev => Math.max(prev, idx));
  };

  const handleComplete = () => {
    // TODO: 실제 실행 API 연동
    alert('검출 작업이 실행되었습니다.');
  };

  return (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: '#f8fafc',
      overflow: 'hidden',
    }}>

      {/* ── 수평 스텝 트래커 ── */}
      <Box sx={{
        flexShrink: 0,
        bgcolor: '#fff',
        px: 3.5,
        py: 2.5,
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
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
      </Box>

      {/* ── 바디: 사이드바 + 콘텐츠 ── */}
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* 사이드바 래퍼 — 너비 트랜지션으로 열고 닫기 */}
        <Box sx={{ position: 'relative', display: 'flex', flexShrink: 0 }}>
          <Box sx={{
            width: sidebarOpen ? 210 : 0,
            overflow: 'hidden',
            transition: 'width 0.25s ease',
            flexShrink: 0,
          }}>
            <WizardPopupSidebar currentStep={currentStep} maxReachedStep={maxReachedStep} onStepClick={goToStep} />
          </Box>

          {/* 토글 버튼 — 사이드바 오른쪽 경계에 고정 */}
          <Tooltip title={sidebarOpen ? '사이드바 닫기' : '사이드바 열기'} placement="right">
            <IconButton
              onClick={() => setSidebarOpen(prev => !prev)}
              size="small"
              sx={{
                position: 'absolute',
                right: -14,
                top: 20,
                zIndex: 10,
                width: 28, height: 28,
                bgcolor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '50%',
                boxShadow: '0 1px 4px rgba(0,0,0,0.10)',
                color: '#64748b',
                '&:hover': { bgcolor: '#f1f5f9', color: '#0f172a', borderColor: '#94a3b8' },
                transition: 'all 0.15s',
              }}
            >
              {sidebarOpen
                ? <ChevronLeftIcon  sx={{ fontSize: 16 }} />
                : <ChevronRightIcon sx={{ fontSize: 16 }} />
              }
            </IconButton>
          </Tooltip>
        </Box>

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#f8fafc' }}>

          {/* 스텝 콘텐츠 — 모든 스텝 마운트 유지로 상태 보존 */}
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

          {/* ── 푸터 ── */}
          <Box sx={{
            flexShrink: 0,
            bgcolor: '#fff',
            borderTop: '1px solid #f1f5f9',
            px: 3.5, py: 2.5,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            {/* 진행 점 */}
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
  );
};

export default WizardWebPage;
