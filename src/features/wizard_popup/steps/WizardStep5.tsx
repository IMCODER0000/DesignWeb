import { useState } from 'react';
import { Box, Typography, Chip, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BoltIcon from '@mui/icons-material/Bolt';

/* ── data ───────────────────────────────────────────────────────── */
const executionConfig = {
  '즉시실행':    { label: '즉시 실행',   color: '#2563eb', bg: '#eff6ff',  border: '#bfdbfe' },
  '예약실행':    { label: '예약 실행',   color: '#0369a1', bg: '#f0f9ff',  border: '#bae6fd' },
  '스케줄 실행': { label: '스케줄 실행', color: '#6d28d9', bg: '#f5f3ff',  border: '#ddd6fe' },
};

const SUMMARY = {
  executionType: '즉시실행' as keyof typeof executionConfig,
  taskName:      'PROD-검출작업-001',
  createdAt:     '2026.03.08',
  patterns: {
    total: 6,
    groups: [
      { name: '고유식별정보', items: ['주민등록번호', '여권번호', '운전면허번호', '외국인등록번호'] },
      { name: '민감정보',     items: ['건강정보', '금융정보'] },
    ],
  },
  instances: {
    count: 3, tableCount: 142, columnCount: 1840,
    list: [
      { name: 'PROD-DB-01',   db: 'ORCL',      type: 'oracle',     tables: 58,  columns: 740  },
      { name: 'DEV-MYSQL-01', db: 'dev_app',   type: 'mysql',      tables: 41,  columns: 530  },
      { name: 'STAGE-MSSQL',  db: 'StageDB',   type: 'mssql',      tables: 43,  columns: 570  },
    ],
  },
  excluded: {
    count: 2, tableCount: 8, columnCount: 23,
    list: [
      { name: 'DATA-PG-MAIN', db: 'datastore', type: 'postgresql', filters: 2 },
      { name: 'TIBERO-ERP',   db: 'ERP_DB',    type: 'tibero',     filters: 1 },
    ],
  },
};

const dbMeta: Record<string, { label: string; color: string; bg: string }> = {
  oracle:     { label: 'ORA', color: '#c2410c', bg: '#fff7ed' },
  mysql:      { label: 'MY',  color: '#1d4ed8', bg: '#eff6ff' },
  mssql:      { label: 'SQL', color: '#3730a3', bg: '#eef2ff' },
  postgresql: { label: 'PG',  color: '#0369a1', bg: '#f0f9ff' },
  tibero:     { label: 'TIB', color: '#7c3aed', bg: '#faf5ff' },
};

/* ── Accordion ──────────────────────────────────────────────────── */
const Accordion = ({
  label, badge, accent = '#2563eb', children,
}: {
  label: string; badge: string; accent?: string; children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{
      bgcolor: '#fff',
      borderRadius: '12px',
      border: '1px solid #f1f5f9',
      overflow: 'hidden',
    }}>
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

/* ── WizardStep5 ────────────────────────────────────────────────── */
const WizardStep5 = () => {
  const exec = executionConfig[SUMMARY.executionType];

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

        <Box sx={{
          width: 550, flexShrink: 0,
          bgcolor: '#fff',
          borderRight: '1px solid #f1f5f9',
          display: 'flex', flexDirection: 'column',
        }}>

          {/* 헤더 */}
          <Box sx={{ px: 3, pt: 3.5, pb: 3, borderBottom: '1px solid #f1f5f9' }}>
            {/* 실행 방식 뱃지 + 상태 */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
              <Box sx={{
                display: 'inline-flex', alignItems: 'center', gap: 0.75,
                px: 1.25, py: 0.4,
                bgcolor: exec.bg, borderRadius: '20px',
                border: `1px solid ${exec.border}`,
              }}>
                <BoltIcon sx={{ fontSize: 11, color: exec.color }} />
                <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: exec.color, letterSpacing: '0.03em' }}>
                  {exec.label}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#22c55e', boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} />
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 500 }}>준비 완료</Typography>
              </Box>
            </Box>

            {/* 작업명 */}
            <Typography sx={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', lineHeight: 1.25, mb: 0.75 }}>
              {SUMMARY.taskName}
            </Typography>

            {/* 메타 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{SUMMARY.createdAt}</Typography>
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
                { v: SUMMARY.patterns.total,          l: '검출 패턴',   accent: '#2563eb' },
                { v: SUMMARY.instances.count,         l: '인스턴스',    accent: '#0ea5e9' },
                { v: SUMMARY.instances.tableCount,    l: '테이블',      accent: '#10b981' },
                { v: SUMMARY.instances.columnCount,   l: '컬럼',        accent: '#10b981' },
                { v: SUMMARY.excluded.count,          l: '제외 DB',     accent: '#f43f5e' },
                { v: SUMMARY.excluded.tableCount,     l: '제외 테이블', accent: '#f43f5e' },
              ].map(({ v, l, accent }) => (
                <Box key={l} sx={{
                  px: 1.75, py: 1.75,
                  bgcolor: '#f8fafc',
                  border: '1px solid #f1f5f9',
                  borderRadius: '12px',
                }}>
                  <Typography sx={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', lineHeight: 1 }}>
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

            <Accordion label="실행 설정" badge={`${exec.label} · ${SUMMARY.createdAt}`} accent="#f97316">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, pt: 1.75 }}>
                {[
                  { k: '작업명',    v: SUMMARY.taskName   },
                  { k: '실행 방식', v: exec.label         },
                  { k: '작업 유형', v: '개인정보 검출'     },
                ].map(({ k, v }) => (
                  <Box key={k} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography sx={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 500, width: 72, flexShrink: 0 }}>{k}</Typography>
                    <Typography sx={{ fontSize: '13px', color: '#1e293b', fontWeight: 600 }}>{v}</Typography>
                  </Box>
                ))}
              </Box>
            </Accordion>

            <Accordion label="검출 패턴" badge={`${SUMMARY.patterns.total}개 선택`} accent="#2563eb">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.75 }}>
                {SUMMARY.patterns.groups.map(g => (
                  <Box key={g.name}>
                    <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#475569', mb: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {g.name}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {g.items.map(item => (
                        <Chip key={item} label={item} size="small" sx={{
                          bgcolor: '#f1f5f9', color: '#475569', fontSize: '11.5px',
                          fontWeight: 500, height: 22, border: '1px solid #e2e8f0', borderRadius: '6px',
                        }} />
                      ))}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Accordion>

            <Accordion
              label="대상 인스턴스"
              badge={`${SUMMARY.instances.count}개 · 테이블 ${SUMMARY.instances.tableCount} · 컬럼 ${SUMMARY.instances.columnCount.toLocaleString()}`}
              accent="#0ea5e9"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, pt: 1.75 }}>
                {SUMMARY.instances.list.map(inst => {
                  const m = dbMeta[inst.type] ?? { label: 'DB', color: '#475569', bg: '#f1f5f9' };
                  return (
                    <Box key={inst.name} sx={{
                      display: 'flex', alignItems: 'center', gap: 1.5,
                      px: 1.5, py: 1.25,
                      bgcolor: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9',
                    }}>
                      <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Typography sx={{ fontSize: '9px', fontWeight: 800, color: m.color }}>{m.label}</Typography>
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a' }}>{inst.name}</Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{inst.db}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1.5, flexShrink: 0 }}>
                        <Typography sx={{ fontSize: '11.5px', color: '#94a3b8' }}>
                          테이블 <Box component="span" sx={{ fontWeight: 700, color: '#334155' }}>{inst.tables}</Box>
                        </Typography>
                        <Typography sx={{ fontSize: '11.5px', color: '#94a3b8' }}>
                          컬럼 <Box component="span" sx={{ fontWeight: 700, color: '#334155' }}>{inst.columns.toLocaleString()}</Box>
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Accordion>

            <Accordion
              label="제외 대상 필터"
              badge={`${SUMMARY.excluded.count}개 DB · 테이블 ${SUMMARY.excluded.tableCount} · 컬럼 ${SUMMARY.excluded.columnCount}`}
              accent="#f43f5e"
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, pt: 1.75 }}>
                {SUMMARY.excluded.list.map(inst => {
                  const m = dbMeta[inst.type] ?? { label: 'DB', color: '#475569', bg: '#f1f5f9' };
                  return (
                    <Box key={inst.name} sx={{
                      display: 'flex', alignItems: 'center', gap: 1.5,
                      px: 1.5, py: 1.25,
                      bgcolor: '#fff5f5', borderRadius: '10px', border: '1px solid #ffe4e6',
                    }}>
                      <Box sx={{ width: 30, height: 30, borderRadius: '8px', bgcolor: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Typography sx={{ fontSize: '9px', fontWeight: 800, color: m.color }}>{m.label}</Typography>
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: '12.5px', fontWeight: 600, color: '#0f172a' }}>{inst.name}</Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8' }}>{inst.db}</Typography>
                      </Box>
                      <Chip label={`필터 ${inst.filters}개`} size="small" sx={{
                        bgcolor: '#ffe4e6', color: '#f43f5e',
                        fontSize: '11px', fontWeight: 700, height: 22,
                        border: '1px solid #fecdd3', borderRadius: '6px',
                      }} />
                    </Box>
                  );
                })}
              </Box>
            </Accordion>

          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default WizardStep5;
