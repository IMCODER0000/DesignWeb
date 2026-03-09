import React, { useState, useRef } from "react";
import {
    AppBar, Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Toolbar, Typography, TextField, InputAdornment, FormControl, Select, MenuItem,
    Menu, Button, Chip, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Checkbox, IconButton, InputLabel, Dialog,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import TuneIcon from "@mui/icons-material/Tune";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate, useLocation } from 'react-router-dom';

const DRAWER_WIDTH = 240;

const menuItems = [
    { text: '검출패턴',    icon: <DashboardIcon fontSize="small" />, path: '/filter/' },
    { text: '제외필터 v1', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude' },
    { text: '제외필터 v2', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude2' },
    { text: '제외필터 v3', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude3' },
    { text: '제외필터 v4', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude4' },
    { text: '제외필터 v5', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude5' },
];

const tableData = [
    { id: 1,  excludeTarget: '주민등록번호',   excludeItem: '개인식별정보', dbmsType: 'oracle',     excludeValue: '123456-1234567',      usageStatus: '사용',   excludeReason: '개인정보보호법 민감정보' },
    { id: 2,  excludeTarget: '여권번호',        excludeItem: '여권정보',     dbmsType: 'mysql',      excludeValue: 'M12345678',           usageStatus: '미사용', excludeReason: '여권법 보호대상' },
    { id: 3,  excludeTarget: '운전면허번호',    excludeItem: '면허정보',     dbmsType: 'mssql',      excludeValue: '12-34-567890',        usageStatus: '사용',   excludeReason: '도로교통법 개인정보' },
    { id: 4,  excludeTarget: '외국인등록번호',  excludeItem: '외국인정보',   dbmsType: 'postgresql', excludeValue: '987654-1234567',      usageStatus: '미사용', excludeReason: '출입국관리법 보호대상' },
    { id: 5,  excludeTarget: '사업자등록번호',  excludeItem: '사업자정보',   dbmsType: 'tibero',     excludeValue: '123-45-67890',        usageStatus: '사용',   excludeReason: '사업자정보 보호' },
    { id: 6,  excludeTarget: '신용카드번호',    excludeItem: '금융정보',     dbmsType: 'oracle',     excludeValue: '1234-5678-9012-3456', usageStatus: '사용',   excludeReason: '전자금융거래법 보호대상' },
    { id: 7,  excludeTarget: '계좌번호',        excludeItem: '금융정보',     dbmsType: 'mysql',      excludeValue: '123-456789-01-234',   usageStatus: '미사용', excludeReason: '금융실명법 보호대상' },
    { id: 8,  excludeTarget: '휴대폰번호',      excludeItem: '통신정보',     dbmsType: 'mssql',      excludeValue: '010-1234-5678',       usageStatus: '사용',   excludeReason: '통신비밀보호법 보호대상' },
    { id: 9,  excludeTarget: '전화번호',        excludeItem: '통신정보',     dbmsType: 'postgresql', excludeValue: '02-1234-5678',        usageStatus: '사용',   excludeReason: '통신비밀보호법 보호대상' },
    { id: 10, excludeTarget: '이메일주소',      excludeItem: '개인식별정보', dbmsType: 'tibero',     excludeValue: 'user@example.com',    usageStatus: '미사용', excludeReason: '개인정보보호법 이메일' },
    { id: 11, excludeTarget: '주소',            excludeItem: '위치정보',     dbmsType: 'oracle',     excludeValue: '서울시 강남구 ...',   usageStatus: '사용',   excludeReason: '위치정보보호법 보호대상' },
    { id: 12, excludeTarget: '생년월일',        excludeItem: '개인식별정보', dbmsType: 'mysql',      excludeValue: '19900101',            usageStatus: '사용',   excludeReason: '개인정보보호법 생년월일' },
    { id: 13, excludeTarget: '건강보험번호',    excludeItem: '의료정보',     dbmsType: 'mssql',      excludeValue: '1234567890',          usageStatus: '미사용', excludeReason: '의료법 보호대상' },
    { id: 14, excludeTarget: '차량번호',        excludeItem: '교통정보',     dbmsType: 'postgresql', excludeValue: '12가3456',            usageStatus: '사용',   excludeReason: '개인정보보호법 차량번호' },
    { id: 15, excludeTarget: 'IP주소',          excludeItem: '기술정보',     dbmsType: 'tibero',     excludeValue: '192.168.0.1',         usageStatus: '사용',   excludeReason: '개인정보보호법 IP주소' },
    { id: 16, excludeTarget: 'MAC주소',         excludeItem: '기술정보',     dbmsType: 'oracle',     excludeValue: '00:1A:2B:3C:4D:5E',  usageStatus: '미사용', excludeReason: '네트워크 정보 보호' },
    { id: 17, excludeTarget: '쿠키값',          excludeItem: '기술정보',     dbmsType: 'mysql',      excludeValue: 'COOKIE_ID_12345',     usageStatus: '사용',   excludeReason: '정보통신망법 쿠키' },
    { id: 18, excludeTarget: '세션ID',          excludeItem: '기술정보',     dbmsType: 'mssql',      excludeValue: 'SESSION_ABC123',      usageStatus: '미사용', excludeReason: '정보통신망법 세션' },
    { id: 19, excludeTarget: '지문정보',        excludeItem: '생체정보',     dbmsType: 'postgresql', excludeValue: 'FINGERPRINT_DATA',    usageStatus: '사용',   excludeReason: '생체정보보호법 지문' },
    { id: 20, excludeTarget: '얼굴정보',        excludeItem: '생체정보',     dbmsType: 'tibero',     excludeValue: 'FACE_DATA',           usageStatus: '사용',   excludeReason: '생체정보보호법 얼굴' },
];

const ExcludeFilter4 = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [searchQuery,     setSearchQuery]     = useState('');
    const [searchMode,      setSearchMode]      = useState<'대상' | '값' | '제외사유'>('대상');
    const [selectedItems,   setSelectedItems]   = useState<string[]>([]);
    const [selectedDbms,    setSelectedDbms]    = useState<string[]>([]);
    const [selectedUsage,   setSelectedUsage]   = useState('전체');
    const [itemMenuAnchor,  setItemMenuAnchor]  = useState<null | HTMLElement>(null);
    const [dbmsMenuAnchor,  setDbmsMenuAnchor]  = useState<null | HTMLElement>(null);
    const [selectedRows,    setSelectedRows]    = useState<number[]>([]);
    const rowRefs    = useRef<Map<number, HTMLTableRowElement>>(new Map());
    const rowDragRef = useRef<{ active: boolean; startY: number; mode: 'select' | 'deselect' }>({ active: false, startY: 0, mode: 'select' });
    const [rowDragRange, setRowDragRange] = useState<{ top: number; bottom: number } | null>(null);
    const [expandedRows,    setExpandedRows]    = useState<number[]>([]);
    const [dialogOpen,      setDialogOpen]      = useState(false);

    const [excludeTarget, setExcludeTarget] = useState('');
    const [excludeItem,   setExcludeItem]   = useState('');
    const [excludeValue,  setExcludeValue]  = useState('');
    const [minValue,      setMinValue]      = useState('');
    const [maxValue,      setMaxValue]      = useState('');
    const [excludeReason, setExcludeReason] = useState('');
    const [dbmsType,      setDbmsType]      = useState('');
    const [usageStatus,   setUsageStatus]   = useState('');

    const itemOptions = ['개인식별정보', '여권정보', '면허정보', '외국인정보', '사업자정보', '금융정보', '통신정보', '위치정보', '기술정보', '생체정보', '의료정보'];
    const dbmsOptions  = ['oracle', 'mysql', 'mssql', 'postgresql', 'tibero'];

    const toggleItem = (v: string) => setSelectedItems(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
    const toggleDbms = (v: string) => setSelectedDbms(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
    const toggleRowSelection = (id: number) => setSelectedRows(p => p.includes(id) ? p.filter(r => r !== id) : [...p, id]);
    const toggleAllRows = () => setSelectedRows(selectedRows.length === tableData.length ? [] : tableData.map(r => r.id));
    const toggleRowExpansion = (id: number) => setExpandedRows(p => p.includes(id) ? p.filter(r => r !== id) : [...p, id]);

    const handleBarMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        const startY = e.clientY;
        const initialSelected = [...selectedRows];
        let mode: 'select' | 'deselect' = 'select';
        rowRefs.current.forEach((el, id) => {
            const rect = el.getBoundingClientRect();
            if (startY >= rect.top && startY <= rect.bottom)
                mode = initialSelected.includes(id) ? 'deselect' : 'select';
        });
        rowDragRef.current = { active: true, startY, mode };
        setRowDragRange({ top: startY, bottom: startY });
        const handleMouseMove = (ev: MouseEvent) => {
            if (!rowDragRef.current.active) return;
            const { startY: sy, mode: m } = rowDragRef.current;
            const minY = Math.min(sy, ev.clientY);
            const maxY = Math.max(sy, ev.clientY);
            setRowDragRange({ top: minY, bottom: maxY });
            const inRange: number[] = [];
            rowRefs.current.forEach((el, id) => {
                const rect = el.getBoundingClientRect();
                if (rect.top <= maxY && rect.bottom >= minY) inRange.push(id);
            });
            setSelectedRows(() => {
                const base = initialSelected.filter(id => !rowRefs.current.has(id) || !inRange.includes(id));
                return m === 'select' ? [...new Set([...base, ...inRange])] : base.filter(id => !inRange.includes(id));
            });
        };
        const handleMouseUp = () => {
            rowDragRef.current.active = false;
            setRowDragRange(null);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const handleOpen  = () => { setDialogOpen(true); };
    const handleClose = () => { setDialogOpen(false); };

    const handleFormSubmit = () => {
        console.log('추가:', { excludeTarget, excludeItem, excludeValue, minValue, maxValue, excludeReason, dbmsType, usageStatus });
        setExcludeTarget(''); setExcludeItem(''); setExcludeValue('');
        setMinValue(''); setMaxValue(''); setExcludeReason('');
        setDbmsType(''); setUsageStatus('');
        handleClose();
    };

    const AllFields = () => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField fullWidth size="small" label="제외 대상" placeholder="예: 주민등록번호"
                    value={excludeTarget} onChange={e => setExcludeTarget(e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '13px' }}>제외 항목</InputLabel>
                    <Select label="제외 항목" value={excludeItem} onChange={e => setExcludeItem(e.target.value)} sx={{ fontSize: '13px' }}>
                        <MenuItem value="개인식별정보">개인식별정보</MenuItem>
                        <MenuItem value="금융정보">금융정보</MenuItem>
                        <MenuItem value="의료정보">의료정보</MenuItem>
                        <MenuItem value="생체정보">생체정보</MenuItem>
                        <MenuItem value="기술정보">기술정보</MenuItem>
                        <MenuItem value="위치정보">위치정보</MenuItem>
                    </Select>
                </FormControl>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '13px' }}>DBMS 유형</InputLabel>
                    <Select label="DBMS 유형" value={dbmsType} onChange={e => setDbmsType(e.target.value)} sx={{ fontSize: '13px' }}>
                        <MenuItem value="oracle">오라클</MenuItem>
                        <MenuItem value="mysql">MySQL</MenuItem>
                        <MenuItem value="mssql">MSSQL</MenuItem>
                        <MenuItem value="postgresql">PostgreSQL</MenuItem>
                        <MenuItem value="tibero">Tibero</MenuItem>
                    </Select>
                </FormControl>
                <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '13px' }}>사용 여부</InputLabel>
                    <Select label="사용 여부" value={usageStatus} onChange={e => setUsageStatus(e.target.value)} sx={{ fontSize: '13px' }}>
                        <MenuItem value="사용">사용</MenuItem>
                        <MenuItem value="미사용">미사용</MenuItem>
                    </Select>
                </FormControl>
            </Box>
            <TextField fullWidth size="small" label="제외값" placeholder="예: 123456-1234567"
                value={excludeValue} onChange={e => setExcludeValue(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField fullWidth size="small" label="최소값" value={minValue}
                    onChange={e => setMinValue(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
                <TextField fullWidth size="small" label="최대값" value={maxValue}
                    onChange={e => setMaxValue(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
            </Box>
            <TextField fullWidth multiline rows={3} size="small" label="제외 사유"
                value={excludeReason} onChange={e => setExcludeReason(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { fontSize: '13px' } }} />
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#fafbfc' }}>
            <AppBar position="static" elevation={0} sx={{ bgcolor: '#fff', borderBottom: '1px solid #e5e7eb', zIndex: 1201 }}>
                <Toolbar sx={{ justifyContent: 'space-between', py: 1.5 }}>
                    <Typography variant="h6" sx={{ color: '#1f2937', fontWeight: 700, fontSize: '20px' }}>Dataware</Typography>
                </Toolbar>
            </AppBar>

            <Box sx={{ display: 'flex', flex: 1 }}>
                <Drawer variant="permanent" sx={{
                    width: DRAWER_WIDTH, flexShrink: 0,
                    '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', borderRight: '1px solid #e5e7eb', bgcolor: '#fff', position: 'relative' },
                }}>
                    <Box sx={{ px: 2, pt: 2.5 }}>
                        <List sx={{ py: 0 }}>
                            {menuItems.map(item => {
                                const isActive = location.pathname === item.path || (item.path !== '/filter/' && location.pathname.startsWith(item.path));
                                return (
                                    <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                                        <ListItemButton onClick={() => navigate(item.path)} sx={{ borderRadius: '8px', bgcolor: isActive ? '#f3f4f6' : 'transparent', '&:hover': { bgcolor: '#f3f4f6' } }}>
                                            <ListItemIcon sx={{ minWidth: 32, color: isActive ? '#1f2937' : '#6b7280' }}>{item.icon}</ListItemIcon>
                                            <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '13px', fontWeight: isActive ? 600 : 500, color: isActive ? '#1f2937' : '#6b7280' }} />
                                        </ListItemButton>
                                    </ListItem>
                                );
                            })}
                        </List>
                    </Box>
                </Drawer>

                <Box component="main" sx={{ flexGrow: 1, px: 5, py: 4, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ width: '100%', maxWidth: '1200px', mx: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>

                        {/* 검색 / 필터 바 */}
                        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                                <Button onClick={e => setItemMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                    minWidth: 130, height: 40, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                    color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                    justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                }}>항목 {selectedItems.length > 0 && `(${selectedItems.length})`}</Button>
                                <Menu anchorEl={itemMenuAnchor} open={Boolean(itemMenuAnchor)} onClose={() => setItemMenuAnchor(null)}
                                    PaperProps={{ sx: { minWidth: 360, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' } }}>
                                    <Box sx={{ px: 2.5, py: 2 }}>
                                        <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1.5 }}>제외 항목 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span></Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {itemOptions.map(item => (
                                                <Chip key={item} label={item} onClick={() => toggleItem(item)} sx={{
                                                    bgcolor: selectedItems.includes(item) ? '#3b82f6' : '#f3f4f6', color: selectedItems.includes(item) ? '#fff' : '#6b7280',
                                                    fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: 'none',
                                                    '&:hover': { bgcolor: selectedItems.includes(item) ? '#2563eb' : '#e5e7eb' },
                                                }} />
                                            ))}
                                        </Box>
                                    </Box>
                                </Menu>
                                <Button onClick={e => setDbmsMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                    minWidth: 130, height: 40, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                    color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                    justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                }}>DBMS {selectedDbms.length > 0 && `(${selectedDbms.length})`}</Button>
                                <Menu anchorEl={dbmsMenuAnchor} open={Boolean(dbmsMenuAnchor)} onClose={() => setDbmsMenuAnchor(null)}
                                    PaperProps={{ sx: { minWidth: 280, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' } }}>
                                    <Box sx={{ px: 2.5, py: 2 }}>
                                        <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1.5 }}>DBMS 유형 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span></Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {dbmsOptions.map(db => (
                                                <Chip key={db} label={db.toUpperCase()} onClick={() => toggleDbms(db)} sx={{
                                                    bgcolor: selectedDbms.includes(db) ? '#3b82f6' : '#eff6ff', color: selectedDbms.includes(db) ? '#fff' : '#3b82f6',
                                                    fontSize: '12px', fontWeight: 600, cursor: 'pointer', border: 'none',
                                                    '&:hover': { bgcolor: selectedDbms.includes(db) ? '#2563eb' : '#dbeafe' },
                                                }} />
                                            ))}
                                        </Box>
                                    </Box>
                                </Menu>
                                <Box sx={{ display: 'flex', border: '1px solid #d1d5db', borderRadius: '4px', overflow: 'hidden', height: 40 }}>
                                    {['전체', '사용', '미사용'].map((s, i) => (
                                        <Button key={s} size="small" onClick={() => setSelectedUsage(s)} sx={{
                                            minWidth: 54, fontSize: '13px', fontWeight: 500, textTransform: 'none',
                                            bgcolor: selectedUsage === s ? '#3b82f6' : '#fff', color: selectedUsage === s ? '#fff' : '#6b7280',
                                            borderRadius: 0, border: 'none', borderRight: i < 2 ? '1px solid #d1d5db' : 'none',
                                            '&:hover': { bgcolor: selectedUsage === s ? '#2563eb' : '#f9fafb' },
                                        }}>{s}</Button>
                                    ))}
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {(['대상', '값', '제외사유'] as const).map(mode => (
                                    <Button key={mode} size="small" onClick={() => setSearchMode(mode)} sx={{
                                        minWidth: 54, fontSize: '12px', fontWeight: 600, textTransform: 'none',
                                        bgcolor: searchMode === mode ? '#3b82f6' : '#f3f4f6', color: searchMode === mode ? '#fff' : '#6b7280',
                                        '&:hover': { opacity: 0.85 },
                                    }}>{mode}</Button>
                                ))}
                                <TextField size="small" placeholder={`${searchMode} 검색...`} value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: '#9ca3af' }} /></InputAdornment> }}
                                    sx={{ width: 220, '& .MuiOutlinedInput-root': { fontSize: '14px', '& fieldset': { borderColor: '#d1d5db' } } }} />
                            </Box>
                        </Box>

                        {(selectedItems.length > 0 || selectedDbms.length > 0 || selectedUsage !== '전체') && (
                            <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                                {selectedItems.map(item => (
                                    <Chip key={item} label={item} size="small" onDelete={() => toggleItem(item)}
                                        sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '12px', '& .MuiChip-deleteIcon': { color: '#1e40af' } }} />
                                ))}
                                {selectedDbms.map(db => (
                                    <Chip key={db} label={db.toUpperCase()} size="small" onDelete={() => toggleDbms(db)}
                                        sx={{ bgcolor: '#eff6ff', color: '#3b82f6', fontSize: '12px', fontWeight: 600, '& .MuiChip-deleteIcon': { color: '#3b82f6' } }} />
                                ))}
                                {selectedUsage !== '전체' && (
                                    <Chip label={selectedUsage} size="small" onDelete={() => setSelectedUsage('전체')}
                                        sx={{ bgcolor: selectedUsage === '사용' ? '#dcfce7' : '#f3f4f6', color: selectedUsage === '사용' ? '#16a34a' : '#9ca3af', fontSize: '12px', fontWeight: 600, '& .MuiChip-deleteIcon': { color: selectedUsage === '사용' ? '#16a34a' : '#9ca3af' } }} />
                                )}
                                <Button size="small" onClick={() => { setSelectedItems([]); setSelectedDbms([]); setSelectedUsage('전체'); }}
                                    sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1 }}>전체 삭제</Button>
                            </Box>
                        )}

                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography sx={{ fontSize: '16px', fontWeight: 600, color: '#1f2937' }}>필터 목록</Typography>
                                    {selectedRows.length > 0 && (
                                        <>
                                            <Typography sx={{ fontSize: '13px', color: '#6b7280' }}>{selectedRows.length}개 선택됨</Typography>
                                            {[{ label: '전체 선택', onClick: toggleAllRows }, { label: '선택 해제', onClick: () => setSelectedRows([]) }, { label: '수정', onClick: () => {} }].map(({ label, onClick }) => (
                                                <Button key={label} onClick={onClick} size="small" variant="outlined"
                                                    sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>{label}</Button>
                                            ))}
                                            <Button size="small" variant="outlined" sx={{ textTransform: 'none', fontSize: '12px', borderColor: '#ef4444', color: '#ef4444' }}>삭제</Button>
                                        </>
                                    )}
                                </Box>
                                <Button size="small" onClick={handleOpen} variant="outlined"
                                    sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, borderColor: '#d1d5db', color: '#374151', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                                    + 추가
                                </Button>
                            </Box>

                            <Box sx={{ display: 'flex', gap: 3, flex: 1, overflow: 'hidden' }}>
                            <Box
                                onMouseDown={handleBarMouseDown}
                                sx={{
                                    width: 8, borderRadius: 4, bgcolor: '#e5e7eb', flexShrink: 0,
                                    cursor: 'ns-resize', position: 'relative', transition: 'background-color 0.15s',
                                    '&:hover': { bgcolor: '#93c5fd' }, userSelect: 'none',
                                }}
                            >
                                {rowDragRange && (
                                    <Box sx={{
                                        position: 'fixed', top: rowDragRange.top,
                                        height: rowDragRange.bottom - rowDragRange.top,
                                        width: 8, bgcolor: '#3b82f6', borderRadius: 4,
                                        pointerEvents: 'none', zIndex: 9999,
                                    }} />
                                )}
                            </Box>
                            <Box sx={{ flex: 1, overflow: 'auto' }}>
                                <TableContainer component={Paper} sx={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                    <Table stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell padding="checkbox" sx={{ width: 50, borderBottom: '1px solid #e5e7eb' }}>
                                                    <Checkbox size="small" checked={selectedRows.length === tableData.length && tableData.length > 0}
                                                        indeterminate={selectedRows.length > 0 && selectedRows.length < tableData.length}
                                                        onChange={toggleAllRows} sx={{ color: '#6b7280', '&.Mui-checked': { color: '#3b82f6' } }} />
                                                </TableCell>
                                                {['제외 대상', '제외 항목', 'DBMS 유형', '제외값', '사용 여부', '제외사유'].map(h => (
                                                    <TableCell key={h} sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>{h}</TableCell>
                                                ))}
                                                <TableCell sx={{ width: 50, borderBottom: '1px solid #e5e7eb' }} />
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {tableData.map(row => (
                                                <React.Fragment key={row.id}>
                                                    <TableRow
                                                        ref={(el) => { if (el) rowRefs.current.set(row.id, el as HTMLTableRowElement); else rowRefs.current.delete(row.id); }}
                                                        sx={{ bgcolor: selectedRows.includes(row.id) ? '#eff6ff' : undefined, '&:hover': { bgcolor: selectedRows.includes(row.id) ? '#dbeafe' : '#f9fafb' }, '& td': { borderBottom: '1px solid #f3f4f6' } }}>
                                                        <TableCell padding="checkbox">
                                                            <Checkbox size="small" checked={selectedRows.includes(row.id)} onChange={() => toggleRowSelection(row.id)} sx={{ color: '#6b7280', '&.Mui-checked': { color: '#3b82f6' } }} />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 500 }}>{row.excludeTarget}</TableCell>
                                                        <TableCell sx={{ fontSize: '14px', color: '#1f2937' }}>
                                                            <Chip label={row.excludeItem} size="small" sx={{ fontSize: '11px', height: 20, bgcolor: '#f3f4f6', color: '#6b7280' }} />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Chip label={row.dbmsType.toUpperCase()} size="small" sx={{ fontSize: '10px', height: 18, bgcolor: '#eff6ff', color: '#3b82f6', fontWeight: 600 }} />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '13px', color: '#6b7280', fontFamily: 'monospace' }}>{row.excludeValue}</TableCell>
                                                        <TableCell>
                                                            <Chip label={row.usageStatus} size="small" sx={{ fontSize: '11px', height: 20, bgcolor: row.usageStatus === '사용' ? '#dcfce7' : '#f3f4f6', color: row.usageStatus === '사용' ? '#16a34a' : '#9ca3af', fontWeight: 600 }} />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '13px', color: '#6b7280' }}>{row.excludeReason}</TableCell>
                                                        <TableCell>
                                                            <IconButton size="small" onClick={() => toggleRowExpansion(row.id)} sx={{ color: '#9ca3af' }}>
                                                                {expandedRows.includes(row.id) ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                    {expandedRows.includes(row.id) && (
                                                        <TableRow>
                                                            <TableCell colSpan={8} sx={{ p: 0, bgcolor: '#fafbfc' }}>
                                                                <Box sx={{ p: 3, borderTop: '1px solid #e5e7eb' }}>
                                                                    <Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', mb: 2 }}>상세 정보</Typography>
                                                                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                                                                        {[['생성일', '2024-01-15'], ['수정일', '2024-02-20'], ['생성자', '관리자'], ['사용 횟수', '1,234회']].map(([label, value]) => (
                                                                            <Box key={label}>
                                                                                <Typography sx={{ fontSize: '12px', color: '#6b7280', mb: 0.5 }}>{label}</Typography>
                                                                                <Typography sx={{ fontSize: '14px', color: '#1f2937' }}>{value}</Typography>
                                                                            </Box>
                                                                        ))}
                                                                    </Box>
                                                                </Box>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                            </Box>{/* 드래그 flex wrapper 끝 */}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* ── 팝업 다이얼로그 ── */}
            <Dialog open={dialogOpen} onClose={handleClose} maxWidth={false}
                PaperProps={{ sx: { width: '96vw', maxWidth: 1600, height: '92vh', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden', m: 2 } }}>

                {/* 다이얼로그 헤더 */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2, borderBottom: '1px solid #e5e7eb', flexShrink: 0 }}>
                    <Box>
                        <Typography sx={{ fontSize: '16px', fontWeight: 700, color: '#1f2937' }}>제외 대상 필터 추가</Typography>
                        <Typography sx={{ fontSize: '12px', color: '#9ca3af', mt: 0.25 }}>왼쪽 목록을 참고하여 새 항목을 등록하세요</Typography>
                    </Box>
                    <IconButton size="small" onClick={handleClose} sx={{ color: '#9ca3af', '&:hover': { bgcolor: '#f3f4f6' } }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>

                {/* 다이얼로그 바디 */}
                <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

                    {/* 왼쪽: 필터 + 기존 목록 */}
                    <Box sx={{ flex: '0 0 62%', display: 'flex', flexDirection: 'column', borderRight: '1px solid #e5e7eb', overflow: 'hidden' }}>

                        {/* 필터 컨트롤 */}
                        <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid #e5e7eb', flexShrink: 0, bgcolor: '#fff' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <Button onClick={e => setItemMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                        minWidth: 110, height: 36, textTransform: 'none', fontSize: '12px', fontWeight: 500,
                                        color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                        justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                    }}>항목 {selectedItems.length > 0 && `(${selectedItems.length})`}</Button>
                                    <Menu anchorEl={itemMenuAnchor} open={Boolean(itemMenuAnchor)} onClose={() => setItemMenuAnchor(null)}
                                        PaperProps={{ sx: { minWidth: 340, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.12)' } }}>
                                        <Box sx={{ px: 2.5, py: 2 }}>
                                            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1 }}>제외 항목 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span></Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {itemOptions.map(item => (
                                                    <Chip key={item} label={item} onClick={() => toggleItem(item)} sx={{
                                                        bgcolor: selectedItems.includes(item) ? '#3b82f6' : '#f3f4f6', color: selectedItems.includes(item) ? '#fff' : '#6b7280',
                                                        fontSize: '11px', fontWeight: 500, cursor: 'pointer', border: 'none',
                                                        '&:hover': { bgcolor: selectedItems.includes(item) ? '#2563eb' : '#e5e7eb' },
                                                    }} />
                                                ))}
                                            </Box>
                                        </Box>
                                    </Menu>
                                    <Button onClick={e => setDbmsMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                        minWidth: 110, height: 36, textTransform: 'none', fontSize: '12px', fontWeight: 500,
                                        color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                        justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                    }}>DBMS {selectedDbms.length > 0 && `(${selectedDbms.length})`}</Button>
                                    <Menu anchorEl={dbmsMenuAnchor} open={Boolean(dbmsMenuAnchor)} onClose={() => setDbmsMenuAnchor(null)}
                                        PaperProps={{ sx: { minWidth: 260, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.12)' } }}>
                                        <Box sx={{ px: 2.5, py: 2 }}>
                                            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1 }}>DBMS 유형 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span></Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {dbmsOptions.map(db => (
                                                    <Chip key={db} label={db.toUpperCase()} onClick={() => toggleDbms(db)} sx={{
                                                        bgcolor: selectedDbms.includes(db) ? '#3b82f6' : '#eff6ff', color: selectedDbms.includes(db) ? '#fff' : '#3b82f6',
                                                        fontSize: '11px', fontWeight: 600, cursor: 'pointer', border: 'none',
                                                        '&:hover': { bgcolor: selectedDbms.includes(db) ? '#2563eb' : '#dbeafe' },
                                                    }} />
                                                ))}
                                            </Box>
                                        </Box>
                                    </Menu>
                                    <Box sx={{ display: 'flex', border: '1px solid #d1d5db', borderRadius: '4px', overflow: 'hidden', height: 36 }}>
                                        {['전체', '사용', '미사용'].map((s, i) => (
                                            <Button key={s} size="small" onClick={() => setSelectedUsage(s)} sx={{
                                                minWidth: 46, fontSize: '12px', fontWeight: 500, textTransform: 'none',
                                                bgcolor: selectedUsage === s ? '#3b82f6' : '#fff', color: selectedUsage === s ? '#fff' : '#6b7280',
                                                borderRadius: 0, border: 'none', borderRight: i < 2 ? '1px solid #d1d5db' : 'none',
                                                '&:hover': { bgcolor: selectedUsage === s ? '#2563eb' : '#f9fafb' },
                                            }}>{s}</Button>
                                        ))}
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {(['대상', '값', '제외사유'] as const).map(mode => (
                                        <Button key={mode} size="small" onClick={() => setSearchMode(mode)} sx={{
                                            minWidth: 46, fontSize: '11px', fontWeight: 600, textTransform: 'none',
                                            bgcolor: searchMode === mode ? '#3b82f6' : '#f3f4f6', color: searchMode === mode ? '#fff' : '#6b7280',
                                            '&:hover': { opacity: 0.85 },
                                        }}>{mode}</Button>
                                    ))}
                                    <TextField size="small" placeholder={`${searchMode} 검색...`} value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: '#9ca3af' }} /></InputAdornment> }}
                                        sx={{ width: 180, '& .MuiOutlinedInput-root': { fontSize: '13px', '& fieldset': { borderColor: '#d1d5db' } } }} />
                                </Box>
                            </Box>

                            {/* 선택 필터 칩 */}
                            {(selectedItems.length > 0 || selectedDbms.length > 0 || selectedUsage !== '전체') && (
                                <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center' }}>
                                    {selectedItems.map(item => (
                                        <Chip key={item} label={item} size="small" onDelete={() => toggleItem(item)}
                                            sx={{ bgcolor: '#dbeafe', color: '#1e40af', fontSize: '11px', '& .MuiChip-deleteIcon': { color: '#1e40af' } }} />
                                    ))}
                                    {selectedDbms.map(db => (
                                        <Chip key={db} label={db.toUpperCase()} size="small" onDelete={() => toggleDbms(db)}
                                            sx={{ bgcolor: '#eff6ff', color: '#3b82f6', fontSize: '11px', fontWeight: 600, '& .MuiChip-deleteIcon': { color: '#3b82f6' } }} />
                                    ))}
                                    {selectedUsage !== '전체' && (
                                        <Chip label={selectedUsage} size="small" onDelete={() => setSelectedUsage('전체')}
                                            sx={{ bgcolor: selectedUsage === '사용' ? '#dcfce7' : '#f3f4f6', color: selectedUsage === '사용' ? '#16a34a' : '#9ca3af', fontSize: '11px', fontWeight: 600, '& .MuiChip-deleteIcon': { color: selectedUsage === '사용' ? '#16a34a' : '#9ca3af' } }} />
                                    )}
                                    <Button size="small" onClick={() => { setSelectedItems([]); setSelectedDbms([]); setSelectedUsage('전체'); }}
                                        sx={{ textTransform: 'none', fontSize: '11px', color: '#ef4444', fontWeight: 600, px: 1, minWidth: 'auto' }}>전체 삭제</Button>
                                </Box>
                            )}
                        </Box>

                        {/* 목록 헤더 */}
                        <Box sx={{ px: 2.5, py: 1.25, bgcolor: '#f9fafb', borderBottom: '1px solid #e5e7eb', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#6b7280' }}>필터 목록</Typography>
                            <Chip label={`${tableData.length}건`} size="small" sx={{ fontSize: '11px', height: 18, bgcolor: '#e5e7eb', color: '#6b7280' }} />
                        </Box>

                        {/* 목록 테이블 */}
                        <Box sx={{ flex: 1, overflow: 'auto' }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell padding="checkbox" sx={{ bgcolor: '#f9fafb', borderBottom: '1px solid #e5e7eb', width: 44 }}>
                                            <Checkbox size="small" checked={selectedRows.length === tableData.length && tableData.length > 0}
                                                indeterminate={selectedRows.length > 0 && selectedRows.length < tableData.length}
                                                onChange={toggleAllRows} sx={{ color: '#6b7280', '&.Mui-checked': { color: '#3b82f6' } }} />
                                        </TableCell>
                                        {['제외 대상', '제외 항목', 'DBMS 유형', '제외값', '사용 여부', '제외사유'].map(h => (
                                            <TableCell key={h} sx={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', bgcolor: '#f9fafb', borderBottom: '1px solid #e5e7eb', py: 1.25 }}>{h}</TableCell>
                                        ))}
                                        <TableCell sx={{ bgcolor: '#f9fafb', borderBottom: '1px solid #e5e7eb', width: 40 }} />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tableData.map(row => (
                                        <React.Fragment key={row.id}>
                                            <TableRow sx={{ '&:hover': { bgcolor: '#f9fafb' }, '& td': { borderBottom: '1px solid #f3f4f6' } }}>
                                                <TableCell padding="checkbox">
                                                    <Checkbox size="small" checked={selectedRows.includes(row.id)} onChange={() => toggleRowSelection(row.id)}
                                                        sx={{ color: '#6b7280', '&.Mui-checked': { color: '#3b82f6' } }} />
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '13px', color: '#1f2937', fontWeight: 500, py: 1.25 }}>{row.excludeTarget}</TableCell>
                                                <TableCell sx={{ py: 1.25 }}>
                                                    <Chip label={row.excludeItem} size="small" sx={{ fontSize: '11px', height: 20, bgcolor: '#f3f4f6', color: '#6b7280' }} />
                                                </TableCell>
                                                <TableCell sx={{ py: 1.25 }}>
                                                    <Chip label={row.dbmsType.toUpperCase()} size="small" sx={{ fontSize: '10px', height: 18, bgcolor: '#eff6ff', color: '#3b82f6', fontWeight: 600 }} />
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '12px', color: '#6b7280', fontFamily: 'monospace', py: 1.25 }}>{row.excludeValue}</TableCell>
                                                <TableCell sx={{ py: 1.25 }}>
                                                    <Chip label={row.usageStatus} size="small" sx={{ fontSize: '11px', height: 20, bgcolor: row.usageStatus === '사용' ? '#dcfce7' : '#f3f4f6', color: row.usageStatus === '사용' ? '#16a34a' : '#9ca3af', fontWeight: 600 }} />
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '12px', color: '#9ca3af', py: 1.25 }}>{row.excludeReason}</TableCell>
                                                <TableCell sx={{ py: 1.25 }}>
                                                    <IconButton size="small" onClick={() => toggleRowExpansion(row.id)} sx={{ color: '#9ca3af' }}>
                                                        {expandedRows.includes(row.id) ? <ExpandLessIcon sx={{ fontSize: 15 }} /> : <ExpandMoreIcon sx={{ fontSize: 15 }} />}
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                            {expandedRows.includes(row.id) && (
                                                <TableRow>
                                                    <TableCell colSpan={8} sx={{ p: 0, bgcolor: '#fafbfc' }}>
                                                        <Box sx={{ px: 3, py: 2, borderTop: '1px solid #e5e7eb' }}>
                                                            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                                                                {[['생성일', '2024-01-15'], ['수정일', '2024-02-20'], ['생성자', '관리자'], ['사용 횟수', '1,234회']].map(([label, value]) => (
                                                                    <Box key={label}>
                                                                        <Typography sx={{ fontSize: '11px', color: '#9ca3af', mb: 0.25 }}>{label}</Typography>
                                                                        <Typography sx={{ fontSize: '13px', color: '#1f2937', fontWeight: 500 }}>{value}</Typography>
                                                                    </Box>
                                                                ))}
                                                            </Box>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>
                    </Box>

                    {/* 오른쪽: 추가 폼 */}
                    <Box sx={{ flex: '0 0 38%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#fafbfc' }}>
                        <Box sx={{ px: 3, py: 2, bgcolor: '#fff', borderBottom: '1px solid #f3f4f6', flexShrink: 0 }}>
                            <Typography sx={{ fontSize: '15px', fontWeight: 700, color: '#1f2937' }}>새 항목 입력</Typography>
                            <Typography sx={{ fontSize: '12px', color: '#9ca3af', mt: 0.25 }}>아래 필드를 모두 입력해주세요</Typography>
                        </Box>
                        <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5 }}>
                            <AllFields />
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 3, py: 1.5, borderTop: '1px solid #e5e7eb', bgcolor: '#fff', flexShrink: 0 }}>
                            <Button onClick={handleClose} size="small" variant="outlined"
                                sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 500, borderColor: '#d1d5db', color: '#6b7280', '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' } }}>
                                취소
                            </Button>
                            <Button onClick={handleFormSubmit} size="small" variant="contained"
                                sx={{ textTransform: 'none', fontSize: '13px', fontWeight: 600, bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' } }}>
                                저장
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Dialog>
        </Box>
    );
};

export default ExcludeFilter4;
