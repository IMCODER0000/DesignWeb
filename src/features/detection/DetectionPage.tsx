import { useState } from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import PatternOutlinedIcon from '@mui/icons-material/PatternOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import WizardPopup from '../wizard_popup/WizardPopup';

/* ── 상수 ─────────────────────────────────────────── */

const NAV_ITEMS = [
  { icon: DashboardOutlinedIcon, label: '대시보드',      active: false },
  { icon: SearchOutlinedIcon,    label: '검출 작업',     active: true  },
  { icon: StorageOutlinedIcon,   label: '인스턴스 관리', active: false },
  { icon: PatternOutlinedIcon,   label: '패턴 관리',     active: false },
  { icon: SettingsOutlinedIcon,  label: '설정',          active: false },
];

type JobStatus = '완료' | '실행중' | '대기' | '실패';

interface Job {
  id: number;
  name: string;
  type: string;
  status: JobStatus;
  instance: string;
  patterns: number;
  date: string;
}

const JOBS: Job[] = [
  { id: 1, name: 'PROD-검출작업-001', type: '즉시 실행', status: '완료',  instance: 'PROD-DB-01',   patterns: 6, date: '2026.03.08' },
  { id: 2, name: 'DEV-검출작업-002',  type: '예약 실행', status: '실행중', instance: 'DEV-MYSQL-01', patterns: 4, date: '2026.03.09' },
  { id: 3, name: 'STAGE-검출-003',    type: '즉시 실행', status: '대기',   instance: 'STAGE-MSSQL',  patterns: 3, date: '2026.03.09' },
  { id: 4, name: 'ERP-검출작업-004',  type: '스케줄',    status: '실패',   instance: 'TIBERO-ERP',   patterns: 5, date: '2026.03.07' },
];

const STATUS_STYLE: Record<JobStatus, { label: string; color: string; bg: string; dot: string }> = {
  완료:   { label: '완료',   color: '#15803d', bg: '#f0fdf4', dot: '#22c55e' },
  실행중: { label: '실행중', color: '#1d4ed8', bg: '#eff6ff', dot: '#3b82f6' },
  대기:   { label: '대기',   color: '#92400e', bg: '#fffbeb', dot: '#f59e0b' },
  실패:   { label: '실패',   color: '#b91c1c', bg: '#fff5f5', dot: '#f87171' },
};

/* ── 컴포넌트 ─────────────────────────────────────── */

const DetectionPage = () => {
  const [wizardOpen, setWizardOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>

      {/* ── 사이드바 ── */}
      <Box sx={{
        width: 220, flexShrink: 0,
        bgcolor: '#fff', borderRight: '1px solid #e8edf3',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* 브랜드 */}
        <Box sx={{ px: 2.5, py: 2.5, borderBottom: '1px solid #f1f5f9' }}>
          <Typography sx={{ fontWeight: 800, fontSize: '15px', color: '#0f172a', letterSpacing: '-0.3px' }}>
            Dataware
          </Typography>
          <Typography sx={{ fontSize: '10.5px', color: '#94a3b8', mt: 0.25 }}>개인정보 검출 시스템</Typography>
        </Box>

        {/* 새 검출 작업 버튼 */}
        <Box sx={{ px: 2, pt: 2.5, pb: 1.5 }}>
          <Button
            fullWidth
            variant="contained"
            startIcon={<AutoFixHighIcon sx={{ fontSize: 15 }} />}
            onClick={() => setWizardOpen(true)}
            sx={{
              height: 38, borderRadius: '9px',
              fontSize: '12.5px', fontWeight: 600, textTransform: 'none',
              bgcolor: '#2563eb', boxShadow: '0 2px 8px rgba(37,99,235,0.25)',
              '&:hover': { bgcolor: '#1d4ed8', boxShadow: '0 4px 12px rgba(37,99,235,0.35)' },
            }}
          >
            검출 마법사
          </Button>
        </Box>

        {/* 네비게이션 */}
        <Box sx={{ px: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
            <Box
              key={label}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                px: 1.5, py: 1.25, borderRadius: '8px', cursor: 'pointer',
                bgcolor: active ? '#eff6ff' : 'transparent',
                borderLeft: active ? '2px solid #2563eb' : '2px solid transparent',
                color: active ? '#1e40af' : '#64748b',
                '&:hover': { bgcolor: active ? '#eff6ff' : '#f8fafc', color: active ? '#1e40af' : '#334155' },
                transition: 'all 0.12s',
              }}
            >
              <Icon sx={{ fontSize: 17, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '13px', fontWeight: active ? 600 : 400 }}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── 메인 콘텐츠 ── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* 헤더 */}
        <Box sx={{
          px: 4, py: 3, bgcolor: '#fff',
          borderBottom: '1px solid #f1f5f9', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Box>
            <Typography sx={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
              검출 작업
            </Typography>
            <Typography sx={{ fontSize: '12.5px', color: '#94a3b8', mt: 0.25 }}>
              총 {JOBS.length}개의 작업이 있습니다.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<AddIcon sx={{ fontSize: 15 }} />}
            onClick={() => setWizardOpen(true)}
            sx={{
              height: 36, borderRadius: '9px',
              fontSize: '12.5px', fontWeight: 600, textTransform: 'none',
              borderColor: '#e2e8f0', color: '#334155',
              '&:hover': { borderColor: '#2563eb', color: '#2563eb', bgcolor: '#eff6ff' },
            }}
          >
            새 작업
          </Button>
        </Box>

        {/* 작업 목록 */}
        <Box sx={{ flex: 1, overflow: 'auto', px: 4, py: 3 }}>

          {/* 목록 헤더 */}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 100px 1fr 80px 100px',
            px: 2, pb: 1, gap: 2,
          }}>
            {['작업명', '실행 유형', '상태', '인스턴스', '패턴', '날짜'].map(h => (
              <Typography key={h} sx={{ fontSize: '10.5px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {h}
              </Typography>
            ))}
          </Box>

          {/* 작업 행 */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {JOBS.map(job => {
              const s = STATUS_STYLE[job.status];
              return (
                <Box
                  key={job.id}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 100px 1fr 80px 100px',
                    alignItems: 'center', gap: 2,
                    px: 2, py: 1.75,
                    bgcolor: '#fff', borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    cursor: 'pointer',
                    transition: 'all 0.12s',
                    '&:hover': { border: '1px solid #dbeafe', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
                  }}
                >
                  <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                    {job.name}
                  </Typography>
                  <Typography sx={{ fontSize: '12px', color: '#64748b' }}>{job.type}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: s.dot, flexShrink: 0 }} />
                    <Typography sx={{ fontSize: '12px', fontWeight: 500, color: s.color }}>{s.label}</Typography>
                  </Box>
                  <Typography sx={{ fontSize: '12px', color: '#64748b', fontFamily: 'monospace' }}>{job.instance}</Typography>
                  <Chip
                    label={`${job.patterns}개`} size="small"
                    sx={{ bgcolor: '#f1f5f9', color: '#475569', fontSize: '11px', fontWeight: 600, height: 22, borderRadius: '6px' }}
                  />
                  <Typography sx={{ fontSize: '11.5px', color: '#94a3b8' }}>{job.date}</Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* 검출 마법사 팝업 */}
      <WizardPopup open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </Box>
  );
};

export default DetectionPage;
