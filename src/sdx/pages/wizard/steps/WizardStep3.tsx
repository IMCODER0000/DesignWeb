import { useState, useEffect } from 'react';
import { Box, Typography, TextField, InputAdornment, Chip, Popover, Button, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import TuneIcon from '@mui/icons-material/Tune';

const SEARCH_FIELD_LABELS: Record<string, string> = {
  patternName:  '검출 패턴명',
  groupName:    '패턴 그룹명',
  patternValue: '패턴 값',
  description:  '설명',
  law:          '법령',
};

const SEARCH_FIELDS = Object.keys(SEARCH_FIELD_LABELS) as Array<keyof SearchInputs>;

type SearchInputs = { patternName: string; groupName: string; patternValue: string; description: string; law: string };
type SearchChip   = { id: number; key: string; label: string };

const listData = [
  { id: 1, title: '고유식별정보', subtitle: '개인정보보호법 제24조3호', details: [
    { name: '주민등록번호',   code: '\\d{6}-[1-4]\\d{6}',         status: '사용',  description: '대한민국에서 개인을 식별하기 위해 발급되는 고유 번호입니다.',   protectionGrade: '매우높음' },
    { name: '여권번호',       code: '[A-Z]\\d{8}',                 status: '미사용',description: '대한민국 국적자의 여권에 부여되는 고유 번호입니다.',            protectionGrade: '높음'     },
    { name: '운전면허번호',   code: '[A-Z]\\d{8}',                 status: '사용',  description: '개인이 운전면허를 취득할 때 발급받는 고유 번호입니다.',          protectionGrade: '보통'     },
    { name: '외국인등록번호', code: '[A-Z]\\d{8}',                 status: '미사용',description: '대한민국에 체류하는 외국인에게 부여되는 고유 번호입니다.',       protectionGrade: '매우높음' },
  ]},
  { id: 2, title: '민감정보', subtitle: '개인정보보호법 제23조1호', details: [
    { name: '건강정보', code: '[A-Z0-9]{10}',          status: '사용',  description: '의료 기록 및 건강 관련 정보', protectionGrade: '매우높음' },
    { name: '금융정보', code: '\\d{4}-\\d{4}-\\d{4}', status: '미사용',description: '신용카드 등 금융 거래 정보', protectionGrade: '높음'     },
  ]},
  { id: 3, title: '일반개인정보', subtitle: '개인정보보호법 제2조1호',           details: [] },
  { id: 4, title: '행동정보',     subtitle: '개인정보보호법 제2조6호',           details: [] },
  { id: 5, title: '위치정보',     subtitle: '위치정보의 보호 및 이용등에 관한 법률', details: [] },
  { id: 6, title: '영상정보',     subtitle: '개인정보보호법 제25조1항',          details: [] },
];

const gradeConfig: Record<string, { bg: string; color: string }> = {
  '매우높음': { bg: '#fef2f2', color: '#dc2626' },
  '높음':     { bg: '#fff7ed', color: '#ea580c' },
  '보통':     { bg: '#fefce8', color: '#ca8a04' },
};

const MAX_DETAIL = 3;

export interface SelectedPattern {
  groupTitle: string;
  subtitle:   string;
  detailName: string;
}

interface WizardStep4Props {
  onSelectionChange?: (count: number, patterns: SelectedPattern[]) => void;
}

const WizardStep4 = ({ onSelectionChange }: WizardStep4Props) => {
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const toggleExpand = (id: number) =>
    setExpandedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const [selectedDetailItems, setSelectedDetailItems] = useState<{ [key: number]: number[] }>({});

  const totalSelected = Object.values(selectedDetailItems).reduce((sum, arr) => sum + arr.length, 0);

  useEffect(() => {
    const patterns: SelectedPattern[] = [];
    Object.entries(selectedDetailItems).forEach(([parentIdStr, indices]) => {
      const parentId = Number(parentIdStr);
      const item = listData.find(i => i.id === parentId);
      if (!item) return;
      indices.forEach(detailIdx => {
        const detail = item.details[detailIdx];
        if (detail) patterns.push({ groupTitle: item.title, subtitle: item.subtitle, detailName: detail.name });
      });
    });
    onSelectionChange?.(totalSelected, patterns);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSelected]);

  const toggleDetailItemSelection = (parentId: number, detailIndex: number) => {
    setSelectedDetailItems(prev => {
      const current = prev[parentId] || [];
      if (current.includes(detailIndex)) {
        // 해제 — 항상 허용
        const next = current.filter(i => i !== detailIndex);
        if (next.length === 0) { const s = { ...prev }; delete s[parentId]; return s; }
        return { ...prev, [parentId]: next };
      }
      // 선택 — 전체 합산 3개 초과 불가
      const currentTotal = Object.values(prev).reduce((sum, arr) => sum + arr.length, 0);
      if (currentTotal >= MAX_DETAIL) return prev;
      return { ...prev, [parentId]: [...current, detailIndex] };
    });
  };

  const [searchPanelAnchor, setSearchPanelAnchor] = useState<null | HTMLElement>(null);
  const [detailPanelAnchor, setDetailPanelAnchor] = useState<null | HTMLElement>(null);
  const [searchInputs, setSearchInputs] = useState<SearchInputs>({ patternName: '', groupName: '', patternValue: '', description: '', law: '' });
  const [searchChips,    setSearchChips]    = useState<SearchChip[]>([]);
  const [usageFilter,    setUsageFilter]    = useState('전체');
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  const [infoAnchor, setInfoAnchor] = useState<{ el: HTMLElement; itemId: number; idx: number } | null>(null);

  const applySearchField = (key: string) => {
    const value = searchInputs[key as keyof SearchInputs].trim();
    if (!value) return;
    setSearchChips(prev => [...prev, { id: Date.now(), key, label: `${SEARCH_FIELD_LABELS[key]}: ${value}` }]);
    setSearchInputs(prev => ({ ...prev, [key]: '' }));
  };

  const applyAllSearchFields = () => {
    const newChips = SEARCH_FIELDS.filter(k => searchInputs[k].trim()).map(k => ({
      id: Date.now() + Math.random(), key: k,
      label: `${SEARCH_FIELD_LABELS[k]}: ${searchInputs[k].trim()}`,
    }));
    if (newChips.length === 0) return;
    setSearchChips(prev => [...prev, ...newChips]);
    setSearchInputs({ patternName: '', groupName: '', patternValue: '', description: '', law: '' });
    setSearchPanelAnchor(null);
  };

  const removeSearchChip = (id: number) => setSearchChips(prev => prev.filter(c => c.id !== id));
  const removeDetailChip = (type: 'usage' | 'grade', value: string) => {
    if (type === 'usage') setUsageFilter('전체');
    else setSelectedGrades(prev => prev.filter(g => g !== value));
  };
  const clearAllFilters = () => {
    setSearchChips([]);
    setSearchInputs({ patternName: '', groupName: '', patternValue: '', description: '', law: '' });
    setUsageFilter('전체');
    setSelectedGrades([]);
  };
  const toggleGrade = (g: string) => setSelectedGrades(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const hasActiveFilters = searchChips.length > 0 || usageFilter !== '전체' || selectedGrades.length > 0;

  const filterBtnSx = (active: boolean) => ({
    height: 32, textTransform: 'none' as const, fontSize: '13px', fontWeight: 500,
    color: active ? '#1d4ed8' : '#64748b',
    bgcolor: active ? '#eff6ff' : '#f8fafc',
    border: `1px solid ${active ? '#bfdbfe' : '#e8edf3'}`,
    borderRadius: '8px', px: 1.5,
    '&:hover': { bgcolor: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' },
  });

  return (
    <>
      {/* Filter toolbar */}
      <Box sx={{ px: 3.5, pt: 3, pb: 0 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            onClick={e => setSearchPanelAnchor(e.currentTarget)}
            endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 15 }} />}
            sx={filterBtnSx(Boolean(searchPanelAnchor) || searchChips.length > 0)}
          >
            <SearchIcon sx={{ fontSize: 14, mr: 0.5 }} />
            검색 {searchChips.length > 0 && `(${searchChips.length})`}
          </Button>

          <Button
            onClick={e => setDetailPanelAnchor(e.currentTarget)}
            endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 15 }} />}
            sx={filterBtnSx(Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0)}
          >
            <TuneIcon sx={{ fontSize: 14, mr: 0.5 }} />
            상세 {(usageFilter !== '전체' || selectedGrades.length > 0) && `(${(usageFilter !== '전체' ? 1 : 0) + selectedGrades.length})`}
          </Button>

          {/* 선택 카운터 (검색 버튼 오른쪽) */}
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.75, height: 32, px: 1.5, borderRadius: '8px', border: '1px solid #e8edf3', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: '13px', fontWeight: 600, color: totalSelected === 0 ? '#ef4444' : '#1d4ed8' }}>
              {totalSelected}
            </Typography>
            <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>/ {MAX_DETAIL} 선택</Typography>
          </Box>

          {hasActiveFilters && (
            <>
              {searchChips.map(chip => (
                <Chip key={chip.id} label={chip.label} size="small" onDelete={() => removeSearchChip(chip.id)}
                  sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '12px', fontWeight: 500, height: 24, '& .MuiChip-deleteIcon': { color: '#93c5fd', '&:hover': { color: '#1e40af' } } }} />
              ))}
              {usageFilter !== '전체' && (
                <Chip label={`사용여부: ${usageFilter}`} size="small" onDelete={() => removeDetailChip('usage', usageFilter)}
                  sx={{ bgcolor: '#dcfce7', color: '#166534', fontSize: '12px', fontWeight: 500, height: 24, '& .MuiChip-deleteIcon': { color: '#86efac', '&:hover': { color: '#166534' } } }} />
              )}
              {selectedGrades.map(g => (
                <Chip key={g} label={`보호등급: ${g}`} size="small" onDelete={() => removeDetailChip('grade', g)}
                  sx={{ bgcolor: '#fef3c7', color: '#92400e', fontSize: '12px', fontWeight: 500, height: 24, '& .MuiChip-deleteIcon': { color: '#fcd34d', '&:hover': { color: '#92400e' } } }} />
              ))}
              <Button size="small" onClick={clearAllFilters}
                sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1, height: 24, minWidth: 0, '&:hover': { bgcolor: '#fee2e2' } }}>
                전체 삭제
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Content area */}
      <Box sx={{ px: 3.5, py: 2.5 }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {listData.map(item => (
            <Box key={item.id}>
              <Box
                sx={{
                  borderRadius: '12px',
                  border: '1px solid #e8edf3',
                  bgcolor: '#fff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                  overflow: 'hidden',
                  transition: 'all 0.15s',
                  '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
                }}
              >
                {/* Card header — 클릭으로 펼치기만 */}
                <Box
                  sx={{ px: 2.5, py: 1.75, display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }}
                  onClick={() => toggleExpand(item.id)}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: '13.5px', color: '#0f172a', fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>
                      {item.subtitle}
                    </Typography>
                  </Box>
                  {item.details.length > 0 && (
                    <Chip
                      label={`${item.details.length}개`} size="small"
                      sx={{ bgcolor: '#f1f5f9', color: '#64748b', fontSize: '11px', fontWeight: 600, height: 20 }}
                    />
                  )}
                  {(selectedDetailItems[item.id]?.length ?? 0) > 0 && (
                    <Box sx={{ px: 1.25, py: 0.3, borderRadius: '20px', bgcolor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                      <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#2563eb' }}>
                        {selectedDetailItems[item.id].length}개 선택
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                    {expandedIds.has(item.id)
                      ? <ExpandLessIcon sx={{ fontSize: 18 }} />
                      : <ExpandMoreIcon sx={{ fontSize: 18 }} />
                    }
                  </Box>
                </Box>

                {/* Expanded details */}
                {expandedIds.has(item.id) && (
                  <Box sx={{ mx: 2.5, mb: 2.5, borderTop: '1px solid #f1f5f9', pt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                      <Chip
                        label={item.title} size="small"
                        sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontWeight: 600, fontSize: '12px', height: 22 }}
                      />
                      <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>{item.subtitle}</Typography>
                    </Box>

                    {item.details.length === 0 && (
                      <Box sx={{ py: 3, textAlign: 'center' }}>
                        <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>등록된 패턴이 없습니다.</Typography>
                      </Box>
                    )}

                    {item.details.map((detail, idx) => {
                      const isUsed      = detail.status === '사용';
                      const gradeCfg    = gradeConfig[detail.protectionGrade];
                      const isDetailSel = selectedDetailItems[item.id]?.includes(idx) || false;
                      const isDetailMax = !isDetailSel && totalSelected >= MAX_DETAIL;
                      return (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex', alignItems: 'center', gap: 2,
                            py: 1.25, px: 0.5,
                            borderBottom: idx < item.details.length - 1 ? '1px solid #f8fafc' : 'none',
                            opacity: isDetailMax ? 0.45 : 1,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isDetailSel}
                            disabled={isDetailMax}
                            onChange={e => { e.stopPropagation(); toggleDetailItemSelection(item.id, idx); }}
                            style={{ width: 14, height: 14, cursor: isDetailMax ? 'not-allowed' : 'pointer', accentColor: '#2563eb' }}
                          />
                          <Typography sx={{ fontSize: '13px', color: '#0f172a', fontWeight: 500, minWidth: 110 }}>
                            {detail.name}
                          </Typography>
                          <Typography sx={{ fontSize: '12px', color: '#64748b', fontFamily: 'monospace', flex: 1 }}>
                            {detail.code}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: isUsed ? '#16a34a' : '#cbd5e1', flexShrink: 0 }} />
                            {detail.protectionGrade && gradeCfg && (
                              <Chip
                                label={detail.protectionGrade} size="small"
                                sx={{ fontSize: '11px', height: 20, minWidth: 56, bgcolor: gradeCfg.bg, color: gradeCfg.color, fontWeight: 600 }}
                              />
                            )}
                          </Box>
                          <IconButton
                            size="small"
                            onClick={e => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, itemId: item.id, idx }); }}
                            sx={{ color: '#94a3b8', '&:hover': { color: '#2563eb' } }}
                          >
                            <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Search panel */}
      <Popover
        open={Boolean(searchPanelAnchor)} anchorEl={searchPanelAnchor}
        onClose={() => setSearchPanelAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { mt: 1, width: 440, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9', p: 0 } }}
      >
        <Box sx={{ px: 2.5, pt: 2.5, pb: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 2 }}>
            <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>검색 조건</Typography>
            <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>각 항목별로 Enter 또는 일괄 검색</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {SEARCH_FIELDS.map(key => (
              <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#64748b', minWidth: 85, flexShrink: 0 }}>
                  {SEARCH_FIELD_LABELS[key]}
                </Typography>
                <TextField fullWidth size="small" placeholder={`${SEARCH_FIELD_LABELS[key]} 입력`}
                  value={searchInputs[key as keyof SearchInputs]}
                  onChange={e => setSearchInputs(prev => ({ ...prev, [key]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) applySearchField(key); }}
                  sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px', bgcolor: '#f8fafc', borderRadius: '8px', '& fieldset': { borderColor: '#e2e8f0' }, '&:hover fieldset': { borderColor: '#93c5fd' }, '&.Mui-focused fieldset': { borderColor: '#2563eb' } } }}
                  InputProps={{
                    endAdornment: searchChips.some(c => c.key === key)
                      ? <InputAdornment position="end"><Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#2563eb' }} /></InputAdornment>
                      : undefined,
                  }}
                />
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ px: 2.5, py: 2, mt: 1, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button size="small"
            onClick={() => { setSearchInputs({ patternName: '', groupName: '', patternValue: '', description: '', law: '' }); setSearchChips([]); }}
            sx={{ textTransform: 'none', fontSize: '13px', color: '#94a3b8', '&:hover': { bgcolor: '#f8fafc' } }}>
            초기화
          </Button>
          <Button size="small" variant="contained" onClick={applyAllSearchFields}
            disabled={SEARCH_FIELDS.every(k => !searchInputs[k as keyof SearchInputs].trim())}
            sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#2563eb', borderRadius: '8px', boxShadow: 'none', '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' } }}>
            검색
          </Button>
        </Box>
      </Popover>

      {/* Detail filter panel */}
      <Popover
        open={Boolean(detailPanelAnchor)} anchorEl={detailPanelAnchor}
        onClose={() => setDetailPanelAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { mt: 1, width: 320, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9', p: 0 } }}
      >
        <Box sx={{ px: 2.5, py: 2.5 }}>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', mb: 1.5 }}>사용 여부</Typography>
          <Box sx={{ display: 'flex', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', mb: 3 }}>
            {['전체', '사용', '미사용'].map((s, i) => (
              <Button key={s} size="small" onClick={() => setUsageFilter(s)}
                sx={{
                  flex: 1, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                  borderRadius: 0, border: 'none', borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                  bgcolor: usageFilter === s ? '#2563eb' : '#fff',
                  color: usageFilter === s ? '#fff' : '#64748b',
                  '&:hover': { bgcolor: usageFilter === s ? '#1d4ed8' : '#f8fafc' },
                }}>
                {s}
              </Button>
            ))}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1.5 }}>
            <Typography sx={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>보호등급</Typography>
            <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>중복선택 가능</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {['1등급', '2등급', '3등급', '4등급'].map(g => (
              <Chip key={g} label={g} onClick={() => toggleGrade(g)}
                sx={{
                  bgcolor: selectedGrades.includes(g) ? '#2563eb' : '#f1f5f9',
                  color:   selectedGrades.includes(g) ? '#fff'    : '#64748b',
                  fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                  '&:hover': { bgcolor: selectedGrades.includes(g) ? '#1d4ed8' : '#e2e8f0' },
                }}
              />
            ))}
          </Box>
        </Box>
      </Popover>

      {/* Info popover */}
      <Popover
        open={Boolean(infoAnchor)} anchorEl={infoAnchor?.el}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 300, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9', p: 2.5 } }}
      >
        <Typography sx={{ fontSize: '13px', color: '#334155', lineHeight: 1.7 }}>
          {infoAnchor ? listData.find(i => i.id === infoAnchor.itemId)?.details[infoAnchor.idx]?.description?.trim() || '설명이 없습니다' : ''}
        </Typography>
      </Popover>
    </>
  );
};

export default WizardStep4;
