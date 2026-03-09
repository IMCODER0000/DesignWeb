import { useState } from 'react';
import { Box, Drawer, Typography, Collapse } from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckIcon from '@mui/icons-material/Check';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import PatternOutlinedIcon from '@mui/icons-material/PatternOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const DRAWER_WIDTH = 230;

const STEPS = [
  { label: '실행 설정',     desc: '실행 방식 선택'     },
  { label: '인스턴스 선택', desc: 'DB 연결 설정'        },
  { label: '제외 필터',     desc: '제외 대상 필터 설정' },
  { label: '검출패턴 선택', desc: '검출 패턴 지정'      },
  { label: '실행 요약',     desc: '설정 확인 및 실행'   },
];

const NAV_ITEMS = [
  { icon: DashboardOutlinedIcon, label: '대시보드'      },
  { icon: StorageOutlinedIcon,   label: '인스턴스 관리' },
  { icon: PatternOutlinedIcon,   label: '패턴 관리'     },
  { icon: SettingsOutlinedIcon,  label: '설정'          },
];

interface WizardSidebarProps {
  currentStep: number;
  maxReachedStep?: number;
  onStepClick?: (idx: number) => void;
}

const WizardSidebar = ({ currentStep, maxReachedStep, onStepClick }: WizardSidebarProps) => {
  const [wizardOpen, setWizardOpen] = useState(true);
  const reached = maxReachedStep ?? currentStep;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH, flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH, boxSizing: 'border-box',
          borderRight: '1px solid #e8edf3', bgcolor: '#fff',
          position: 'relative', overflow: 'auto',
          display: 'flex', flexDirection: 'column',
        },
      }}
    >
      {/* 브랜드 */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 2, borderBottom: '1px solid #f1f5f9', flexShrink: 0 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#0f172a', letterSpacing: '-0.3px' }}>
          Dataware
        </Typography>
        <Typography sx={{ fontSize: '10.5px', color: '#94a3b8', mt: 0.25 }}>개인정보 검출 시스템</Typography>
      </Box>

      {/* 일반 메뉴 */}
      <Box sx={{ px: 1.5, pt: 2, pb: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {NAV_ITEMS.map(({ icon: Icon, label }) => (
          <Box
            key={label}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5,
              px: 1.5, py: 1.25, borderRadius: '8px',
              cursor: 'pointer', color: '#64748b',
              '&:hover': { bgcolor: '#f8fafc', color: '#334155' },
              transition: 'all 0.12s',
            }}
          >
            <Icon sx={{ fontSize: 17, flexShrink: 0 }} />
            <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>{label}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={{ height: '1px', bgcolor: '#f1f5f9', mx: 2, my: 1 }} />

      {/* 실행 마법사 드롭다운 */}
      <Box sx={{ px: 1.5, pb: 2 }}>

        {/* 드롭다운 헤더 */}
        <Box
          onClick={() => setWizardOpen(p => !p)}
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            px: 1.5, py: 1.25, borderRadius: '8px',
            cursor: 'pointer',
            bgcolor: wizardOpen ? '#eff6ff' : 'transparent',
            '&:hover': { bgcolor: wizardOpen ? '#dbeafe' : '#f8fafc' },
            transition: 'all 0.12s',
          }}
        >
          <Box sx={{
            width: 24, height: 24, borderRadius: '6px', flexShrink: 0,
            bgcolor: wizardOpen ? '#2563eb' : '#f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}>
            <AutoFixHighIcon sx={{ fontSize: 13, color: wizardOpen ? '#fff' : '#94a3b8' }} />
          </Box>
          <Typography sx={{ fontSize: '13px', fontWeight: 600, color: wizardOpen ? '#1e40af' : '#334155', flex: 1 }}>
            실행 마법사
          </Typography>
          <ExpandMoreIcon sx={{
            fontSize: 15, color: '#94a3b8', flexShrink: 0,
            transform: wizardOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s',
          }} />
        </Box>

        {/* 진행률 바 */}
        <Collapse in={wizardOpen} timeout={200}>
          <Box sx={{ px: 1.5, pt: 1.25, pb: 0.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography sx={{ fontSize: '10px', color: '#94a3b8' }}>진행 현황</Typography>
              <Typography sx={{ fontSize: '10px', fontWeight: 600, color: '#2563eb' }}>
                {currentStep + 1} / {STEPS.length}
              </Typography>
            </Box>
            <Box sx={{ height: 3, bgcolor: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
              <Box sx={{
                height: '100%', borderRadius: 4, bgcolor: '#2563eb',
                width: `${((currentStep + 1) / STEPS.length) * 100}%`,
                transition: 'width 0.4s ease',
              }} />
            </Box>
          </Box>

          {/* 스텝 목록 */}
          <Box sx={{ pt: 0.5, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
            {STEPS.map((step, idx) => {
              const isDone   = idx < currentStep;
              const isActive = idx === currentStep;
              const isFuture = idx > reached;

              return (
                <Box
                  key={step.label}
                  onClick={() => !isFuture && onStepClick?.(idx)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    pl: 3, pr: 1.5, py: 1,
                    borderRadius: '8px',
                    cursor: isFuture ? 'default' : 'pointer',
                    bgcolor: isActive ? '#f0f6ff' : 'transparent',
                    borderLeft: isActive ? '2px solid #2563eb' : '2px solid transparent',
                    opacity: isFuture ? 0.4 : 1,
                    transition: 'all 0.12s',
                    '&:hover': !isFuture ? { bgcolor: isActive ? '#e8f0fe' : '#f8fafc' } : {},
                  }}
                >
                  <Box sx={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    bgcolor: isDone ? '#2563eb' : isActive ? '#2563eb' : '#e8edf3',
                    transition: 'all 0.2s',
                  }}>
                    {isDone
                      ? <CheckIcon sx={{ fontSize: 10, color: '#fff' }} />
                      : <Typography sx={{ fontSize: '9px', fontWeight: 700, color: isActive ? '#fff' : '#94a3b8', lineHeight: 1 }}>{idx + 1}</Typography>
                    }
                  </Box>
                  <Typography sx={{
                    fontSize: '12px',
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#1e40af' : isDone ? '#475569' : '#94a3b8',
                  }}>
                    {step.label}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Collapse>
      </Box>
    </Drawer>
  );
};

export default WizardSidebar;
