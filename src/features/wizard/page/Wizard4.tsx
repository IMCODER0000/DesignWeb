import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Chip,
  Popover,
  Button,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import WizardSidebar from './WizardSidebar';

const SEARCH_FIELD_LABELS: Record<string, string> = {
  patternName:  '검출 패턴명',
  groupName:    '패턴 그룹명',
  patternValue: '패턴 값',
  description:  '설명',
  law:          '법령',
};

const SEARCH_FIELDS = Object.keys(SEARCH_FIELD_LABELS) as Array<keyof typeof SEARCH_FIELD_LABELS>;

type SearchInputs = { patternName: string; groupName: string; patternValue: string; description: string; law: string };
type SearchChip   = { id: number; key: string; label: string };

const listData = [
  { id: 1, title: '고유식별정보', subtitle: '개인정보보호법 제24조3호', details: [
    { name: '주민등록번호',   code: '\\d{6}-[1-4]\\d{6}',       status: '사용',  description: '대한민국에서 개인을 식별하기 위해 발급되는 고유 번호입니다.',   protectionGrade: '매우높음' },
    { name: '여권번호',       code: '[A-Z]\\d{8}',               status: '미사용',description: '대한민국 국적자의 여권에 부여되는 고유 번호입니다.',            protectionGrade: '높음'     },
    { name: '운전면허번호',   code: '[A-Z]\\d{8}',               status: '사용',  description: '개인이 운전면허를 취득할 때 발급받는 고유 번호입니다.',          protectionGrade: '보통'     },
    { name: '외국인등록번호', code: '[A-Z]\\d{8}',               status: '미사용',description: '대한민국에 체류하는 외국인에게 부여되는 고유 번호입니다.',       protectionGrade: '매우높음' },
  ]},
  { id: 2, title: '민감정보', subtitle: '개인정보보호법 제23조1호', details: [
    { name: '건강정보', code: '[A-Z0-9]{10}',       status: '사용',  description: '의료 기록 및 건강 관련 정보', protectionGrade: '매우높음' },
    { name: '금융정보', code: '\\d{4}-\\d{4}-\\d{4}', status: '미사용',description: '신용카드 등 금융 거래 정보', protectionGrade: '높음'     },
  ]},
  { id: 3, title: '일반개인정보', subtitle: '개인정보보호법 제2조1호',  details: [] },
  { id: 4, title: '행동정보',     subtitle: '개인정보보호법 제2조6호',  details: [] },
  { id: 5, title: '위치정보',     subtitle: '위치정보의 보호 및 이용등에 관한 법률', details: [] },
  { id: 6, title: '영상정보',     subtitle: '개인정보보호법 제25조1항', details: [] },
];

const Wizard4 = () => {
  const navigate = useNavigate();

  const [expandedId,          setExpandedId]          = useState<number | null>(null);
  const [selectedItems,       setSelectedItems]       = useState<number[]>([]);
  const [selectedDetailItems, setSelectedDetailItems] = useState<{ [key: number]: number[] }>({});

  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const dragRef  = useRef<{ active: boolean; startY: number; mode: 'select' | 'deselect' }>({ active: false, startY: 0, mode: 'select' });
  const [dragRange, setDragRange] = useState<{ top: number; bottom: number } | null>(null);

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
    const newChips = SEARCH_FIELDS
      .filter(k => searchInputs[k].trim())
      .map(k => ({ id: Date.now() + Math.random(), key: k, label: `${SEARCH_FIELD_LABELS[k]}: ${searchInputs[k].trim()}` }));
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

  const toggleGrade = (g: string) =>
    setSelectedGrades(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const hasActiveFilters = searchChips.length > 0 || usageFilter !== '전체' || selectedGrades.length > 0;

  const toggleItemSelection = (id: number) =>
    setSelectedItems(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);

  const toggleAllSelection = () => {
    setSelectedItems(prev => prev.length === listData.length ? [] : listData.map(item => item.id));
  };

  const handleBarMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const initialSelected = [...selectedItems];
    let mode: 'select' | 'deselect' = 'select';
    itemRefs.current.forEach((el, id) => {
      const rect = el.getBoundingClientRect();
      if (startY >= rect.top && startY <= rect.bottom) {
        mode = initialSelected.includes(id) ? 'deselect' : 'select';
      }
    });
    dragRef.current = { active: true, startY, mode };
    setDragRange({ top: startY, bottom: startY });

    const handleMouseMove = (ev: MouseEvent) => {
      if (!dragRef.current.active) return;
      const { startY: sy, mode: m } = dragRef.current;
      const minY = Math.min(sy, ev.clientY);
      const maxY = Math.max(sy, ev.clientY);
      setDragRange({ top: minY, bottom: maxY });
      const inRange: number[] = [];
      itemRefs.current.forEach((el, id) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= maxY && rect.bottom >= minY) inRange.push(id);
      });
      setSelectedItems(() => {
        const base = initialSelected.filter(id => !itemRefs.current.has(id) || !inRange.includes(id));
        if (m === 'select') return [...new Set([...base, ...inRange])];
        return base.filter(id => !inRange.includes(id));
      });
    };

    const handleMouseUp = () => {
      dragRef.current.active = false;
      setDragRange(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const toggleDetailItemSelection = (parentId: number, detailIndex: number) => {
    setSelectedDetailItems(prev => {
      const current = prev[parentId] || [];
      const newSelected = current.includes(detailIndex)
        ? current.filter(idx => idx !== detailIndex)
        : [...current, detailIndex];
      if (newSelected.length === 0) {
        const newState = { ...prev };
        delete newState[parentId];
        return newState;
      }
      return { ...prev, [parentId]: newSelected };
    });
  };

  const toggleAllDetailSelection = (parentId: number, detailCount: number) => {
    const current = selectedDetailItems[parentId] || [];
    if (current.length === detailCount) {
      const newState = { ...selectedDetailItems };
      delete newState[parentId];
      setSelectedDetailItems(newState);
    } else {
      setSelectedDetailItems(prev => ({ ...prev, [parentId]: Array.from({ length: detailCount }, (_, i) => i) }));
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f8fafc', overflow: 'hidden' }}>
      {/* AppBar */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e2e8f0', zIndex: 1201, flexShrink: 0 }}>
        <Toolbar sx={{ minHeight: '52px !important', px: 2.5 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '16px', color: '#0f172a', letterSpacing: '-0.3px' }}>Dataware</Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <WizardSidebar currentStep={3} />

        <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {/* 단일 흰색 카드 */}
          <Box sx={{
            flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
            maxWidth: 960, mx: 'auto', width: '100%',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.06)',
            bgcolor: '#fff',
          }}>
            {/* 고정 헤더 */}
            <Box sx={{ flexShrink: 0, px: 3, pt: 2.5, pb: 2, borderBottom: '1px solid #f1f5f9' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>검출패턴 선택</Typography>
                  <Typography sx={{ fontSize: '12.5px', color: '#94a3b8', mt: 0.3 }}>검출에 사용할 패턴을 선택하세요.</Typography>
                </Box>
                {selectedItems.length > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontSize: '12.5px', color: '#64748b', fontWeight: 500 }}>{selectedItems.length}개 선택됨</Typography>
                    <Button onClick={toggleAllSelection} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>전체 선택</Button>
                    <Button onClick={toggleAllSelection} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>선택 해제</Button>
                  </Box>
                )}
              </Box>

              {/* 필터 바 */}
              <Box sx={{ mt: 1.5, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <Button
                  onClick={e => setSearchPanelAnchor(e.currentTarget)}
                  endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    height: 34, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                    color: Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#1d4ed8' : '#64748b',
                    bgcolor: Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#eff6ff' : '#f8fafc',
                    border: `1px solid ${Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#93c5fd' : '#e2e8f0'}`,
                    borderRadius: '7px', px: 1.5,
                    '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                  }}
                >
                  <SearchIcon sx={{ fontSize: 14, mr: 0.5 }} />
                  검색 {searchChips.length > 0 && `(${searchChips.length})`}
                </Button>

                <Button
                  onClick={e => setDetailPanelAnchor(e.currentTarget)}
                  endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    height: 34, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                    color: Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#1d4ed8' : '#64748b',
                    bgcolor: Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#eff6ff' : '#f8fafc',
                    border: `1px solid ${Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#93c5fd' : '#e2e8f0'}`,
                    borderRadius: '7px', px: 1.5,
                    '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                  }}
                >
                  상세 {(usageFilter !== '전체' || selectedGrades.length > 0) && `(${(usageFilter !== '전체' ? 1 : 0) + selectedGrades.length})`}
                </Button>

                {hasActiveFilters && (
                  <>
                    {searchChips.map(chip => (
                      <Chip key={chip.id} label={chip.label} size="small" onDelete={() => removeSearchChip(chip.id)}
                        sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '12px', fontWeight: 500, height: 26,
                          '& .MuiChip-deleteIcon': { color: '#93c5fd', '&:hover': { color: '#1e40af' } } }} />
                    ))}
                    {usageFilter !== '전체' && (
                      <Chip label={`사용여부: ${usageFilter}`} size="small" onDelete={() => removeDetailChip('usage', usageFilter)}
                        sx={{ bgcolor: '#dcfce7', color: '#166534', fontSize: '12px', fontWeight: 500, height: 26,
                          '& .MuiChip-deleteIcon': { color: '#86efac', '&:hover': { color: '#166534' } } }} />
                    )}
                    {selectedGrades.map(g => (
                      <Chip key={g} label={`보호등급: ${g}`} size="small" onDelete={() => removeDetailChip('grade', g)}
                        sx={{ bgcolor: '#fef3c7', color: '#92400e', fontSize: '12px', fontWeight: 500, height: 26,
                          '& .MuiChip-deleteIcon': { color: '#fcd34d', '&:hover': { color: '#92400e' } } }} />
                    ))}
                    <Button size="small" onClick={clearAllFilters}
                      sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1, height: 26, minWidth: 0, '&:hover': { bgcolor: '#fee2e2' } }}>
                      전체 삭제
                    </Button>
                  </>
                )}
              </Box>
            </Box>

            {/* 스크롤 콘텐츠 */}
            <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5 }}>
              <Box sx={{ display: 'flex', gap: 2.5 }}>
                {/* 드래그 선택 막대 */}
                <Box
                  onMouseDown={handleBarMouseDown}
                  sx={{
                    width: 7, borderRadius: 4, bgcolor: '#e2e8f0', flexShrink: 0,
                    cursor: 'ns-resize', position: 'relative', transition: 'background-color 0.15s',
                    '&:hover': { bgcolor: '#93c5fd' }, userSelect: 'none',
                    alignSelf: 'stretch',
                  }}
                >
                  {dragRange && (
                    <Box sx={{
                      position: 'fixed', top: dragRange.top,
                      height: dragRange.bottom - dragRange.top, width: 7,
                      bgcolor: '#2563eb', borderRadius: 4, pointerEvents: 'none', zIndex: 9999,
                    }} />
                  )}
                </Box>

                {/* 패턴 카드 목록 */}
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {listData.map(item => (
                    <Box
                      key={item.id}
                      ref={el => {
                        if (el) itemRefs.current.set(item.id, el as HTMLDivElement);
                        else itemRefs.current.delete(item.id);
                      }}
                    >
                      <Card sx={{
                        boxShadow: selectedItems.includes(item.id) ? '0 0 0 2px #2563eb' : '0 1px 4px rgba(0,0,0,0.06)',
                        border: selectedItems.includes(item.id) ? '1px solid #2563eb' : '1px solid #f1f5f9',
                        borderRadius: '10px',
                        transition: 'all 0.15s',
                        '&:hover': { boxShadow: selectedItems.includes(item.id) ? '0 0 0 2px #2563eb' : '0 2px 8px rgba(0,0,0,0.08)' },
                      }}>
                        <CardContent sx={{ py: 1.75, px: 2.5, '&:last-child': { pb: 1.75 } }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <input
                              type="checkbox"
                              checked={selectedItems.includes(item.id)}
                              onChange={e => { e.stopPropagation(); toggleItemSelection(item.id); }}
                              style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#2563eb' }}
                            />
                            <Box sx={{ flex: 1, cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>
                              <Typography sx={{ fontSize: '13.5px', color: '#0f172a', fontWeight: 600 }}>{item.title}</Typography>
                              <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>{item.subtitle}</Typography>
                            </Box>
                            {item.details.length > 0 && (
                              <Chip label={`${item.details.length}개`} size="small" sx={{ bgcolor: '#f1f5f9', color: '#64748b', fontSize: '11px', fontWeight: 600, height: 20 }} />
                            )}
                            <Box
                              sx={{ cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
                              onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                            >
                              {expandedId === item.id ? <ExpandLessIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
                            </Box>
                          </Box>

                          {expandedId === item.id && (
                            <Box sx={{ mt: 2.5, pt: 2.5, borderTop: '1px solid #f1f5f9' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                  <Chip label={item.title} size="small" sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontWeight: 600, fontSize: '12px', height: 22 }} />
                                  <Typography sx={{ fontSize: '12px', color: '#94a3b8' }}>{item.subtitle}</Typography>
                                </Box>
                                {selectedDetailItems[item.id]?.length > 0 && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography sx={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
                                      {selectedDetailItems[item.id].length}개 선택됨
                                    </Typography>
                                    <Button onClick={() => toggleAllDetailSelection(item.id, item.details.length)} size="small" variant="outlined"
                                      sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>
                                      전체 선택
                                    </Button>
                                    <Button onClick={() => toggleAllDetailSelection(item.id, item.details.length)} size="small" variant="outlined"
                                      sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#e2e8f0', color: '#334155', borderRadius: '6px', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}>
                                      선택 해제
                                    </Button>
                                  </Box>
                                )}
                              </Box>

                              {item.details.length === 0 && (
                                <Box sx={{ py: 3, textAlign: 'center' }}>
                                  <Typography sx={{ fontSize: '13px', color: '#94a3b8' }}>등록된 패턴이 없습니다.</Typography>
                                </Box>
                              )}

                              {item.details.map((detail, idx) => {
                                const isUsed = detail.status === '사용';
                                return (
                                  <Box key={idx} sx={{
                                    display: 'flex', alignItems: 'center', gap: 2,
                                    py: 1.25, px: 0.5,
                                    borderBottom: idx < item.details.length - 1 ? '1px solid #f8fafc' : 'none',
                                  }}>
                                    <input
                                      type="checkbox"
                                      checked={selectedDetailItems[item.id]?.includes(idx) || false}
                                      onChange={e => { e.stopPropagation(); toggleDetailItemSelection(item.id, idx); }}
                                      style={{ width: 15, height: 15, cursor: 'pointer', accentColor: '#2563eb' }}
                                    />
                                    <Typography sx={{ fontSize: '13px', color: '#0f172a', fontWeight: 500, minWidth: 120 }}>{detail.name}</Typography>
                                    <Typography sx={{ fontSize: '12.5px', color: '#64748b', fontFamily: 'monospace', flex: 1 }}>{detail.code}</Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: isUsed ? '#16a34a' : '#e2e8f0', flexShrink: 0 }} />
                                      {detail.protectionGrade && (
                                        <Chip label={detail.protectionGrade} size="small"
                                          sx={{ fontSize: '11px', height: 20, minWidth: 64, bgcolor: '#f1f5f9', color: '#64748b', fontWeight: 500 }} />
                                      )}
                                    </Box>
                                    <IconButton size="small"
                                      onClick={e => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, itemId: item.id, idx }); }}
                                      sx={{ color: '#94a3b8', '&:hover': { color: '#2563eb' } }}>
                                      <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </Box>
                                );
                              })}
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>

            {/* 고정 푸터 */}
            <Box sx={{ flexShrink: 0, px: 3, py: 2, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/wizard3')}
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', borderColor: '#e2e8f0', color: '#64748b', '&:hover': { borderColor: '#94a3b8', bgcolor: '#f8fafc' } }}
              >
                이전
              </Button>
              <Button
                variant="contained"
                sx={{ px: 2.5, py: 0.9, borderRadius: '8px', fontSize: '13px', fontWeight: 600, textTransform: 'none', bgcolor: '#2563eb', boxShadow: 'none', '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' } }}
              >
                완료
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 검색 패널 Popover */}
      <Popover
        open={Boolean(searchPanelAnchor)}
        anchorEl={searchPanelAnchor}
        onClose={() => setSearchPanelAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { mt: 1, width: 480, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 0 } }}
      >
        <Box sx={{ px: 2.5, pt: 2.5, pb: 0 }}>
          <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#334155', mb: 2 }}>
            검색 조건 <span style={{ color: '#94a3b8', fontWeight: 400 }}>각 항목별로 Enter 또는 일괄 검색</span>
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {SEARCH_FIELDS.map(key => (
              <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#64748b', minWidth: 90, flexShrink: 0 }}>
                  {SEARCH_FIELD_LABELS[key]}
                </Typography>
                <TextField
                  fullWidth size="small"
                  placeholder={`${SEARCH_FIELD_LABELS[key]} 입력`}
                  value={searchInputs[key as keyof SearchInputs]}
                  onChange={e => setSearchInputs(prev => ({ ...prev, [key]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) applySearchField(key); }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: '13px', bgcolor: '#f8fafc',
                      '& fieldset': { borderColor: '#e2e8f0' },
                      '&:hover fieldset': { borderColor: '#93c5fd' },
                      '&.Mui-focused fieldset': { borderColor: '#2563eb' },
                    },
                  }}
                  InputProps={{
                    endAdornment: searchChips.some(c => c.key === key) ? (
                      <InputAdornment position="end">
                        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#2563eb' }} />
                      </InputAdornment>
                    ) : undefined,
                  }}
                />
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ px: 2.5, py: 2, mt: 1, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button size="small" onClick={() => { setSearchInputs({ patternName: '', groupName: '', patternValue: '', description: '', law: '' }); setSearchChips([]); }}
            sx={{ textTransform: 'none', fontSize: '13px', color: '#94a3b8', '&:hover': { bgcolor: '#f8fafc' } }}>
            초기화
          </Button>
          <Button size="small" variant="contained" onClick={applyAllSearchFields}
            disabled={SEARCH_FIELDS.every(k => !searchInputs[k as keyof SearchInputs].trim())}
            sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#2563eb', boxShadow: 'none', '&:hover': { bgcolor: '#1d4ed8', boxShadow: 'none' } }}>
            검색
          </Button>
        </Box>
      </Popover>

      {/* 상세 패널 Popover */}
      <Popover
        open={Boolean(detailPanelAnchor)}
        anchorEl={detailPanelAnchor}
        onClose={() => setDetailPanelAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { mt: 1, width: 340, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 0 } }}
      >
        <Box sx={{ px: 2.5, py: 2.5 }}>
          <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#334155', mb: 1.5 }}>사용 여부</Typography>
          <Box sx={{ display: 'flex', border: '1px solid #e2e8f0', borderRadius: '7px', overflow: 'hidden', mb: 3 }}>
            {['전체', '사용', '미사용'].map((s, i) => (
              <Button key={s} size="small" onClick={() => setUsageFilter(s)} sx={{
                flex: 1, textTransform: 'none', fontSize: '13px', fontWeight: 500, borderRadius: 0,
                bgcolor: usageFilter === s ? '#2563eb' : '#fff',
                color: usageFilter === s ? '#fff' : '#64748b',
                border: 'none', borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                '&:hover': { bgcolor: usageFilter === s ? '#1d4ed8' : '#f8fafc' },
              }}>{s}</Button>
            ))}
          </Box>
          <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#334155', mb: 1.5 }}>
            보호등급 <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 400 }}>중복선택 가능</span>
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {['1등급', '2등급', '3등급', '4등급'].map(g => (
              <Chip key={g} label={g} onClick={() => toggleGrade(g)} sx={{
                bgcolor: selectedGrades.includes(g) ? '#2563eb' : '#f1f5f9',
                color: selectedGrades.includes(g) ? '#fff' : '#64748b',
                fontSize: '13px', fontWeight: 500, cursor: 'pointer',
                '&:hover': { bgcolor: selectedGrades.includes(g) ? '#1d4ed8' : '#e2e8f0' },
              }} />
            ))}
          </Box>
        </Box>
      </Popover>

      {/* ⓘ 설명 Popover */}
      <Popover
        open={Boolean(infoAnchor)}
        anchorEl={infoAnchor?.el}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 320, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 2.5 } }}
      >
        <Typography sx={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
          {infoAnchor
            ? listData.find(i => i.id === infoAnchor.itemId)?.details[infoAnchor.idx]?.description?.trim() || '설명이 없습니다'
            : ''}
        </Typography>
      </Popover>
    </Box>
  );
};

export default Wizard4;
