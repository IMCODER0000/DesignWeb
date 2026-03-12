import { useState } from 'react';
import { Box, Typography, Chip, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BoltIcon from '@mui/icons-material/Bolt';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import RepeatIcon from '@mui/icons-material/Repeat';
import DbTypeIcon from '../../../components/DbTypeIcon';
import { DB_TYPE_MAP } from '../../../data/dbTypeMap';
import type { Step1State } from './WizardStep4';
import type { SelectedPattern } from './WizardStep3';
import type { WizardDbItem } from '../../../api/wizardApi';

export interface WizardSummaryData {
  step1:         Step1State;
  step2Items:    WizardDbItem[];
  step4Patterns: SelectedPattern[];
}

/* ── 실행 방식 설정 ────────────────────────────────────────── */
const EXEC_CONFIG = {
  immediate: { label: '즉시 실행',   color: '#e0784e', bg: '#fff7ed', border: '#fed7aa', Icon: BoltIcon        },
  scheduled: { label: '예약 실행',   color: '#2563c4', bg: '#eff6ff', border: '#bfdbfe', Icon: CalendarTodayIcon },
  recurring: { label: '스케줄 실행', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', Icon: RepeatIcon       },
};

/* ── 제외 필터 요약 (Step3 정적 데이터) ────────────────────── */
const FILTER_SUMMARY = [
  { dbType: '0001', label: 'Oracle',        ruleCount: 5 },
  { dbType: '0011', label: 'MySQL',         ruleCount: 5 },
  { dbType: '0006', label: 'MS SQL Server', ruleCount: 5 },
  { dbType: '0014', label: 'PostgreSQL',    ruleCount: 5 },
  { dbType: '0013', label: 'Tibero',        ruleCount: 5 },
];
const TOTAL_FILTER_RULES = FILTER_SUMMARY.reduce((s, f) => s + f.ruleCount, 0);

/* ── Accordion ─────────────────────────────────────────────── */
const Accordion = ({
  label, badge, accent = '#2563eb', children, defaultOpen = false,
}: {
  label: string; badge: string; accent?: string; children: React.ReactNode; defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Box sx={{ bgcolor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
      <Box
        onClick={() => setOpen(p => !p)}
        sx={{
          px: 2.5, py: 1.75,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', userSelect: 'none',
          transition: 'background 0.12s',
          '&:hover': { bgcolor: '#fafbfc' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 3, height: 16, borderRadius: 2, bgcolor: accent, flexShrink: 0 }} />
          <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>{label}</Typography>
          <Typography sx={{ fontSize: '11.5px', color: '#94a3b8' }}>{badge}</Typography>
        </Box>
        <ExpandMoreIcon sx={{
          fontSize: 16, color: '#cbd5e1', flexShrink: 0,
          transform: open ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.2s',
        }} />
      </Box>
      <Collapse in={open} timeout={200}>
        <Box sx={{ px: 2.5, pb: 2.5, borderTop: '1px solid #f8fafc' }}>{children}</Box>
      </Collapse>
    </Box>
  );
};

/* ── 인스턴스 카드 ────────────────────────────────────────── */
const InstanceCard = ({ dbNm, instNm, dbType, accent = '#f8fafc', borderColor = '#f1f5f9' }: {
  dbNm: string; instNm: string; dbType: string; accent?: string; borderColor?: string;
}) => {
  const info = DB_TYPE_MAP[dbType];
  const color = info?.color ?? '#64748b';
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1.5,
      px: 1.5, py: 1.25,
      bgcolor: accent, borderRadius: '10px', border: `1px solid ${borderColor}`,
    }}>
      <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: `${color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <DbTypeIcon dbType={dbType} size={18} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a' }}>{dbNm}</Typography>
        <Typography sx={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>{instNm}</Typography>
      </Box>
      <Box sx={{ px: 1, py: 0.25, borderRadius: '5px', bgcolor: `${color}15`, border: `1px solid ${color}30` }}>
        <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color }}>{info?.label ?? dbType}</Typography>
      </Box>
    </Box>
  );
};

/* ── WizardStep5 ────────────────────────────────────────────── */
const WizardStep5 = ({ summaryData }: { summaryData: WizardSummaryData }) => {
  const { step1, step2Items, step4Patterns } = summaryData;
  const exec = EXEC_CONFIG[step1.executionType];

  // 통계
  const patternCount  = step4Patterns.length;
  const instanceCount = step2Items.length;
  const dbTypeCount   = new Set(step2Items.map(i => i.dbType)).size;
  const isReady       = patternCount > 0 && instanceCount > 0;

  // 실행 방식 뱃지 라벨
  const execScheduleLabel = (() => {
    if (step1.executionType === 'scheduled') {
      const d = step1.schedDay, h = step1.schedHour, m = step1.schedMinute;
      if (d || h || m) return `${d || '-'}일 ${h || '-'}시 ${m || '-'}분`;
    }
    if (step1.executionType === 'recurring') {
      const monthLabel = step1.recurMonth === 'every' ? '매월' : `${step1.recurMonth}월`;
      const dayLabel   = { daily: '매일', weekday: '평일', weekend: '주말', specific: `${step1.recurSpecificDay}일` }[step1.recurDayType];
      const timeLabel  = step1.recurHour ? `${step1.recurHour}시 ${step1.recurMinute || '0'}분` : '';
      return [monthLabel, dayLabel, timeLabel].filter(Boolean).join(' · ');
    }
    return '';
  })();

  // Step4 패턴을 그룹별로 묶기
  const patternGroups = step4Patterns.reduce<Record<string, { subtitle: string; names: string[] }>>((acc, p) => {
    if (!acc[p.groupTitle]) acc[p.groupTitle] = { subtitle: p.subtitle, names: [] };
    acc[p.groupTitle].names.push(p.detailName);
    return acc;
  }, {});

  const taskNameDisplay = step1.taskName || '(작업명 미입력)';

  return (
    <Box sx={{ px: 2.5, py: 2.5, flex: 1, minHeight: 0, display: 'flex' }}>
      <Box sx={{
        width: '100%',
        borderRadius: '18px',
        border: '1px solid #e8edf3',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        overflow: 'hidden',
        bgcolor: '#fff',
      }}>

        {/* ════ LEFT PANEL ════ */}
        <Box sx={{
          width: 520, flexShrink: 0,
          bgcolor: '#fff',
          borderRight: '1px solid #f1f5f9',
          display: 'flex', flexDirection: 'column',
        }}>

          {/* 헤더 */}
          <Box sx={{ px: 3, pt: 3.5, pb: 3, borderBottom: '1px solid #f1f5f9' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
              {/* 실행 방식 뱃지 */}
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', gap: 0.75,
                px: 1.25, py: 0.4,
                bgcolor: exec.bg, borderRadius: '20px',
                border: `1px solid ${exec.border}`,
              }}>
                <exec.Icon sx={{ fontSize: 11, color: exec.color }} />
                <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: exec.color, letterSpacing: '0.03em' }}>
                  {exec.label}
                </Typography>
              </Box>
              {/* 준비 상태 */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <Box sx={{
                  width: 6, height: 6, borderRadius: '50%',
                  bgcolor: isReady ? '#22c55e' : '#f59e0b',
                  boxShadow: isReady ? '0 0 6px rgba(34,197,94,0.5)' : '0 0 6px rgba(245,158,11,0.5)',
                }} />
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 500 }}>
                  {isReady ? '준비 완료' : '설정 미완료'}
                </Typography>
              </Box>
            </Box>

            {/* 작업명 */}
            <Typography sx={{
              fontSize: '17px', fontWeight: 800, color: step1.taskName ? '#0f172a' : '#94a3b8',
              letterSpacing: '-0.02em', lineHeight: 1.25, mb: 0.75,
            }}>
              {taskNameDisplay}
            </Typography>

            {/* 메타 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{exec.label}</Typography>
              {execScheduleLabel && (
                <>
                  <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: '#e2e8f0' }} />
                  <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{execScheduleLabel}</Typography>
                </>
              )}
              <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: '#e2e8f0' }} />
              <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>개인정보 검출</Typography>
            </Box>
          </Box>

          {/* 통계 그리드 */}
          <Box sx={{ px: 2.5, py: 2.5, flex: 1 }}>
            <Typography sx={{ fontSize: '10px', fontWeight: 600, color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase', mb: 1.75 }}>
              Summary
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
              {[
                { v: patternCount,        l: '검출 패턴',    accent: '#2563eb' },
                { v: instanceCount,       l: '인스턴스',     accent: '#0ea5e9' },
                { v: dbTypeCount,         l: 'DB 유형',      accent: '#10b981' },
                { v: FILTER_SUMMARY.length, l: '필터 DB',    accent: '#f43f5e' },
                { v: TOTAL_FILTER_RULES,  l: '필터 규칙',    accent: '#f43f5e' },
                { v: isReady ? '준비' : '대기', l: '실행 상태', accent: isReady ? '#22c55e' : '#f59e0b', isText: true },
              ].map(({ v, l, accent, isText }) => (
                <Box key={l} sx={{
                  px: 1.75, py: 1.75,
                  bgcolor: '#f8fafc',
                  border: '1px solid #f1f5f9',
                  borderRadius: '12px',
                }}>
                  <Typography sx={{
                    fontSize: isText ? '18px' : '26px',
                    fontWeight: 800,
                    color: isText ? (isReady ? '#16a34a' : '#f59e0b') : '#0f172a',
                    letterSpacing: '-0.03em', lineHeight: 1,
                  }}>
                    {typeof v === 'number' ? v.toLocaleString() : v}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.75 }}>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: accent, flexShrink: 0 }} />
                    <Typography sx={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>{l}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* ════ RIGHT PANEL ════ */}
        <Box sx={{ flex: 1, bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* 패널 헤더 */}
          <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #f1f5f9', bgcolor: '#fff', flexShrink: 0 }}>
            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>설정 상세</Typography>
            <Typography sx={{ fontSize: '11px', color: '#94a3b8', mt: 0.25 }}>항목을 클릭하면 상세 내용을 확인할 수 있습니다</Typography>
          </Box>

          {/* 아코디언 목록 */}
          <Box sx={{ flex: 1, overflow: 'auto', px: 2.5, py: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>

            {/* ── 실행 설정 ── */}
            <Accordion
              label="실행 설정"
              badge={`${exec.label}${execScheduleLabel ? ' · ' + execScheduleLabel : ''}`}
              accent="#f97316"
              defaultOpen
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, pt: 1.75 }}>
                {[
                  { k: '작업명',    v: taskNameDisplay },
                  { k: '실행 방식', v: exec.label      },
                  ...(step1.executionType === 'scheduled' ? [
                    { k: '실행 일시', v: `${step1.schedDay || '-'}일 ${step1.schedHour || '-'}시 ${step1.schedMinute || '-'}분` },
                  ] : []),
                  ...(step1.executionType === 'recurring' ? [
                    { k: '반복 월',   v: step1.recurMonth === 'every' ? '매월' : `${step1.recurMonth}월` },
                    { k: '반복 주기', v: { daily: '매일', weekday: '평일', weekend: '주말', specific: `매월 ${step1.recurSpecificDay || '-'}일` }[step1.recurDayType] },
                    { k: '실행 시간', v: `${step1.recurHour || '-'}시 ${step1.recurMinute || '-'}분` },
                  ] : []),
                ].map(({ k, v }) => (
                  <Box key={k} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Typography sx={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 500, width: 72, flexShrink: 0, pt: '1px' }}>{k}</Typography>
                    <Typography sx={{ fontSize: '13px', color: step1.taskName || k !== '작업명' ? '#1e293b' : '#94a3b8', fontWeight: 600 }}>{v}</Typography>
                  </Box>
                ))}
              </Box>
            </Accordion>

            {/* ── 대상 인스턴스 ── */}
            <Accordion
              label="대상 인스턴스"
              badge={instanceCount > 0 ? `${instanceCount}개 선택됨` : '선택 없음'}
              accent="#0ea5e9"
            >
              {instanceCount === 0 ? (
                <Box sx={{ py: 2.5, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>선택된 인스턴스가 없습니다.</Typography>
                  <Typography sx={{ fontSize: '11.5px', color: '#cbd5e1', mt: 0.5 }}>2단계에서 인스턴스를 선택하세요.</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, pt: 1.75 }}>
                  {step2Items.map(item => (
                    <InstanceCard
                      key={item.dbId}
                      dbNm={item.dbNm}
                      instNm={item.instNm}
                      dbType={item.dbType}
                    />
                  ))}
                </Box>
              )}
            </Accordion>

            {/* ── 제외 대상 필터 ── */}
            <Accordion
              label="제외 대상 필터"
              badge={`${FILTER_SUMMARY.length}개 DB 유형 · ${TOTAL_FILTER_RULES}개 규칙`}
              accent="#f43f5e"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, pt: 1.75 }}>
                {FILTER_SUMMARY.map(f => (
                  <Box key={f.dbType} sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    px: 1.5, py: 1.25,
                    bgcolor: '#fff5f5', borderRadius: '10px', border: '1px solid #ffe4e6',
                  }}>
                    <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid #ffe4e6' }}>
                      <DbTypeIcon dbType={f.dbType} size={18} />
                    </Box>
                    <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a', flex: 1 }}>{f.label}</Typography>
                    <Chip
                      label={`${f.ruleCount}개 규칙`} size="small"
                      sx={{ bgcolor: '#ffe4e6', color: '#f43f5e', fontSize: '11px', fontWeight: 700, height: 22, border: '1px solid #fecdd3', borderRadius: '6px' }}
                    />
                  </Box>
                ))}
              </Box>
            </Accordion>

            {/* ── 검출 패턴 ── */}
            <Accordion
              label="검출 패턴"
              badge={patternCount > 0 ? `${patternCount}개 선택됨` : '선택 없음'}
              accent="#2563eb"
            >
              {patternCount === 0 ? (
                <Box sx={{ py: 2.5, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>선택된 패턴이 없습니다.</Typography>
                  <Typography sx={{ fontSize: '11.5px', color: '#cbd5e1', mt: 0.5 }}>4단계에서 검출 패턴을 선택하세요.</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.75 }}>
                  {Object.entries(patternGroups).map(([groupTitle, { subtitle, names }]) => (
                    <Box key={groupTitle}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                        <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {groupTitle}
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#cbd5e1' }}>·</Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{subtitle}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {names.map(name => (
                          <Chip key={name} label={name} size="small" sx={{
                            bgcolor: '#eff6ff', color: '#1e40af', fontSize: '11.5px',
                            fontWeight: 600, height: 22, border: '1px solid #bfdbfe', borderRadius: '6px',
                          }} />
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Accordion>

          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default WizardStep5;
