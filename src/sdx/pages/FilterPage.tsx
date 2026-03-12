// 검출 패턴 관리 페이지 (v2)
// 드래그 선택 제거, 변수명 도메인에 맞게 정리
// 백엔드 연동할때 초기 데이터(INITIAL_GROUPS)만 api 호출로 교체하면 됨

import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Typography, TextField, InputAdornment,
  Card, CardContent, Chip, Popover, FormControl, InputLabel, Select,
  Menu, MenuItem, Button, IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';

/* ── 타입 ────────────────────────────────────────────── */

// 백엔드 api 응답과 맞춰야 하는 핵심 타입
interface PatternDetail {
  id: number;
  patternName: string;   // 검출패턴명
  patternValue: string;  // 검출패턴값 (정규식?)
  usageStatus: '사용' | '미사용';
  description: string;
  protectionGrade: string; // 보호등급
}

interface PatternGroup {
  id: number;
  groupName: string; // 검출패턴그룹명 ( 값이 ROOT인)
  law: string;       // 법령
  patterns: PatternDetail[];
}

type SearchInputs = Record<string, string>;
interface SearchChip { id: number; key: string; label: string; }
type EditForm = Omit<PatternDetail, 'id'>;

/* ── 상수 ────────────────────────────────────────────── */

const PROTECTION_GRADES = ['매우높음', '높음', '보통', '낮음', '매우낮음'] as const;
const ADD_STEPS = ['기본 정보', '상세 정보'] as const;

const SEARCH_LABELS: Record<string, string> = {
  patternName:  '검출 패턴명',
  groupName:    '패턴 그룹명',
  patternValue: '패턴 값',
  description:  '설명',
  law:          '법령',
};
const SEARCH_KEYS = Object.keys(SEARCH_LABELS);

// TODO: 실제 서비스에서는 api 호출로 대체
const INITIAL_GROUPS: PatternGroup[] = [
  {
    id: 1, groupName: '고유식별정보', law: '개인정보보호법 제24조3호',
    patterns: [
      { id: 1, patternName: '주민등록번호', patternValue: '\\d{6}-[1-4]\\d{6}', usageStatus: '사용',  description: '대한민국에서 개인을 식별하기 위해 발급되는 고유 번호입니다.', protectionGrade: '매우높음' },
      { id: 2, patternName: '여권번호',     patternValue: '[A-Z]\\d{8}',         usageStatus: '미사용', description: '대한민국 국적자의 여권에 부여되는 고유 번호입니다.',         protectionGrade: '높음' },
      { id: 3, patternName: '운전면허번호', patternValue: '[A-Z]\\d{8}',         usageStatus: '사용',  description: '운전면허 취득 시 발급되는 고유 번호입니다.',                protectionGrade: '보통' },
      { id: 4, patternName: '외국인등록번호', patternValue: '[A-Z]\\d{8}',       usageStatus: '미사용', description: '대한민국 체류 외국인에게 부여되는 고유 번호입니다.',        protectionGrade: '매우높음' },
    ],
  },
  {
    id: 2, groupName: '민감정보', law: '개인정보보호법 제23조1호',
    patterns: [
      { id: 5, patternName: '건강정보', patternValue: '[A-Z0-9]{10}',         usageStatus: '사용',  description: '의료 기록 및 건강 관련 정보', protectionGrade: '매우높음' },
      { id: 6, patternName: '금융정보', patternValue: '\\d{4}-\\d{4}-\\d{4}', usageStatus: '미사용', description: '신용카드 등 금융 거래 정보',    protectionGrade: '높음' },
    ],
  },
  { id: 3, groupName: '일반개인정보', law: '개인정보보호법 제2조1호',            patterns: [] },
  { id: 4, groupName: '행동정보',     law: '개인정보보호법 제2조6호',            patterns: [] },
  { id: 5, groupName: '위치정보',     law: '위치정보의 보호 및 이용등에 관한 법률', patterns: [] },
  { id: 6, groupName: '영상정보',     law: '개인정보보호법 제25조1항',           patterns: [] },
];

const BLANK_FORM: EditForm = { patternName: '', patternValue: '', usageStatus: '사용', description: '', protectionGrade: '' };

/* ── 컴포넌트 ────────────────────────────────────────── */

const FilterPage2 = () => {
  const [groups, setGroups] = useState<PatternGroup[]>(INITIAL_GROUPS);

  // ── 아코디언 / 선택 상태 ──
  const [expandedId,       setExpandedId]       = useState<number | null>(null);
  const [selectedGroups,   setSelectedGroups]   = useState<number[]>([]);
  const [selectedPatterns, setSelectedPatterns] = useState<Record<number, number[]>>({}); // {groupId: [idx, ...]}

  // ── 검색 / 필터 ──
  const [searchAnchor,  setSearchAnchor]  = useState<HTMLElement | null>(null);
  const [filterAnchor,  setFilterAnchor]  = useState<HTMLElement | null>(null);
  const [searchInputs,  setSearchInputs]  = useState<SearchInputs>(Object.fromEntries(SEARCH_KEYS.map(k => [k, ''])));
  const [searchChips,   setSearchChips]   = useState<SearchChip[]>([]);
  const [usageFilter,   setUsageFilter]   = useState('전체');
  const [gradeFilters,  setGradeFilters]  = useState<string[]>([]);

  // ── 그룹 추가 ──
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [newGroupName,  setNewGroupName]  = useState('');
  const [newLaw,        setNewLaw]        = useState('');
  const groupNameRef = useRef<HTMLInputElement>(null);
  const lawRef       = useRef<HTMLInputElement>(null);

  // ── 패턴 추가 ──
  const [addingPatternGroupId, setAddingPatternGroupId] = useState<number | null>(null);
  const [addStep,              setAddStep]              = useState(0);
  const [addForm,              setAddForm]              = useState<EditForm>(BLANK_FORM);

  // ── 패턴 수정 ──
  const [editingPattern, setEditingPattern] = useState<{ groupId: number; idx: number } | null>(null);
  const [editForm,       setEditForm]       = useState<EditForm>(BLANK_FORM);

  // ── 팝오버 ──
  const [infoAnchor,   setInfoAnchor]   = useState<{ el: HTMLElement; groupId: number; idx: number } | null>(null);
  const [menuAnchor,   setMenuAnchor]   = useState<{ el: HTMLElement; groupId: number; idx: number } | null>(null);

  useEffect(() => {
    if (isAddingGroup) groupNameRef.current?.focus();
  }, [isAddingGroup]);

  /* ── 검색 ── */

  const applySearchField = (key: string) => {
    const val = searchInputs[key].trim();
    if (!val) return;
    setSearchChips(prev => [...prev, { id: Date.now(), key, label: `${SEARCH_LABELS[key]}: ${val}` }]);
    setSearchInputs(prev => ({ ...prev, [key]: '' }));
  };

  const applyAllSearch = () => {
    const chips = SEARCH_KEYS
      .filter(k => searchInputs[k].trim())
      .map(k => ({ id: Date.now() + Math.random(), key: k, label: `${SEARCH_LABELS[k]}: ${searchInputs[k].trim()}` }));
    if (!chips.length) return;
    setSearchChips(prev => [...prev, ...chips]);
    setSearchInputs(Object.fromEntries(SEARCH_KEYS.map(k => [k, ''])));
    setSearchAnchor(null);
  };

  const removeChip    = (id: number) => setSearchChips(prev => prev.filter(c => c.id !== id));
  const clearAllFilters = () => {
    setSearchChips([]);
    setSearchInputs(Object.fromEntries(SEARCH_KEYS.map(k => [k, ''])));
    setUsageFilter('전체');
    setGradeFilters([]);
  };
  const toggleGrade = (g: string) =>
    setGradeFilters(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const hasFilters = searchChips.length > 0 || usageFilter !== '전체' || gradeFilters.length > 0;

  /* ── 그룹 선택 ── */

  const toggleGroupSelect = (id: number) =>
    setSelectedGroups(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);

  /* ── 패턴 선택 ── */

  const togglePatternSelect = (groupId: number, idx: number) => {
    setSelectedPatterns(prev => {
      const cur = prev[groupId] ?? [];
      const next = cur.includes(idx) ? cur.filter(i => i !== idx) : [...cur, idx];
      if (!next.length) { const { [groupId]: _, ...rest } = prev; return rest; }
      return { ...prev, [groupId]: next };
    });
  };

  const toggleAllPatterns = (groupId: number, count: number) => {
    setSelectedPatterns(prev => {
      const cur = prev[groupId] ?? [];
      if (cur.length === count) { const { [groupId]: _, ...rest } = prev; return rest; }
      return { ...prev, [groupId]: Array.from({ length: count }, (_, i) => i) };
    });
  };

  /* ── 그룹 추가 ── */

  const saveGroup = () => {
    if (!newGroupName.trim()) return;
    setGroups(prev => [...prev, { id: Date.now(), groupName: newGroupName.trim(), law: newLaw.trim(), patterns: [] }]);
    setIsAddingGroup(false); setNewGroupName(''); setNewLaw('');
  };

  /* ── 패턴 추가 ── */

  const openAddPattern = (groupId: number) => { setAddingPatternGroupId(groupId); setAddStep(0); setAddForm(BLANK_FORM); };
  const closeAddPattern = () => { setAddingPatternGroupId(null); setAddStep(0); };

  const savePattern = (groupId: number) => {
    if (!addForm.patternName.trim()) return;
    setGroups(prev => prev.map(g =>
      g.id === groupId ? { ...g, patterns: [...g.patterns, { id: Date.now(), ...addForm }] } : g
    ));
    closeAddPattern();
  };

  /* ── 패턴 수정 ── */

  const openEdit = (groupId: number, idx: number) => {
    const pattern = groups.find(g => g.id === groupId)?.patterns[idx];
    if (!pattern) return;
    const { id: _, ...form } = pattern;
    setEditForm(form);
    setEditingPattern({ groupId, idx });
    setMenuAnchor(null);
  };

  const saveEdit = () => {
    if (!editingPattern) return;
    setGroups(prev => prev.map(g =>
      g.id === editingPattern.groupId
        ? { ...g, patterns: g.patterns.map((p, i) => i === editingPattern.idx ? { ...p, ...editForm } : p) }
        : g
    ));
    setEditingPattern(null);
  };

  /* ── 패턴 삭제 ── */

  const deletePattern = (groupId: number, idx: number) => {
    setGroups(prev => prev.map(g =>
      g.id === groupId ? { ...g, patterns: g.patterns.filter((_, i) => i !== idx) } : g
    ));
    setMenuAnchor(null);
    setSelectedPatterns(prev => {
      const arr = (prev[groupId] ?? []).filter(i => i !== idx).map(i => i > idx ? i - 1 : i);
      return { ...prev, [groupId]: arr };
    });
  };

  /* ── 렌더링 ── */

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#fafbfc', px: 5, py: 4 }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>

        {/* ── 검색 / 필터 카드 ── */}
        <Card sx={{ mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <CardContent sx={{ py: 2.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>

              {/* 검색 버튼 */}
              <Button
                onClick={e => setSearchAnchor(e.currentTarget)}
                endIcon={<KeyboardArrowDownIcon />}
                sx={{
                  height: 40, textTransform: 'none', fontSize: '14px', fontWeight: 500,
                  color: Boolean(searchAnchor) || searchChips.length > 0 ? '#1d4ed8' : '#374151',
                  bgcolor: Boolean(searchAnchor) || searchChips.length > 0 ? '#eff6ff' : '#fff',
                  border: `1px solid ${Boolean(searchAnchor) || searchChips.length > 0 ? '#93c5fd' : '#d1d5db'}`,
                  borderRadius: '6px', px: 2,
                  '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                }}
              >
                <SearchIcon sx={{ fontSize: 16, mr: 0.5 }} />
                검색 {searchChips.length > 0 && `(${searchChips.length})`}
              </Button>

              {/* 상세 필터 버튼 */}
              <Button
                onClick={e => setFilterAnchor(e.currentTarget)}
                endIcon={<KeyboardArrowDownIcon />}
                sx={{
                  height: 40, textTransform: 'none', fontSize: '14px', fontWeight: 500,
                  color: Boolean(filterAnchor) || usageFilter !== '전체' || gradeFilters.length > 0 ? '#1d4ed8' : '#374151',
                  bgcolor: Boolean(filterAnchor) || usageFilter !== '전체' || gradeFilters.length > 0 ? '#eff6ff' : '#fff',
                  border: `1px solid ${Boolean(filterAnchor) || usageFilter !== '전체' || gradeFilters.length > 0 ? '#93c5fd' : '#d1d5db'}`,
                  borderRadius: '6px', px: 2,
                  '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                }}
              >
                상세 {(usageFilter !== '전체' || gradeFilters.length > 0) && `(${(usageFilter !== '전체' ? 1 : 0) + gradeFilters.length})`}
              </Button>
            </Box>

            {/* 검색 팝오버 */}
            <Popover
              open={Boolean(searchAnchor)} anchorEl={searchAnchor} onClose={() => setSearchAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              PaperProps={{ sx: { mt: 1, width: 480, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } }}
            >
              <Box sx={{ px: 2.5, pt: 2.5, pb: 0 }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 2 }}>
                  검색 조건 <span style={{ color: '#9ca3af', fontWeight: 400 }}>각 항목별 Enter 또는 일괄 검색</span>
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {SEARCH_KEYS.map(key => (
                    <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#6b7280', minWidth: 90, flexShrink: 0 }}>
                        {SEARCH_LABELS[key]}
                      </Typography>
                      <TextField
                        fullWidth size="small" placeholder={`${SEARCH_LABELS[key]} 입력`}
                        value={searchInputs[key]}
                        onChange={e => setSearchInputs(prev => ({ ...prev, [key]: e.target.value }))}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) applySearchField(key); }}
                        sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px', '& fieldset': { borderColor: '#e5e7eb' }, '&:hover fieldset': { borderColor: '#93c5fd' }, '&.Mui-focused fieldset': { borderColor: '#3b82f6' }, bgcolor: searchChips.some(c => c.key === key) ? '#eff6ff' : '#fff' } }}
                        InputProps={{ endAdornment: searchChips.some(c => c.key === key) ? <InputAdornment position="end"><Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#3b82f6' }} /></InputAdornment> : undefined }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box sx={{ px: 2.5, py: 2, mt: 1, borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button size="small" onClick={() => { setSearchInputs(Object.fromEntries(SEARCH_KEYS.map(k => [k, '']))); setSearchChips([]); }}
                  sx={{ textTransform: 'none', fontSize: '13px', color: '#9ca3af' }}>초기화</Button>
                <Button size="small" variant="contained" onClick={applyAllSearch}
                  disabled={SEARCH_KEYS.every(k => !searchInputs[k].trim())}
                  sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>
                  검색
                </Button>
              </Box>
            </Popover>

            {/* 상세 필터 팝오버 */}
            <Popover
              open={Boolean(filterAnchor)} anchorEl={filterAnchor} onClose={() => setFilterAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              PaperProps={{ sx: { mt: 1, width: 360, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } }}
            >
              <Box sx={{ px: 2.5, py: 2.5 }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 1.5 }}>사용 여부</Typography>
                <Box sx={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'hidden', mb: 3 }}>
                  {/* 표현 방식 아직 미정 아이디어 고민이 필요*/}
                  {['전체', '사용', '미사용'].map((s, i) => (
                    <Button key={s} size="small" onClick={() => setUsageFilter(s)} sx={{
                      flex: 1, textTransform: 'none', fontSize: '13px', borderRadius: 0,
                      bgcolor: usageFilter === s ? '#3b82f6' : '#fff', color: usageFilter === s ? '#fff' : '#6b7280',
                      border: 'none', borderRight: i < 2 ? '1px solid #e5e7eb' : 'none',
                      '&:hover': { bgcolor: usageFilter === s ? '#2563eb' : '#f9fafb' },
                    }}>{s}</Button>
                  ))}
                </Box>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 1.5 }}>
                  보호등급 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {PROTECTION_GRADES.map(g => (
                    <Chip key={g} label={g} onClick={() => toggleGrade(g)} sx={{
                      bgcolor: gradeFilters.includes(g) ? '#3b82f6' : '#f3f4f6',
                      color: gradeFilters.includes(g) ? '#fff' : '#6b7280',
                      fontSize: '13px', cursor: 'pointer',
                      '&:hover': { bgcolor: gradeFilters.includes(g) ? '#2563eb' : '#e5e7eb' },
                    }} />
                  ))}
                </Box>
              </Box>
            </Popover>

            {/* 활성 필터  */}
            {hasFilters && (
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                {searchChips.map(chip => (
                  <Chip key={chip.id} label={chip.label} size="small" onDelete={() => removeChip(chip.id)}
                    sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '12px', fontWeight: 500, '& .MuiChip-deleteIcon': { color: '#93c5fd', '&:hover': { color: '#1e40af' } } }} />
                ))}
                {usageFilter !== '전체' && (
                  <Chip label={`사용여부: ${usageFilter}`} size="small" onDelete={() => setUsageFilter('전체')}
                    sx={{ bgcolor: '#dcfce7', color: '#166534', fontSize: '12px', fontWeight: 500, '& .MuiChip-deleteIcon': { color: '#86efac', '&:hover': { color: '#166534' } } }} />
                )}
                {gradeFilters.map(g => (
                  <Chip key={g} label={`보호등급: ${g}`} size="small" onDelete={() => toggleGrade(g)}
                    sx={{ bgcolor: '#fef3c7', color: '#92400e', fontSize: '12px', fontWeight: 500, '& .MuiChip-deleteIcon': { color: '#fcd34d', '&:hover': { color: '#92400e' } } }} />
                ))}
                <Button size="small" onClick={clearAllFilters}
                  sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1, '&:hover': { bgcolor: '#fee2e2' } }}>
                  전체 삭제
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* ── 전체선택 및 삭제/추가 ── */}
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
          {selectedGroups.length > 0 && (
            <>
              <Typography sx={{ fontSize: '14px', color: '#6b7280', fontWeight: 600, mr: 1 }}>
                {selectedGroups.length}개 선택됨
              </Typography>
              <Button size="small" variant="outlined" onClick={() => setSelectedGroups(groups.map(g => g.id))}
                sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                전체 선택
              </Button>
              <Button size="small" variant="outlined" onClick={() => setSelectedGroups([])}
                sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                선택 해제
              </Button>
              <Button size="small" variant="outlined"
                sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#ef4444', color: '#ef4444', '&:hover': { borderColor: '#dc2626', bgcolor: '#fef2f2' } }}>
                삭제
              </Button>
            </>
          )}
          <Button size="small" variant="outlined" onClick={() => { setIsAddingGroup(true); setNewGroupName(''); setNewLaw(''); }}
            sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
            + 추가
          </Button>
        </Box>

        {/* ── 그룹 목록 ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>

          {/* 그룹 추가 인라인 카드 */}
          {isAddingGroup && (
            <Card sx={{ boxShadow: '0 0 0 2px rgba(0,0,0,0.1)' }}>
              <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <input type="checkbox" disabled style={{ width: 18, height: 18, opacity: 0.25, cursor: 'not-allowed' }} />
                  <TextField
                    inputRef={groupNameRef} autoFocus fullWidth variant="standard"
                    placeholder="검출패턴그룹명을 입력하세요"
                    value={newGroupName} onChange={e => setNewGroupName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newGroupName.trim()) lawRef.current?.focus();
                      if (e.key === 'Escape') { setIsAddingGroup(false); }
                    }}
                    InputProps={{ disableUnderline: false }}
                    sx={{ '& .MuiInput-root': { fontSize: '14px', fontWeight: 600, color: '#1f2937', '&:before': { borderBottomColor: '#e5e7eb' }, '&:after': { borderBottomColor: '#3b82f6' } }, '& input::placeholder': { color: '#9ca3af', fontWeight: 400, opacity: 1 } }}
                  />
                </Box>
                <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e5e7eb' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, mr: 2 }}>
                      <Chip label={newGroupName.trim() || '그룹명'} size="small"
                        sx={{ bgcolor: newGroupName.trim() ? '#ef4444' : '#f3f4f6', color: newGroupName.trim() ? '#fff' : '#9ca3af', fontWeight: 600, fontSize: '12px', flexShrink: 0 }} />
                      <TextField
                        inputRef={lawRef} fullWidth variant="standard" placeholder="법령을 입력하세요 (예: 개인정보보호법 제24조)"
                        value={newLaw} onChange={e => setNewLaw(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveGroup(); if (e.key === 'Escape') setIsAddingGroup(false); }}
                        InputProps={{ disableUnderline: false }}
                        sx={{ '& .MuiInput-root': { fontSize: '13px', color: '#6b7280', '&:before': { borderBottomColor: '#e5e7eb' }, '&:after': { borderBottomColor: '#3b82f6' } }, '& input::placeholder': { color: '#d1d5db', opacity: 1 } }}
                      />
                      <Chip label="총 0개" size="small" sx={{ bgcolor: '#f3f4f6', color: '#9ca3af', fontWeight: 600, fontSize: '12px', flexShrink: 0 }} />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" variant="contained" onClick={saveGroup} disabled={!newGroupName.trim()}
                        sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' }, '&:disabled': { bgcolor: '#e5e7eb', color: '#9ca3af' } }}>
                        저장
                      </Button>
                      <Button size="small" variant="outlined" onClick={() => setIsAddingGroup(false)}
                        sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                        취소
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* 패턴 그룹 카드 목록 */}
          {groups.map(group => (
            <Card key={group.id} sx={{
              boxShadow: selectedGroups.includes(group.id) ? '0 0 0 2px #3b82f6' : '0 1px 3px rgba(0,0,0,0.05)',
              transition: 'all 0.15s',
              '&:hover': { boxShadow: selectedGroups.includes(group.id) ? '0 0 0 2px #3b82f6' : '0 4px 6px rgba(0,0,0,0.1)' },
            }}>
              <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>

                {/* 그룹 헤더 행 */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <input type="checkbox" checked={selectedGroups.includes(group.id)}
                    onChange={e => { e.stopPropagation(); toggleGroupSelect(group.id); }}
                    style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#3b82f6' }} />
                  <Box sx={{ flex: 1, cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === group.id ? null : group.id)}>
                    <Typography sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 600 }}>{group.groupName}</Typography>
                  </Box>
                  <Box sx={{ color: '#9ca3af', cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === group.id ? null : group.id)}>
                    {expandedId === group.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </Box>
                </Box>

                {/* 펼쳐진 상세 영역 */}
                {expandedId === group.id && (
                  <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e5e7eb' }}>

                    {/* 상세 헤더 */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Chip label={group.groupName} size="small" sx={{ bgcolor: '#ef4444', color: '#fff', fontWeight: 600, fontSize: '12px' }} />
                        <Typography sx={{ fontSize: '13px', color: '#6b7280' }}>{group.law}</Typography>
                        <Chip label={`총 ${group.patterns.length}개`} size="small" sx={{ bgcolor: '#f3f4f6', color: '#374151', fontWeight: 600, fontSize: '12px' }} />
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {(selectedPatterns[group.id]?.length ?? 0) > 0 && (
                          <>
                            <Typography sx={{ fontSize: '14px', color: '#6b7280', fontWeight: 600 }}>
                              {selectedPatterns[group.id].length}개 선택됨
                            </Typography>
                            <Button size="small" variant="outlined" onClick={() => toggleAllPatterns(group.id, group.patterns.length)}
                              sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                              전체 선택
                            </Button>
                            <Button size="small" variant="outlined" onClick={() => setSelectedPatterns(prev => { const { [group.id]: _, ...rest } = prev; return rest; })}
                              sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                              선택 해제
                            </Button>
                            <Button size="small" variant="outlined"
                              sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#ef4444', color: '#ef4444', '&:hover': { borderColor: '#dc2626', bgcolor: '#fef2f2' } }}>
                              삭제
                            </Button>
                          </>
                        )}
                        <Button size="small"
                          onClick={() => addingPatternGroupId === group.id ? closeAddPattern() : openAddPattern(group.id)}
                          variant={addingPatternGroupId === group.id ? 'contained' : 'outlined'}
                          sx={{
                            textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db',
                            color: addingPatternGroupId === group.id ? '#fff' : '#374151',
                            bgcolor: addingPatternGroupId === group.id ? '#3b82f6' : 'transparent',
                            '&:hover': { bgcolor: addingPatternGroupId === group.id ? '#2563eb' : '#f9fafb', borderColor: '#9ca3af' },
                          }}>
                          + 추가
                        </Button>
                      </Box>
                    </Box>

                    {/* 패턴 추가 폼 */}
                    {addingPatternGroupId === group.id && (
                      <Box sx={{ mb: 2, bgcolor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2, pb: 1.5, borderBottom: '1px solid #f3f4f6' }}>
                          <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#1f2937' }}>검출 패턴 추가</Typography>
                          <IconButton size="small" onClick={closeAddPattern} sx={{ color: '#9ca3af', '&:hover': { bgcolor: '#f3f4f6' } }}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Box>
                        <Box sx={{ px: 3, pt: 2.5, pb: 2 }}>
                          {/* 선택 */}
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
                            {ADD_STEPS.map((label, idx) => (
                              <React.Fragment key={label}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: idx < addStep ? 'pointer' : 'default' }}
                                  onClick={() => { if (idx < addStep) setAddStep(idx); }}>
                                  <Box sx={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: idx <= addStep ? '#3b82f6' : '#f3f4f6', border: idx > addStep ? '1.5px solid #d1d5db' : 'none', color: idx <= addStep ? '#fff' : '#9ca3af', fontSize: '12px', fontWeight: 700, boxShadow: idx === addStep ? '0 0 0 4px rgba(59,130,246,0.15)' : 'none' }}>
                                    {idx < addStep ? <CheckIcon sx={{ fontSize: 13 }} /> : idx + 1}
                                  </Box>
                                  <Typography sx={{ fontSize: '11px', mt: 0.5, whiteSpace: 'nowrap', fontWeight: idx === addStep ? 700 : 400, color: idx === addStep ? '#1f2937' : idx < addStep ? '#3b82f6' : '#9ca3af' }}>
                                    {label}
                                  </Typography>
                                </Box>
                                {idx < ADD_STEPS.length - 1 && (
                                  <Box sx={{ flex: 1, height: '1.5px', mx: 1.5, mb: 2.5, bgcolor: idx < addStep ? '#3b82f6' : '#e5e7eb', transition: 'background-color 0.3s' }} />
                                )}
                              </React.Fragment>
                            ))}
                          </Box>
                          {/* 단계별 폼 ( 스텝) */}
                          {addStep === 0 ? (
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                              <TextField fullWidth size="small" label="검출 패턴명" placeholder="예: 주민등록번호"
                                value={addForm.patternName} onChange={e => setAddForm(p => ({ ...p, patternName: e.target.value }))}
                                sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                              <TextField fullWidth size="small" label="검출 패턴값" placeholder={String.raw`예: \d{6}-[1-4]\d{6}`}
                                value={addForm.patternValue} onChange={e => setAddForm(p => ({ ...p, patternValue: e.target.value }))}
                                sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px', fontFamily: 'monospace' } }} />
                              <FormControl fullWidth size="small">
                                <InputLabel sx={{ fontSize: '13px' }}>사용 여부</InputLabel>
                                <Select label="사용 여부" value={addForm.usageStatus} onChange={e => setAddForm(p => ({ ...p, usageStatus: e.target.value as '사용' | '미사용' }))} sx={{ fontSize: '13px' }}>
                                  <MenuItem value="사용">사용</MenuItem>
                                  <MenuItem value="미사용">미사용</MenuItem>
                                </Select>
                              </FormControl>
                            </Box>
                          ) : (
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                              <TextField fullWidth size="small" label="설명" placeholder="패턴에 대한 설명을 입력하세요"
                                value={addForm.description} onChange={e => setAddForm(p => ({ ...p, description: e.target.value }))}
                                multiline rows={2} sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                              <FormControl fullWidth size="small">
                                <InputLabel sx={{ fontSize: '13px' }}>보호등급</InputLabel>
                                <Select label="보호등급" value={addForm.protectionGrade} onChange={e => setAddForm(p => ({ ...p, protectionGrade: e.target.value }))} sx={{ fontSize: '13px' }}>
                                  {PROTECTION_GRADES.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                                </Select>
                              </FormControl>
                            </Box>
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 1.5, borderTop: '1px solid #f3f4f6', bgcolor: '#fafbfc' }}>
                          <Typography sx={{ fontSize: '12px', color: '#9ca3af' }}>{addStep + 1} / {ADD_STEPS.length} 단계 · {ADD_STEPS[addStep]}</Typography>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button size="small" variant="outlined" onClick={closeAddPattern} sx={{ textTransform: 'none', fontSize: '13px', borderColor: '#d1d5db', color: '#6b7280' }}>취소</Button>
                            {addStep > 0 && <Button size="small" variant="outlined" onClick={() => setAddStep(p => p - 1)} sx={{ textTransform: 'none', fontSize: '13px', borderColor: '#d1d5db', color: '#374151' }}>이전</Button>}
                            {addStep < ADD_STEPS.length - 1
                              ? <Button size="small" variant="contained" onClick={() => setAddStep(p => p + 1)} sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>다음</Button>
                              : <Button size="small" variant="contained" onClick={() => savePattern(group.id)} disabled={!addForm.patternName.trim()} sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>저장</Button>
                            }
                          </Box>
                        </Box>
                      </Box>
                    )}

                    {/* 패턴 없을때 안내 */}
                    {group.patterns.length === 0 && addingPatternGroupId !== group.id && (
                      <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>등록된 패턴이 없습니다. + 추가 버튼을 눌러 패턴을 등록하세요.</Typography>
                      </Box>
                    )}

                    {/* 패턴 행 목록 */}
                    {group.patterns.map((pattern, idx) => {
                      const isEditing = editingPattern?.groupId === group.id && editingPattern?.idx === idx;
                      return (
                        <Box key={pattern.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, px: 1, borderBottom: idx < group.patterns.length - 1 ? '1px solid #f3f4f6' : 'none', bgcolor: isEditing ? '#f8fafc' : undefined, borderRadius: 1 }}>
                          {isEditing ? (
                            <>
                              <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                                <TextField size="small" label="검출 패턴명" value={editForm.patternName} onChange={e => setEditForm(p => ({ ...p, patternName: e.target.value }))} sx={{ minWidth: 120, '& .MuiInputBase-root': { fontSize: '13px' } }} />
                                <TextField size="small" label="검출 패턴값" value={editForm.patternValue} onChange={e => setEditForm(p => ({ ...p, patternValue: e.target.value }))} sx={{ minWidth: 140, '& .MuiInputBase-root': { fontSize: '13px', fontFamily: 'monospace' } }} />
                                <FormControl size="small" sx={{ minWidth: 90 }}>
                                  <InputLabel>사용 여부</InputLabel>
                                  <Select label="사용 여부" value={editForm.usageStatus} onChange={e => setEditForm(p => ({ ...p, usageStatus: e.target.value as '사용' | '미사용' }))} sx={{ fontSize: '13px' }}>
                                    <MenuItem value="사용">사용</MenuItem>
                                    <MenuItem value="미사용">미사용</MenuItem>
                                  </Select>
                                </FormControl>
                                <FormControl size="small" sx={{ minWidth: 100 }}>
                                  <InputLabel>보호등급</InputLabel>
                                  <Select label="보호등급" value={editForm.protectionGrade} onChange={e => setEditForm(p => ({ ...p, protectionGrade: e.target.value }))} sx={{ fontSize: '13px' }}>
                                    {PROTECTION_GRADES.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                                  </Select>
                                </FormControl>
                                <TextField size="small" label="설명" value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} sx={{ minWidth: 180, flex: 1, '& .MuiInputBase-root': { fontSize: '13px' } }} />
                              </Box>
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                <Button size="small" variant="contained" onClick={saveEdit} disabled={!editForm.patternName.trim()} sx={{ textTransform: 'none', fontSize: '12px', fontWeight: 600, py: 0.5 }}>저장</Button>
                                <Button size="small" variant="outlined" onClick={() => setEditingPattern(null)} sx={{ textTransform: 'none', fontSize: '12px', py: 0.5 }}>취소</Button>
                              </Box>
                            </>
                          ) : (
                            <>
                              <input type="checkbox" checked={selectedPatterns[group.id]?.includes(idx) ?? false}
                                onChange={e => { e.stopPropagation(); togglePatternSelect(group.id, idx); }}
                                style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#3b82f6' }} />
                              <Typography sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 500, minWidth: 120 }}>{pattern.patternName}</Typography>
                              <Typography sx={{ fontSize: '13px', color: '#6b7280', fontFamily: 'monospace', flex: 1 }}>{pattern.patternValue}</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: pattern.usageStatus === '사용' ? '#16a34a' : 'transparent', flexShrink: 0 }} title={pattern.usageStatus} />
                                {pattern.protectionGrade && (
                                  <Chip label={pattern.protectionGrade} size="small" sx={{ fontSize: '11px', height: 20, minWidth: 64, bgcolor: '#f3f4f6', color: '#6b7280', fontWeight: 500 }} />
                                )}
                              </Box>
                              <IconButton size="small" onClick={e => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, groupId: group.id, idx }); }} sx={{ color: '#6b7280', '&:hover': { color: '#3b82f6' } }}>
                                <InfoOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                              <IconButton size="small" onClick={e => { e.stopPropagation(); setMenuAnchor({ el: e.currentTarget, groupId: group.id, idx }); }} sx={{ color: '#9ca3af', '&:hover': { color: '#374151' } }}>
                                <MoreVertIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>

      {/* 수정 / 삭제 메뉴 */}
      <Menu
        anchorEl={menuAnchor?.el} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { minWidth: 100, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' } }}
      >
        <MenuItem onClick={() => menuAnchor && openEdit(menuAnchor.groupId, menuAnchor.idx)} sx={{ fontSize: '13px' }}>수정</MenuItem>
        <MenuItem onClick={() => menuAnchor && deletePattern(menuAnchor.groupId, menuAnchor.idx)} sx={{ fontSize: '13px', color: '#ef4444', '&:hover': { bgcolor: '#fef2f2' } }}>삭제</MenuItem>
      </Menu>

      {/* 설명 팝오버 */}
      <Popover
        open={Boolean(infoAnchor)} anchorEl={infoAnchor?.el} onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 320, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 2 } }}
      >
        {infoAnchor && (() => {
          const group = groups.find(g => g.id === infoAnchor.groupId);
          const pattern = group?.patterns[infoAnchor.idx];
          return (
            <Box>
              {group?.law && <Typography sx={{ fontSize: '11px', color: '#3b82f6', fontWeight: 600, mb: 0.5 }}>{group.law}</Typography>}
              <Typography sx={{ fontSize: '13px', color: '#374151', lineHeight: 1.6 }}>
                {pattern?.description?.trim() || '설명이 없습니다.'}
              </Typography>
            </Box>
          );
        })()}
      </Popover>
    </Box>
  );
};

export default FilterPage2;
