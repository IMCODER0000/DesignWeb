import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Chip,
  Popover,
  FormControl,
  InputLabel,
  Select,
  Menu,
  MenuItem,
  Button,
  IconButton,
} from '@mui/material';
import './FilterPage.css'
import SearchIcon from '@mui/icons-material/Search';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useNavigate } from 'react-router-dom';
import MessageIcon from '@mui/icons-material/Message';
import PeopleIcon from '@mui/icons-material/People';
import DescriptionIcon from '@mui/icons-material/Description';
import StoreIcon from '@mui/icons-material/Store';
import SettingsIcon from '@mui/icons-material/Settings';
import RequestPageIcon from '@mui/icons-material/RequestPage';
import TuneIcon from '@mui/icons-material/Tune';
import FilterListIcon from '@mui/icons-material/FilterList';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';

const DRAWER_WIDTH = 240;

// function ExpandLessIcon(props: { sx: { fontSize: number; color: string } }) {
//   return null;
// }
//
// function ExpandMoreIcon(props: { sx: { fontSize: number; color: string } }) {
//   return null;
// }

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

const DETAIL_STEPS = ['기본 정보', '상세 정보'];
const PROTECTION_GRADES = ['매우높음', '높음', '보통', '낮음', '매우낮음'] as const;
type DetailForm = { patternName: string; patternValue: string; usageStatus: string; description: string; protectionGrade: string };

const Filter = () => {
  const [expandedId,          setExpandedId]          = useState<number | null>(null);
  const [selectedItems,       setSelectedItems]       = useState<number[]>([]);
  const [selectedDetailItems, setSelectedDetailItems] = useState<{[key: number]: number[]}>({});
  const [activeMenu,          setActiveMenu]          = useState('검출패턴');

  // ── 드래그 선택 ─────────────────────────────────────
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const dragRef  = useRef<{ active: boolean; startY: number; mode: 'select' | 'deselect' }>({ active: false, startY: 0, mode: 'select' });
  const [dragRange, setDragRange] = useState<{ top: number; bottom: number } | null>(null);

  // ── 필터 상태 ──────────────────────────────────────
  const [searchPanelAnchor, setSearchPanelAnchor] = useState<null | HTMLElement>(null);
  const [detailPanelAnchor, setDetailPanelAnchor] = useState<null | HTMLElement>(null);
  const [searchInputs, setSearchInputs] = useState<SearchInputs>({
    patternName: '', groupName: '', patternValue: '', description: '', law: '',
  });
  const [searchChips,    setSearchChips]    = useState<SearchChip[]>([]);
  const [usageFilter,    setUsageFilter]    = useState('전체');
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [addStep, setAddStep] = useState<'name' | 'subtitle'>('name');
  const newNameRef = useRef<HTMLInputElement>(null);
  const newSubtitleRef = useRef<HTMLInputElement>(null);

  // ── 패턴 상세 인라인 추가 ─────────────────────────────
  const [addingDetailId, setAddingDetailId] = useState<number | null>(null);
  const [infoAnchor, setInfoAnchor] = useState<{ el: HTMLElement; itemId: number; idx: number } | null>(null);
  const [detailMenuAnchor, setDetailMenuAnchor] = useState<{ el: HTMLElement; itemId: number; idx: number } | null>(null);
  const [editingDetail, setEditingDetail] = useState<{ itemId: number; idx: number } | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; code: string; status: string; description: string; protectionGrade: string }>({ name: '', code: '', status: '사용', description: '', protectionGrade: '' });
  const [detailStep, setDetailStep] = useState(0);
  const [detailForm, setDetailForm] = useState<DetailForm>({
    patternName: '', patternValue: '', usageStatus: '사용', description: '', protectionGrade: '',
  });

  const navigate = useNavigate();

  const menuItems = [
    { text: '검출패턴', icon: <DashboardIcon /> },
    { text: '제외대상필터', icon: <DashboardIcon /> }
  ];

  // ── 검색 필터 함수 ──────────────────────────────────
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

  const removeSearchChip = (id: number) => {
    setSearchChips(prev => prev.filter(c => c.id !== id));
  };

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

  const toggleItemSelection = (id: number) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBarMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startY = e.clientY;

    // 드래그 시작 시점의 선택 상태 스냅샷
    const initialSelected = [...selectedItems];

    // 첫 번째 hover 아이템으로 선택/해제 모드 결정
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

      // 범위 안: mode 적용 / 범위 밖: 드래그 전 초기 상태로 복원
      setSelectedItems(() => {
        const base = initialSelected.filter(id => !itemRefs.current.has(id) || !inRange.includes(id));
        if (m === 'select') {
          return [...new Set([...base, ...inRange])];
        } else {
          return base.filter(id => !inRange.includes(id));
        }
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
      // 전체 해제
      const newState = { ...selectedDetailItems };
      delete newState[parentId];
      setSelectedDetailItems(newState);
    } else {
      // 전체 선택
      setSelectedDetailItems(prev => ({
        ...prev,
        [parentId]: Array.from({ length: detailCount }, (_, i) => i)
      }));
    }
  };

  const toggleAllSelection = () => {
    if (selectedItems.length === listData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(listData.map((item) => item.id));
    }
  };

  const [listData, setListData] = useState([
    { id: 1, title: '고유식별정보', subtitle: '개인정보보호법 제24조3호', details: [
        { name: '주민등록번호', code: '\\d{6}-[1-4]\\d{6}', status: '사용', color: '#10b981', description: '대한민국에서 개인을 식별하기 위해 발급되는 고유 번호입니다.', protectionGrade: '매우높음' },
        { name: '여권번호', code: '[A-Z]\\d{8}', status: '미사용', color: '#9ca3af', description: '대한민국 국적자의 여권에 부여되는 고유 번호입니다.', protectionGrade: '높음' },
        { name: '운전면허번호', code: '[A-Z]\\d{8}', status: '사용', color: '#10b981', description: '개인이 운전면허를 취득할 때 발급받는 고유 번호입니다.', protectionGrade: '보통' },
        { name: '외국인등록번호', code: '[A-Z]\\d{8}', status: '미사용', color: '#9ca3af', description: '대한민국에 체류하는 외국인에게 부여되는 고유 번호입니다.', protectionGrade: '매우높음' },
    ]},
    { id: 2, title: '민감정보', subtitle: '개인정보보호법 제23조1호', details: [
      { name: '건강정보', code: '[A-Z0-9]{10}', status: '사용', color: '#10b981', description: '의료 기록 및 건강 관련 정보', protectionGrade: '매우높음' },
      { name: '금융정보', code: '\\d{4}-\\d{4}-\\d{4}', status: '미사용', color: '#9ca3af', description: '신용카드 등 금융 거래 정보', protectionGrade: '높음' },
    ]},
    { id: 3, title: '일반개인정보', subtitle: '개인정보보호법 제2조1호', details: [] },
    { id: 4, title: '행동정보', subtitle: '개인정보보호법 제2조6호', details: [] },
    { id: 5, title: '위치정보', subtitle: '위치정보의 보호 및 이용등에 관한 법률', details: [] },
    { id: 6, title: '영상정보', subtitle: '개인정보보호법 제25조1항', details: [] },
  ]);

  useEffect(() => {
    if (isAdding && newNameRef.current) {
      newNameRef.current.focus();
    }
  }, [isAdding]);

  const handleAddNew = () => {
    setIsAdding(true);
    setAddStep('name');
    setNewName('');
    setNewSubtitle('');
  };

  const handleSaveNew = () => {
    if (!newName.trim()) return;
    setListData(prev => [
      ...prev,
      { id: Date.now(), title: newName.trim(), subtitle: newSubtitle.trim(), details: [] },
    ]);
    setIsAdding(false);
    setNewName('');
    setNewSubtitle('');
    setAddStep('name');
  };

  const handleCancelNew = () => {
    setIsAdding(false);
    setNewName('');
    setNewSubtitle('');
    setAddStep('name');
  };

  const openDetailForm = (id: number) => {
    setAddingDetailId(id);
    setDetailStep(0);
    setDetailForm({ patternName: '', patternValue: '', usageStatus: '사용', description: '', protectionGrade: '' });
  };
  const closeDetailForm = () => { setAddingDetailId(null); setDetailStep(0); };

  const openEditDetail = (itemId: number, idx: number) => {
    const item = listData.find(i => i.id === itemId);
    const d = item?.details[idx] as { name: string; code: string; status: string; description?: string; protectionGrade?: string } | undefined;
    if (d) {
      setEditForm({ name: d.name, code: d.code, status: d.status || '사용', description: d.description || '', protectionGrade: d.protectionGrade || '' });
      setEditingDetail({ itemId, idx });
    }
    setDetailMenuAnchor(null);
  };
  const saveEditDetail = () => {
    if (!editingDetail) return;
    setListData(prev => prev.map(item =>
      item.id === editingDetail.itemId
        ? { ...item, details: item.details.map((d, i) =>
            i === editingDetail.idx
              ? { ...d, name: editForm.name, code: editForm.code, status: editForm.status, color: editForm.status === '사용' ? '#10b981' : '#9ca3af', description: editForm.description, protectionGrade: editForm.protectionGrade }
              : d
          ) }
        : item
    ));
    setEditingDetail(null);
  };
  const cancelEditDetail = () => { setEditingDetail(null); };
  const deleteDetail = (itemId: number, idx: number) => {
    setListData(prev => prev.map(item =>
      item.id === itemId ? { ...item, details: item.details.filter((_, i) => i !== idx) } : item
    ));
    setDetailMenuAnchor(null);
    setSelectedDetailItems(prev => {
      const arr = prev[itemId]?.filter(i => i !== idx).map(i => i > idx ? i - 1 : i) ?? [];
      return { ...prev, [itemId]: arr };
    });
  };

  const saveDetailForm = (itemId: number) => {
    if (!detailForm.patternName.trim()) return;
    setListData(prev => prev.map(item =>
      item.id === itemId
        ? { ...item, details: [...item.details, {
            name: detailForm.patternName,
            code: detailForm.patternValue,
            status: detailForm.usageStatus,
            color: detailForm.usageStatus === '사용' ? '#10b981' : '#9ca3af',
            description: detailForm.description || '',
            protectionGrade: detailForm.protectionGrade || '',
          }] }
        : item
    ));
    closeDetailForm();
  };

  useEffect(() => {
    if (isAdding && addStep === 'subtitle' && newSubtitleRef.current) {
      newSubtitleRef.current.focus();
    }
  }, [addStep, isAdding]);


    const locationOptions = (text: string) => {
        setActiveMenu(text);
        navigate('/filter/exclude');
    };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#fafbfc' }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: '#fff',
          borderBottom: '1px solid #e5e7eb',
          zIndex: 1201,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

            <Box>
              <Typography variant="h6" sx={{ color: '#1f2937', fontWeight: 700, fontSize: '20px' }}>
                Dataware
              </Typography>

            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>

          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1 }}>
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: '1px solid #e5e7eb',
              bgcolor: '#fff',
              position: 'relative',
            },
          }}
        >
        <Box sx={{ p: 2.5 }}>



        </Box>

        <Box sx={{ px: 2 }}>


          <List sx={{ py: 1 }}>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                      locationOptions(item.text);
                  }}
                  sx={{
                    borderRadius: '8px',
                    bgcolor: activeMenu === item.text ? '#f3f4f6' : 'transparent',
                    '&:hover': { bgcolor: '#f3f4f6' },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: activeMenu === item.text ? '#1f2937' : '#6b7280' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '14px',
                      fontWeight: activeMenu === item.text ? 600 : 500,
                      color: activeMenu === item.text ? '#1f2937' : '#6b7280',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>


      </Drawer>

        <Box component="main" sx={{ flexGrow: 1, px: 5, py: 4 }}>
          <Box sx={{ width: '100%', maxWidth: '1200px', mx: 'auto' }}>
          <Card sx={{ mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2.5 }}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>

                <Button
                  onClick={e => setSearchPanelAnchor(e.currentTarget)}
                  endIcon={<KeyboardArrowDownIcon />}
                  sx={{
                    height: 40, textTransform: 'none', fontSize: '14px', fontWeight: 500,
                    color: Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#1d4ed8' : '#374151',
                    bgcolor: Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#eff6ff' : '#fff',
                    border: `1px solid ${Boolean(searchPanelAnchor) || searchChips.length > 0 ? '#93c5fd' : '#d1d5db'}`,
                    borderRadius: '6px', px: 2,
                    '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                  }}
                >
                  <SearchIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  검색 {searchChips.length > 0 && `(${searchChips.length})`}
                </Button>

                {/* 상세 버튼 */}
                <Button
                  onClick={e => setDetailPanelAnchor(e.currentTarget)}
                  endIcon={<KeyboardArrowDownIcon />}
                  sx={{
                    height: 40, textTransform: 'none', fontSize: '14px', fontWeight: 500,
                    color: Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#1d4ed8' : '#374151',
                    bgcolor: Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#eff6ff' : '#fff',
                    border: `1px solid ${Boolean(detailPanelAnchor) || usageFilter !== '전체' || selectedGrades.length > 0 ? '#93c5fd' : '#d1d5db'}`,
                    borderRadius: '6px', px: 2,
                    '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd', color: '#1d4ed8' },
                  }}
                >
                  상세 {(usageFilter !== '전체' || selectedGrades.length > 0) && `(${(usageFilter !== '전체' ? 1 : 0) + selectedGrades.length})`}
                </Button>
              </Box>

              {/* ── 검색 패널 Popover ── */}
              <Popover
                open={Boolean(searchPanelAnchor)}
                anchorEl={searchPanelAnchor}
                onClose={() => setSearchPanelAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{ sx: { mt: 1, width: 480, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 0, overflow: 'visible' } }}
              >
                <Box sx={{ px: 2.5, pt: 2.5, pb: 0 }}>
                  <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 2 }}>
                    검색 조건 <span style={{ color: '#9ca3af', fontWeight: 400 }}>각 항목별로 Enter 또는 일괄 검색</span>
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {SEARCH_FIELDS.map(key => (
                      <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#6b7280', minWidth: 90, flexShrink: 0 }}>
                          {SEARCH_FIELD_LABELS[key]}
                        </Typography>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder={`${SEARCH_FIELD_LABELS[key]} 입력`}
                          value={searchInputs[key as keyof SearchInputs]}
                          onChange={e => setSearchInputs(prev => ({ ...prev, [key]: e.target.value }))}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                              applySearchField(key);
                            }
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              fontSize: '13px',
                              '& fieldset': { borderColor: '#e5e7eb' },
                              '&:hover fieldset': { borderColor: '#93c5fd' },
                              '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                              bgcolor: searchChips.some(c => c.key === key) ? '#eff6ff' : '#fff',
                            },
                          }}
                          InputProps={{
                            endAdornment: searchChips.some(c => c.key === key) ? (
                              <InputAdornment position="end">
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#3b82f6' }} />
                              </InputAdornment>
                            ) : undefined,
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
                <Box sx={{ px: 2.5, py: 2, mt: 1, borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <Button size="small" onClick={() => {
                    setSearchInputs({ patternName: '', groupName: '', patternValue: '', description: '', law: '' });
                    setSearchChips([]);
                  }} sx={{ textTransform: 'none', fontSize: '13px', color: '#9ca3af', '&:hover': { bgcolor: '#f9fafb' } }}>
                    초기화
                  </Button>
                  <Button size="small" variant="contained" onClick={applyAllSearchFields}
                    disabled={SEARCH_FIELDS.every(k => !searchInputs[k as keyof SearchInputs].trim())}
                    sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>
                    검색
                  </Button>
                </Box>
              </Popover>

              {/* ── 상세 패널 Popover ── */}
              <Popover
                open={Boolean(detailPanelAnchor)}
                anchorEl={detailPanelAnchor}
                onClose={() => setDetailPanelAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{ sx: { mt: 1, width: 360, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 0 } }}
              >
                <Box sx={{ px: 2.5, py: 2.5 }}>
                  {/* 사용여부 */}
                  <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 1.5 }}>사용 여부</Typography>
                  <Box sx={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: '6px', overflow: 'hidden', mb: 3 }}>
                    {['전체', '사용', '미사용'].map((s, i) => (
                      <Button key={s} size="small" onClick={() => setUsageFilter(s)} sx={{
                        flex: 1, textTransform: 'none', fontSize: '13px', fontWeight: 500, borderRadius: 0,
                        bgcolor: usageFilter === s ? '#3b82f6' : '#fff',
                        color: usageFilter === s ? '#fff' : '#6b7280',
                        border: 'none', borderRight: i < 2 ? '1px solid #e5e7eb' : 'none',
                        '&:hover': { bgcolor: usageFilter === s ? '#2563eb' : '#f9fafb' },
                      }}>{s}</Button>
                    ))}
                  </Box>
                  {/* 보호등급 */}
                  <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#374151', mb: 1.5 }}>
                    보호등급 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span>
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {['1등급', '2등급', '3등급', '4등급'].map(g => (
                      <Chip key={g} label={g} onClick={() => toggleGrade(g)} sx={{
                        bgcolor: selectedGrades.includes(g) ? '#3b82f6' : '#f3f4f6',
                        color: selectedGrades.includes(g) ? '#fff' : '#6b7280',
                        fontSize: '13px', fontWeight: 500, cursor: 'pointer', border: 'none',
                        '&:hover': { bgcolor: selectedGrades.includes(g) ? '#2563eb' : '#e5e7eb' },
                      }} />
                    ))}
                  </Box>
                </Box>
              </Popover>

              {/* ── 선택된 필터 칩 ── */}
              {hasActiveFilters && (
                <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                  {searchChips.map(chip => (
                    <Chip key={chip.id} label={chip.label} size="small" onDelete={() => removeSearchChip(chip.id)}
                      sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '12px', fontWeight: 500,
                        '& .MuiChip-deleteIcon': { color: '#93c5fd', '&:hover': { color: '#1e40af' } } }} />
                  ))}
                  {usageFilter !== '전체' && (
                    <Chip label={`사용여부: ${usageFilter}`} size="small" onDelete={() => removeDetailChip('usage', usageFilter)}
                      sx={{ bgcolor: '#dcfce7', color: '#166534', fontSize: '12px', fontWeight: 500,
                        '& .MuiChip-deleteIcon': { color: '#86efac', '&:hover': { color: '#166534' } } }} />
                  )}
                  {selectedGrades.map(g => (
                    <Chip key={g} label={`보호등급: ${g}`} size="small" onDelete={() => removeDetailChip('grade', g)}
                      sx={{ bgcolor: '#fef3c7', color: '#92400e', fontSize: '12px', fontWeight: 500,
                        '& .MuiChip-deleteIcon': { color: '#fcd34d', '&:hover': { color: '#92400e' } } }} />
                  ))}
                  <Button size="small" onClick={clearAllFilters}
                    sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1, '&:hover': { bgcolor: '#fee2e2' } }}>
                    전체 삭제
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>

            

            {selectedItems.length > 0 && (
                <Box
                    sx={{
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 2,
                    }}
                >
                    <Typography sx={{ fontSize: '14px', color: '#6b7280', fontWeight: 600 }}>
                        {selectedItems.length}개 선택됨
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            onClick={toggleAllSelection}
                            size="small"
                            variant="outlined"
                            sx={{
                                textTransform: 'none',
                                fontSize: '13px',
                                fontWeight: 600,
                                borderColor: '#d1d5db',
                                color: '#374151',
                                '&:hover': {
                                    borderColor: '#9ca3af',
                                    bgcolor: '#f9fafb',
                                },
                            }}
                        >
                            전체 선택
                        </Button>
                        <Button
                            onClick={toggleAllSelection}
                            size="small"
                            variant="outlined"
                            sx={{
                                textTransform: 'none',
                                fontSize: '13px',
                                fontWeight: 600,
                                borderColor: '#d1d5db',
                                color: '#374151',
                                '&:hover': {
                                    borderColor: '#9ca3af',
                                    bgcolor: '#f9fafb',
                                },
                            }}
                        >
                            전체 선택 해제
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            sx={{
                                textTransform: 'none',
                                fontSize: '13px',
                                fontWeight: 600,
                                borderColor: '#d1d5db',
                                color: '#374151',
                                '&:hover': {
                                    borderColor: '#9ca3af',
                                    bgcolor: '#f9fafb',
                                },
                            }}
                        >
                            수정
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            sx={{
                                textTransform: 'none',
                                fontSize: '13px',
                                fontWeight: 600,
                                borderColor: '#ef4444',
                                color: '#ef4444',
                                '&:hover': {
                                    borderColor: '#dc2626',
                                    bgcolor: '#fef2f2',
                                },
                            }}
                        >
                            삭제
                        </Button>
                    </Box>
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={handleAddNew}
                        sx={{
                            textTransform: 'none',
                            fontSize: '13px',
                            fontWeight: 600,
                            borderColor: '#d1d5db',
                            color: '#374151',
                            '&:hover': {
                                borderColor: '#9ca3af',
                                bgcolor: '#f9fafb',
                            },
                        }}
                    >
                        + 추가
                    </Button>
                </Box>
            )}
            {selectedItems.length === 0 && (
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={handleAddNew}
                        sx={{
                            textTransform: 'none',
                            fontSize: '13px',
                            fontWeight: 600,
                            borderColor: '#d1d5db',
                            color: '#374151',
                            '&:hover': {
                                borderColor: '#9ca3af',
                                bgcolor: '#f9fafb',
                            },
                        }}
                    >
                        + 추가
                    </Button>
                </Box>
            )}

            <Box sx={{ mt: 4, display: 'flex', gap: 3 }}>
              {/* ── 드래그 선택 막대 ── */}
              <Box
                onMouseDown={handleBarMouseDown}
                sx={{
                  width: 8,
                  borderRadius: 4,
                  bgcolor: '#e5e7eb',
                  flexShrink: 0,
                  cursor: 'ns-resize',
                  position: 'relative',
                  transition: 'background-color 0.15s',
                  '&:hover': { bgcolor: '#93c5fd' },
                  userSelect: 'none',
                }}
              >
                {/* 드래그 중 하이라이트 */}
                {dragRange && (
                  <Box sx={{
                    position: 'fixed',
                    left: 'inherit',
                    top: dragRange.top,
                    height: dragRange.bottom - dragRange.top,
                    width: 8,
                    bgcolor: '#3b82f6',
                    borderRadius: 4,
                    pointerEvents: 'none',
                    zIndex: 9999,
                  }} />
                )}
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
              {isAdding && (
                <Box key="new-item" sx={{ mb: 1 }}>
                  <Card sx={{ boxShadow: '0 0 0 2px rgba(0, 0, 0, 0.1)', transition: 'all 0.2s' }}>
                    <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <input
                          type="checkbox"
                          disabled
                          style={{ width: 18, height: 18, opacity: 0.25, cursor: 'not-allowed' }}
                        />
                        <Box sx={{ flex: 1, cursor: 'text' }} onClick={() => newNameRef.current?.focus()}>
                          <TextField
                            inputRef={newNameRef}
                            autoFocus
                            fullWidth
                            variant="standard"
                            placeholder="패턴명을 입력하세요"
                            value={newName}
                            onChange={e => setNewName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && newName.trim()) setAddStep('subtitle');
                              if (e.key === 'Escape') handleCancelNew();
                            }}
                            InputProps={{ disableUnderline: false }}
                            sx={{
                              '& .MuiInput-root': {
                                fontSize: '14px', fontWeight: 600, color: '#1f2937',
                                '&:before': { borderBottomColor: '#e5e7eb' },
                                '&:after': { borderBottomColor: '#3b82f6' },
                              },
                              '& input::placeholder': { color: '#9ca3af', fontWeight: 400, opacity: 1 },
                            }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography sx={{ fontSize: '12px', color: '#9ca3af' }}>
                            <ExpandLessIcon />
                          </Typography>
                        </Box>
                      </Box>

                      {/* ── 펼친 영역: [빨간 Chip | 법령 입력 | 총 0개] + [저장/취소] ── */}
                      <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e5e7eb' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1 }}>
                          {/* 기존 카드의 Chip + 법령 + 개수 자리 */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, mr: 2 }}>
                            <Chip
                              label={newName.trim() || '패턴명'}
                              size="small"
                              sx={{
                                bgcolor: newName.trim() ? '#ef4444' : '#f3f4f6',
                                color: newName.trim() ? '#fff' : '#9ca3af',
                                fontWeight: 600, fontSize: '12px', flexShrink: 0,
                                transition: 'background-color 0.2s, color 0.2s',
                              }}
                            />
                            <TextField
                              inputRef={newSubtitleRef}
                              fullWidth
                              variant="standard"
                              placeholder="법령을 입력하세요 (예: 개인정보보호법 제24조)"
                              value={newSubtitle}
                              onChange={e => setNewSubtitle(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter') handleSaveNew();
                                if (e.key === 'Escape') handleCancelNew();
                              }}
                              InputProps={{ disableUnderline: false }}
                              sx={{
                                '& .MuiInput-root': {
                                  fontSize: '13px', color: '#6b7280',
                                  '&:before': { borderBottomColor: '#e5e7eb' },
                                  '&:after': { borderBottomColor: '#3b82f6' },
                                },
                                '& input::placeholder': { color: '#d1d5db', opacity: 1 },
                              }}
                            />
                            <Chip
                              label="총 0개"
                              size="small"
                              sx={{ bgcolor: '#f3f4f6', color: '#9ca3af', fontWeight: 600, fontSize: '12px', flexShrink: 0 }}
                            />
                          </Box>
                          {/* 기존 카드의 액션 버튼 자리 */}
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                              size="small"
                              variant="contained"
                              onClick={handleSaveNew}
                              disabled={!newName.trim()}
                              sx={{
                                textTransform: 'none', fontSize: '13px', fontWeight: 600,
                                bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' },
                                '&:disabled': { bgcolor: '#e5e7eb', color: '#9ca3af' },
                              }}
                            >
                              저장
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={handleCancelNew}
                              sx={{
                                textTransform: 'none', fontSize: '13px', fontWeight: 600,
                                borderColor: '#d1d5db', color: '#374151',
                                '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' },
                              }}
                            >
                              취소
                            </Button>
                          </Box>
                        </Box>
                      </Box>

                    </CardContent>
                  </Card>
                </Box>
              )}

              {listData.map((item) => (
                <Box
                  key={item.id}
                  ref={(el) => {
                    if (el) itemRefs.current.set(item.id, el as HTMLDivElement);
                    else itemRefs.current.delete(item.id);
                  }}
                  sx={{ mb: 1 }}
                >
                  <Card
                    sx={{
                      boxShadow: selectedItems.includes(item.id)
                        ? '0 0 0 2px #3b82f6'
                        : '0 1px 3px rgba(0,0,0,0.05)',
                      transition: 'all 0.15s',
                      '&:hover': { boxShadow: selectedItems.includes(item.id) ? '0 0 0 2px #3b82f6' : '0 4px 6px rgba(0,0,0,0.1)' },
                    }}
                  >
                    <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        gap: 2
                      }}>
                        {/* 체크박스 */}
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            toggleItemSelection(item.id);
                          }}
                          style={{ 
                            width: 18, 
                            height: 18, 
                            cursor: 'pointer',
                            accentColor: '#3b82f6'
                          }}
                        />
                        
                        {/* 이름 */}
                        <Box
                          sx={{ flex: 1, cursor: 'pointer' }}
                          onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                        >
                          <Typography sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 600 }}>
                            {item.title}
                          </Typography>
                        </Box>


                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Typography sx={{ fontSize: '12px', color: '#9ca3af', cursor: 'pointer' }}>
                            {expandedId === item.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </Typography>
                        </Box>
                      </Box>

                      {expandedId === item.id && (
                        <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e5e7eb' }}>
                          {/* 헤더: 빨간 chip + 법령 + 총개수 + 액션버튼 */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Chip label={item.title} size="small" sx={{ bgcolor: '#ef4444', color: '#fff', fontWeight: 600, fontSize: '12px' }} />
                              <Typography sx={{ fontSize: '13px', color: '#6b7280' }}>{item.subtitle}</Typography>
                              <Chip label={`총 ${item.details.length}개`} size="small" sx={{ bgcolor: '#f3f4f6', color: '#374151', fontWeight: 600, fontSize: '12px' }} />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              {selectedDetailItems[item.id] && selectedDetailItems[item.id].length > 0 && (
                                <>
                                  <Typography sx={{ fontSize: '14px', color: '#6b7280', fontWeight: 600 }}>
                                    {selectedDetailItems[item.id].length}개 선택됨
                                  </Typography>
                                  <Button onClick={() => toggleAllDetailSelection(item.id, item.details.length)} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>전체 선택</Button>
                                  <Button onClick={() => toggleAllDetailSelection(item.id, item.details.length)} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>전체 선택 해제</Button>
                                  <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>수정</Button>
                                  <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#ef4444', color: '#ef4444', '&:hover': { borderColor: '#dc2626', bgcolor: '#fef2f2' } }}>삭제</Button>
                                </>
                              )}
                              <Button
                                size="small"
                                onClick={() => addingDetailId === item.id ? closeDetailForm() : openDetailForm(item.id)}
                                variant={addingDetailId === item.id ? 'contained' : 'outlined'}
                                sx={{
                                  textTransform: 'none', fontSize: '13px', fontWeight: 600,
                                  borderColor: '#d1d5db',
                                  color: addingDetailId === item.id ? '#fff' : '#374151',
                                  bgcolor: addingDetailId === item.id ? '#3b82f6' : 'transparent',
                                  '&:hover': { bgcolor: addingDetailId === item.id ? '#2563eb' : '#f9fafb', borderColor: '#9ca3af' },
                                }}
                              >
                                + 추가
                              </Button>
                            </Box>
                          </Box>

                          {/* 인라인 추가 카드 (2단계 스테퍼) */}
                          {addingDetailId === item.id && (
                            <Box sx={{ mb: 2, bgcolor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                              {/* 카드 헤더 */}
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, pt: 2, pb: 1.5, borderBottom: '1px solid #f3f4f6' }}>
                                <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#1f2937' }}>검출 패턴 추가</Typography>
                                <IconButton size="small" onClick={closeDetailForm} sx={{ color: '#9ca3af', '&:hover': { bgcolor: '#f3f4f6', color: '#374151' } }}>
                                  <CloseIcon fontSize="small" />
                                </IconButton>
                              </Box>
                              {/* 스테퍼 + 폼 */}
                              <Box sx={{ px: 3, pt: 2.5, pb: 2 }}>
                                {/* StepperBar */}
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
                                  {DETAIL_STEPS.map((label, idx) => (
                                    <React.Fragment key={label}>
                                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: idx < detailStep ? 'pointer' : 'default' }}
                                        onClick={() => { if (idx < detailStep) setDetailStep(idx); }}>
                                        <Box sx={{
                                          width: 28, height: 28, borderRadius: '50%',
                                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                                          bgcolor: idx <= detailStep ? '#3b82f6' : '#f3f4f6',
                                          border: idx > detailStep ? '1.5px solid #d1d5db' : 'none',
                                          color: idx <= detailStep ? '#fff' : '#9ca3af',
                                          fontSize: '12px', fontWeight: 700, transition: 'all 0.2s',
                                          boxShadow: idx === detailStep ? '0 0 0 4px rgba(59,130,246,0.15)' : 'none',
                                        }}>
                                          {idx < detailStep ? <CheckIcon sx={{ fontSize: 13 }} /> : idx + 1}
                                        </Box>
                                        <Typography sx={{ fontSize: '11px', mt: 0.5, whiteSpace: 'nowrap', fontWeight: idx === detailStep ? 700 : 400, color: idx === detailStep ? '#1f2937' : idx < detailStep ? '#3b82f6' : '#9ca3af' }}>
                                          {label}
                                        </Typography>
                                      </Box>
                                      {idx < DETAIL_STEPS.length - 1 && (
                                        <Box sx={{ flex: 1, height: '1.5px', mx: 1.5, mb: 2.5, bgcolor: idx < detailStep ? '#3b82f6' : '#e5e7eb', transition: 'background-color 0.3s' }} />
                                      )}
                                    </React.Fragment>
                                  ))}
                                </Box>
                                {/* StepFields */}
                                {detailStep === 0 ? (
                                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                                    <TextField fullWidth size="small" label="검출 패턴명" placeholder="예: 주민등록번호"
                                      value={detailForm.patternName}
                                      onChange={e => setDetailForm(p => ({ ...p, patternName: e.target.value }))}
                                      sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                                    <TextField fullWidth size="small" label="패턴 값" placeholder={String.raw`예: \d{6}-[1-4]\d{6}`}
                                      value={detailForm.patternValue}
                                      onChange={e => setDetailForm(p => ({ ...p, patternValue: e.target.value }))}
                                      sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                                    <FormControl fullWidth size="small">
                                      <InputLabel sx={{ fontSize: '13px' }}>사용 여부</InputLabel>
                                      <Select label="사용 여부" value={detailForm.usageStatus}
                                        onChange={e => setDetailForm(p => ({ ...p, usageStatus: e.target.value }))}
                                        sx={{ fontSize: '13px' }}>
                                        <MenuItem value="사용">사용</MenuItem>
                                        <MenuItem value="미사용">미사용</MenuItem>
                                      </Select>
                                    </FormControl>
                                  </Box>
                                ) : (
                                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                    <TextField fullWidth size="small" label="설명" placeholder="패턴에 대한 설명을 입력하세요"
                                      value={detailForm.description}
                                      onChange={e => setDetailForm(p => ({ ...p, description: e.target.value }))}
                                      multiline rows={2}
                                      sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                                    <FormControl fullWidth size="small">
                                      <InputLabel sx={{ fontSize: '13px' }}>보호 등급</InputLabel>
                                      <Select label="보호 등급" value={detailForm.protectionGrade}
                                        onChange={e => setDetailForm(p => ({ ...p, protectionGrade: e.target.value }))}
                                        sx={{ fontSize: '13px' }}>
                                        {PROTECTION_GRADES.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                                      </Select>
                                    </FormControl>
                                  </Box>
                                )}
                              </Box>
                              {/* 카드 푸터 */}
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, py: 1.5, borderTop: '1px solid #f3f4f6', bgcolor: '#fafbfc' }}>
                                <Typography sx={{ fontSize: '12px', color: '#9ca3af' }}>
                                  {detailStep + 1} / {DETAIL_STEPS.length} 단계 · {DETAIL_STEPS[detailStep]}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                  <Button onClick={closeDetailForm} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 500, borderColor: '#d1d5db', color: '#6b7280', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>취소</Button>
                                  {detailStep > 0 && (
                                    <Button onClick={() => setDetailStep(p => p - 1)} size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 500, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>이전</Button>
                                  )}
                                  {detailStep < DETAIL_STEPS.length - 1 ? (
                                    <Button onClick={() => setDetailStep(p => p + 1)} size="small" variant="contained" sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>다음</Button>
                                  ) : (
                                    <Button onClick={() => saveDetailForm(item.id)} size="small" variant="contained" disabled={!detailForm.patternName.trim()} sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>저장</Button>
                                  )}
                                </Box>
                              </Box>
                            </Box>
                          )}

                          {/* 패턴 목록 */}
                          {item.details.length === 0 && addingDetailId !== item.id && (
                            <Box sx={{ py: 4, textAlign: 'center' }}>
                              <Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>등록된 패턴이 없습니다. + 추가 버튼을 눌러 패턴을 등록하세요.</Typography>
                            </Box>
                          )}
                          {item.details.map((detail, idx) => {
                            const isEditing = editingDetail?.itemId === item.id && editingDetail?.idx === idx;
                            const isUsed = detail.status === '사용'; // 초록원 있으면 사용중, 없으면 사용안함
                            const protectionGrade = (detail as { protectionGrade?: string }).protectionGrade;
                            return (
                            <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, px: 1, borderBottom: idx < item.details.length - 1 ? '1px solid #f3f4f6' : 'none', bgcolor: isEditing ? '#f8fafc' : undefined, borderRadius: 1 }}>
                              {isEditing ? (
                                <>
                                  <Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                                    <TextField size="small" label="패턴명" value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} sx={{ minWidth: 120, '& .MuiInputBase-root': { fontSize: '13px' } }} />
                                    <TextField size="small" label="패턴 값" value={editForm.code} onChange={e => setEditForm(p => ({ ...p, code: e.target.value }))} sx={{ minWidth: 140, '& .MuiInputBase-root': { fontSize: '13px', fontFamily: 'monospace' } }} />
                                    <FormControl size="small" sx={{ minWidth: 90 }}>
                                      <InputLabel>사용 여부</InputLabel>
                                      <Select label="사용 여부" value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))} sx={{ fontSize: '13px' }}>
                                        <MenuItem value="사용">사용</MenuItem>
                                        <MenuItem value="미사용">미사용</MenuItem>
                                      </Select>
                                    </FormControl>
                                    <FormControl size="small" sx={{ minWidth: 100 }}>
                                      <InputLabel>보호 등급</InputLabel>
                                      <Select label="보호 등급" value={editForm.protectionGrade} onChange={e => setEditForm(p => ({ ...p, protectionGrade: e.target.value }))} sx={{ fontSize: '13px' }}>
                                        {PROTECTION_GRADES.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                                      </Select>
                                    </FormControl>
                                    <TextField size="small" label="설명" value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} placeholder="설명 (선택)" sx={{ minWidth: 180, flex: 1, '& .MuiInputBase-root': { fontSize: '13px' } }} />
                                  </Box>
                                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    <Button size="small" variant="contained" onClick={saveEditDetail} disabled={!editForm.name.trim()} sx={{ textTransform: 'none', fontSize: '12px', fontWeight: 600, py: 0.5 }}>저장</Button>
                                    <Button size="small" variant="outlined" onClick={cancelEditDetail} sx={{ textTransform: 'none', fontSize: '12px', py: 0.5 }}>취소</Button>
                                  </Box>
                                </>
                              ) : (
                                <>
                                  <input
                                    type="checkbox"
                                    checked={selectedDetailItems[item.id]?.includes(idx) || false}
                                    onChange={(e) => { e.stopPropagation(); toggleDetailItemSelection(item.id, idx); }}
                                    style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#3b82f6' }}
                                  />
                                  <Typography sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 500, minWidth: 120 }}>{detail.name}</Typography>
                                  <Typography sx={{ fontSize: '13px', color: '#6b7280', fontFamily: 'monospace', flex: 1 }}>{detail.code}</Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {isUsed ? (
                                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#16a34a', flexShrink: 0 }} title="사용중" />
                                    ) : (
                                      <Box sx={{ width: 10, height: 10, flexShrink: 0 }} title="사용안함" />
                                    )}
                                    {protectionGrade && (
                                      <Chip label={protectionGrade} size="small" sx={{ fontSize: '11px', height: 20, width: 64, '& .MuiChip-label': { display: 'flex', justifyContent: 'center', width: '100%' }, bgcolor: '#f3f4f6', color: '#6b7280', fontWeight: 500 }} />
                                    )}
                                  </Box>
                                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); setInfoAnchor({ el: e.currentTarget, itemId: item.id, idx }); }} sx={{ color: '#6b7280', '&:hover': { color: '#3b82f6' } }}>
                                    <InfoOutlinedIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => { e.stopPropagation(); setDetailMenuAnchor({ el: e.currentTarget, itemId: item.id, idx }); }}
                                    sx={{ color: '#9ca3af', '&:hover': { color: '#374151' } }}
                                  >
                                    <MoreVertIcon sx={{ fontSize: 18 }} />
                                  </IconButton>
                                </>
                              )}
                            </Box>
                          );})}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Box>
              ))}
              </Box>{/* ── 카드 목록 끝 ── */}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 점 세개 메뉴: 수정 / 삭제 */}
      <Menu
        anchorEl={detailMenuAnchor?.el}
        open={Boolean(detailMenuAnchor)}
        onClose={() => setDetailMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { minWidth: 100, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' } }}
      >
        <MenuItem onClick={() => detailMenuAnchor && openEditDetail(detailMenuAnchor.itemId, detailMenuAnchor.idx)} sx={{ fontSize: '13px' }}>
          수정
        </MenuItem>
        <MenuItem
          onClick={() => detailMenuAnchor && deleteDetail(detailMenuAnchor.itemId, detailMenuAnchor.idx)}
          sx={{ fontSize: '13px', color: '#ef4444', '&:hover': { bgcolor: '#fef2f2' } }}
        >
          삭제
        </MenuItem>
      </Menu>

      {/* 설명 Popover */}
      <Popover
        open={Boolean(infoAnchor)}
        anchorEl={infoAnchor?.el}
        onClose={() => setInfoAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { maxWidth: 320, borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', p: 2 } }}
      >
        <Typography sx={{ fontSize: '13px', color: '#374151', lineHeight: 1.6 }}>
          {infoAnchor
            ? (listData.find(i => i.id === infoAnchor.itemId)?.details[infoAnchor.idx] as { description?: string } | undefined)?.description?.trim() || '설명이 없습니다'
            : ''}
        </Typography>
      </Popover>
    </Box>
  );
};

export default Filter;
