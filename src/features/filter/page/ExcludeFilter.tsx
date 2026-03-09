import React, { useState, useRef } from "react";
import {
    AppBar,
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    TextField,
    InputAdornment,
    FormControl,
    Select,
    MenuItem,
    Menu,
    Button,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Checkbox,
    IconButton,
    InputLabel
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import TuneIcon from "@mui/icons-material/Tune";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import CloseIcon from "@mui/icons-material/Close";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import { useNavigate, useLocation } from 'react-router-dom';
import './FilterPage.css'

const DRAWER_WIDTH = 240;






const ExcludeFilter = () =>{
    // Wizard 페이지에서 전달받은 데이터
    const location = useLocation();
    const wizardData = location.state || {
        executionType: 'immediate',
        taskName: '',
        timestamp: new Date().toISOString()
    };

    console.log('Wizard에서 받은 데이터:', wizardData);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [searchMode, setSearchMode] = useState<'대상' | '값' | '제외사유'>('대상');
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [selectedDbms, setSelectedDbms] = useState<string[]>([]);
    const [selectedUsage, setSelectedUsage] = useState('전체');
    const [itemMenuAnchor, setItemMenuAnchor] = useState<null | HTMLElement>(null);
    const [dbmsMenuAnchor, setDbmsMenuAnchor] = useState<null | HTMLElement>(null);
    const [selectedRows, setSelectedRows] = useState<number[]>([]);
    const rowRefs    = useRef<Map<number, HTMLTableRowElement>>(new Map());
    const rowDragRef = useRef<{ active: boolean; startY: number; mode: 'select' | 'deselect' }>({ active: false, startY: 0, mode: 'select' });
    const [rowDragRange, setRowDragRange] = useState<{ top: number; bottom: number } | null>(null);
    const [expandedRows, setExpandedRows] = useState<number[]>([]);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [sheetExpanded, setSheetExpanded] = useState(false);
    
    // 추가 폼 상태
    const [excludeTarget, setExcludeTarget] = useState('');
    const [excludeItem, setExcludeItem] = useState('');
    const [excludeValue, setExcludeValue] = useState('');
    const [minValue, setMinValue] = useState('');
    const [maxValue, setMaxValue] = useState('');
    const [excludeReason, setExcludeReason] = useState('');
    const [dbmsType, setDbmsType] = useState('');
    const [usageStatus, setUsageStatus] = useState('');

    const menuItems = [
        { text: '검출패턴',    icon: <DashboardIcon fontSize="small" />, path: '/filter/' },
        { text: '제외필터 v1', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude' },
        { text: '제외필터 v2', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude2' },
        { text: '제외필터 v3', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude3' },
        { text: '제외필터 v4', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude4' },
        { text: '제외필터 v5', icon: <TuneIcon fontSize="small" />,      path: '/filter/exclude5' },
    ];

    const navigate = useNavigate();

    const itemOptions = ['개인식별정보', '여권정보', '면허정보', '외국인정보', '사업자정보', '금융정보', '통신정보', '위치정보', '기술정보', '생체정보', '의료정보', '인증정보', '교육정보', '행동정보', '교통정보'];
    const dbmsOptions  = ['oracle', 'mysql', 'mssql', 'postgresql', 'tibero'];

    const tableData = [
        { id: 1,  excludeTarget: '주민등록번호',  excludeItem: '개인식별정보', dbmsType: 'oracle',     excludeValue: '123456-1234567',        usageStatus: '사용',   excludeReason: '개인정보보호법 민감정보' },
        { id: 2,  excludeTarget: '여권번호',       excludeItem: '여권정보',     dbmsType: 'mysql',      excludeValue: 'M12345678',             usageStatus: '미사용', excludeReason: '여권법 보호대상' },
        { id: 3,  excludeTarget: '운전면허번호',   excludeItem: '면허정보',     dbmsType: 'mssql',      excludeValue: '12-34-567890',          usageStatus: '사용',   excludeReason: '도로교통법 개인정보' },
        { id: 4,  excludeTarget: '외국인등록번호', excludeItem: '외국인정보',   dbmsType: 'postgresql', excludeValue: '987654-1234567',        usageStatus: '미사용', excludeReason: '출입국관리법 보호대상' },
        { id: 5,  excludeTarget: '사업자등록번호', excludeItem: '사업자정보',   dbmsType: 'tibero',     excludeValue: '123-45-67890',          usageStatus: '사용',   excludeReason: '사업자정보 보호' },
        { id: 6,  excludeTarget: '신용카드번호',   excludeItem: '금융정보',     dbmsType: 'oracle',     excludeValue: '1234-5678-9012-3456',   usageStatus: '사용',   excludeReason: '전자금융거래법 보호대상' },
        { id: 7,  excludeTarget: '계좌번호',       excludeItem: '금융정보',     dbmsType: 'mysql',      excludeValue: '123-456789-01-234',     usageStatus: '미사용', excludeReason: '금융실명법 보호대상' },
        { id: 8,  excludeTarget: '휴대폰번호',     excludeItem: '통신정보',     dbmsType: 'mssql',      excludeValue: '010-1234-5678',         usageStatus: '사용',   excludeReason: '통신비밀보호법 보호대상' },
        { id: 9,  excludeTarget: '전화번호',       excludeItem: '통신정보',     dbmsType: 'postgresql', excludeValue: '02-1234-5678',          usageStatus: '사용',   excludeReason: '통신비밀보호법 보호대상' },
        { id: 10, excludeTarget: '이메일주소',     excludeItem: '개인식별정보', dbmsType: 'tibero',     excludeValue: 'user@example.com',      usageStatus: '미사용', excludeReason: '개인정보보호법 이메일주소' },
        { id: 11, excludeTarget: '주소',           excludeItem: '위치정보',     dbmsType: 'oracle',     excludeValue: '서울시 강남구 테헤란로 123', usageStatus: '사용', excludeReason: '위치정보보호법 보호대상' },
        { id: 12, excludeTarget: '생년월일',       excludeItem: '개인식별정보', dbmsType: 'mysql',      excludeValue: '19900101',              usageStatus: '사용',   excludeReason: '개인정보보호법 생년월일' },
        { id: 13, excludeTarget: '건강보험번호',   excludeItem: '의료정보',     dbmsType: 'mssql',      excludeValue: '1234567890',            usageStatus: '미사용', excludeReason: '의료법 보호대상' },
        { id: 14, excludeTarget: '차량번호',       excludeItem: '교통정보',     dbmsType: 'postgresql', excludeValue: '12가3456',              usageStatus: '사용',   excludeReason: '개인정보보호법 차량번호' },
        { id: 15, excludeTarget: '여권번호_구',    excludeItem: '여권정보',     dbmsType: 'tibero',     excludeValue: 'M1234567',              usageStatus: '사용',   excludeReason: '구 여권번호 보호' },
        { id: 16, excludeTarget: '법인등록번호',   excludeItem: '사업자정보',   dbmsType: 'oracle',     excludeValue: '123456-1234567',        usageStatus: '미사용', excludeReason: '상법 보호대상' },
        { id: 17, excludeTarget: '통장번호',       excludeItem: '금융정보',     dbmsType: 'mysql',      excludeValue: '123-456789-012',        usageStatus: '사용',   excludeReason: '금융실명법 통장번호' },
        { id: 18, excludeTarget: 'IP주소',         excludeItem: '기술정보',     dbmsType: 'mssql',      excludeValue: '192.168.0.1',           usageStatus: '사용',   excludeReason: '개인정보보호법 IP주소' },
        { id: 19, excludeTarget: 'MAC주소',        excludeItem: '기술정보',     dbmsType: 'postgresql', excludeValue: '00:1A:2B:3C:4D:5E',    usageStatus: '미사용', excludeReason: '네트워크 정보 보호' },
        { id: 20, excludeTarget: '디바이스ID',     excludeItem: '기술정보',     dbmsType: 'tibero',     excludeValue: 'ABC123DEF456',          usageStatus: '사용',   excludeReason: '기기 식별정보 보호' },
        { id: 21, excludeTarget: '사용자ID',       excludeItem: '개인식별정보', dbmsType: 'oracle',     excludeValue: 'user12345',             usageStatus: '미사용', excludeReason: '개인정보보호법 사용자ID' },
        { id: 22, excludeTarget: '실명확인번호',   excludeItem: '인증정보',     dbmsType: 'mysql',      excludeValue: '12345678',              usageStatus: '사용',   excludeReason: '정보통신망법 실명확인' },
        { id: 23, excludeTarget: '지문정보',       excludeItem: '생체정보',     dbmsType: 'mssql',      excludeValue: 'FINGERPRINT_DATA',      usageStatus: '사용',   excludeReason: '생체정보보호법 지문' },
        { id: 24, excludeTarget: '홍채정보',       excludeItem: '생체정보',     dbmsType: 'postgresql', excludeValue: 'IRIS_PATTERN_DATA',     usageStatus: '미사용', excludeReason: '생체정보보호법 홍채' },
        { id: 25, excludeTarget: '얼굴정보',       excludeItem: '생체정보',     dbmsType: 'tibero',     excludeValue: 'FACE_RECOGNITION_DATA', usageStatus: '사용',   excludeReason: '생체정보보호법 얼굴' },
        { id: 26, excludeTarget: '음성정보',       excludeItem: '생체정보',     dbmsType: 'oracle',     excludeValue: 'VOICE_PRINT_DATA',      usageStatus: '사용',   excludeReason: '생체정보보호법 음성' },
        { id: 27, excludeTarget: '서명정보',       excludeItem: '생체정보',     dbmsType: 'mysql',      excludeValue: 'SIGNATURE_DATA',        usageStatus: '미사용', excludeReason: '생체정보보호법 서명' },
        { id: 28, excludeTarget: '보험증권번호',   excludeItem: '금융정보',     dbmsType: 'mssql',      excludeValue: 'INS123456789',          usageStatus: '사용',   excludeReason: '보험업법 보호대상' },
        { id: 29, excludeTarget: '예금주명',       excludeItem: '금융정보',     dbmsType: 'postgresql', excludeValue: '홍길동',                usageStatus: '사용',   excludeReason: '금융실명법 예금주' },
        { id: 30, excludeTarget: '카드비밀번호',   excludeItem: '금융정보',     dbmsType: 'tibero',     excludeValue: '****',                  usageStatus: '미사용', excludeReason: '전자금융거래법 비밀번호' },
        { id: 31, excludeTarget: 'CVC번호',        excludeItem: '금융정보',     dbmsType: 'oracle',     excludeValue: '***',                   usageStatus: '사용',   excludeReason: '전자금융거래법 CVC' },
        { id: 32, excludeTarget: '유효기간',       excludeItem: '금융정보',     dbmsType: 'mysql',      excludeValue: 'MM/YY',                 usageStatus: '사용',   excludeReason: '전자금융거래법 유효기간' },
        { id: 33, excludeTarget: '결제비밀번호',   excludeItem: '금융정보',     dbmsType: 'mssql',      excludeValue: '******',                usageStatus: '미사용', excludeReason: '전자금융거래법 결제비밀번호' },
        { id: 34, excludeTarget: '공인인증서',     excludeItem: '인증정보',     dbmsType: 'postgresql', excludeValue: 'CERT_DATA',             usageStatus: '사용',   excludeReason: '전자서명법 인증서' },
        { id: 35, excludeTarget: '해외IP주소',     excludeItem: '기술정보',     dbmsType: 'tibero',     excludeValue: '203.0.113.1',           usageStatus: '사용',   excludeReason: '개인정보보호법 해외IP' },
        { id: 36, excludeTarget: '쿠키값',         excludeItem: '기술정보',     dbmsType: 'oracle',     excludeValue: 'COOKIE_ID_12345',       usageStatus: '미사용', excludeReason: '정보통신망법 쿠키' },
        { id: 37, excludeTarget: '세션ID',         excludeItem: '기술정보',     dbmsType: 'mysql',      excludeValue: 'SESSION_ABC123',        usageStatus: '사용',   excludeReason: '정보통신망법 세션' },
        { id: 38, excludeTarget: '로그인기록',     excludeItem: '행동정보',     dbmsType: 'mssql',      excludeValue: 'LOGIN_20240101_1200',   usageStatus: '미사용', excludeReason: '정보통신망법 로그인' },
        { id: 39, excludeTarget: '위치좌표',       excludeItem: '위치정보',     dbmsType: 'postgresql', excludeValue: '37.5665,126.9780',      usageStatus: '사용',   excludeReason: '위치정보보호법 좌표' },
        { id: 40, excludeTarget: 'GPS정보',        excludeItem: '위치정보',     dbmsType: 'tibero',     excludeValue: 'GPS_37.5665_126.9780',  usageStatus: '사용',   excludeReason: '위치정보보호법 GPS' },
        { id: 41, excludeTarget: '근무지주소',     excludeItem: '위치정보',     dbmsType: 'oracle',     excludeValue: '서울시 종로구',         usageStatus: '미사용', excludeReason: '위치정보보호법 근무지' },
        { id: 42, excludeTarget: '학교정보',       excludeItem: '교육정보',     dbmsType: 'mysql',      excludeValue: '서울대학교',            usageStatus: '사용',   excludeReason: '개인정보보호법 학교' },
        { id: 43, excludeTarget: '학번',           excludeItem: '교육정보',     dbmsType: 'mssql',      excludeValue: '202012345',             usageStatus: '사용',   excludeReason: '개인정보보호법 학번' },
        { id: 44, excludeTarget: '성적정보',       excludeItem: '교육정보',     dbmsType: 'postgresql', excludeValue: 'GRADE_4.0',             usageStatus: '미사용', excludeReason: '개인정보보호법 성적' },
        { id: 45, excludeTarget: '출결정보',       excludeItem: '교육정보',     dbmsType: 'tibero',     excludeValue: 'ATTENDANCE_DATA',       usageStatus: '사용',   excludeReason: '개인정보보호법 출결' },
        { id: 46, excludeTarget: '질병명',         excludeItem: '의료정보',     dbmsType: 'oracle',     excludeValue: 'DISEASE_CODE',          usageStatus: '사용',   excludeReason: '의료법 질병명' },
        { id: 47, excludeTarget: '처방정보',       excludeItem: '의료정보',     dbmsType: 'mysql',      excludeValue: 'PRESCRIPTION_DATA',     usageStatus: '미사용', excludeReason: '의료법 처방' },
        { id: 48, excludeTarget: '진료기록',       excludeItem: '의료정보',     dbmsType: 'mssql',      excludeValue: 'MEDICAL_RECORD',        usageStatus: '사용',   excludeReason: '의료법 진료기록' },
        { id: 49, excludeTarget: '수술기록',       excludeItem: '의료정보',     dbmsType: 'postgresql', excludeValue: 'SURGERY_RECORD',        usageStatus: '사용',   excludeReason: '의료법 수술기록' },
        { id: 50, excludeTarget: '약물정보',       excludeItem: '의료정보',     dbmsType: 'tibero',     excludeValue: 'MEDICINE_DATA',         usageStatus: '미사용', excludeReason: '의료법 약물정보' },
    ];

    const toggleItem = (v: string) => setSelectedItems(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
    const toggleDbms = (v: string) => setSelectedDbms(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);

    const handleFormSubmit = () => {
        // 새로운 항목 추가 로직
        const newItem = {
            id: tableData.length + 1,
            excludeTarget,
            excludeItem,
            excludeValue,
            minValue,
            maxValue,
            excludeReason,
            dbmsType,
            usageStatus,
        };
        
        // 실제로는 API 호출로 데이터 저장
        console.log('새 항목 추가:', newItem);
        
        // 폼 초기화
        setExcludeTarget('');
        setExcludeItem('');
        setExcludeValue('');
        setMinValue('');
        setMaxValue('');
        setExcludeReason('');
        setDbmsType('');
        setUsageStatus('');
        
        // 추가 모달 닫기
        setAddModalOpen(false);
    };

    const toggleRowSelection = (id: number) => {
        setSelectedRows(prev =>
            prev.includes(id) ? prev.filter(row => row !== id) : [...prev, id]
        );
    };

    const toggleAllRows = () => {
        if (selectedRows.length === tableData.length) {
            setSelectedRows([]);
        } else {
            setSelectedRows(tableData.map(row => row.id));
        }
    };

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

    const toggleRowExpansion = (id: number) => {
        setExpandedRows(prev =>
            prev.includes(id) ? prev.filter(row => row !== id) : [...prev, id]
        );
    };


    return(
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
                            {menuItems.map((item) => {
                                const isActive = location.pathname === item.path ||
                                    (item.path !== '/filter/' && location.pathname.startsWith(item.path));
                                return (
                                    <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                                        <ListItemButton
                                            onClick={() => navigate(item.path)}
                                            sx={{
                                                borderRadius: '8px',
                                                bgcolor: isActive ? '#f3f4f6' : 'transparent',
                                                '&:hover': { bgcolor: '#f3f4f6' },
                                            }}
                                        >
                                            <ListItemIcon sx={{ minWidth: 32, color: isActive ? '#1f2937' : '#6b7280' }}>
                                                {item.icon}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={item.text}
                                                primaryTypographyProps={{
                                                    fontSize: '13px',
                                                    fontWeight: isActive ? 600 : 500,
                                                    color: isActive ? '#1f2937' : '#6b7280',
                                                }}
                                            />
                                        </ListItemButton>
                                    </ListItem>
                                );
                            })}
                        </List>
                    </Box>
                </Drawer>

                <Box component="main" sx={{ flexGrow: 1, px: 5, py: 4, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ width: '100%', maxWidth: '1200px', mx: 'auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        {/* Filter Section */}
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                {/* 왼쪽: 항목 / DBMS / 여부 */}
                                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                                    {/* 항목 */}
                                    <Button onClick={e => setItemMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                        minWidth: 130, height: 40, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                        color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                        justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                    }}>항목 {selectedItems.length > 0 && `(${selectedItems.length})`}</Button>
                                    <Menu anchorEl={itemMenuAnchor} open={Boolean(itemMenuAnchor)} onClose={() => setItemMenuAnchor(null)}
                                        PaperProps={{ sx: { minWidth: 360, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' } }}>
                                        <Box sx={{ px: 2.5, py: 2 }}>
                                            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1.5 }}>
                                                제외 항목 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span>
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {itemOptions.map(item => (
                                                    <Chip key={item} label={item} onClick={() => toggleItem(item)} sx={{
                                                        bgcolor: selectedItems.includes(item) ? '#3b82f6' : '#f3f4f6',
                                                        color: selectedItems.includes(item) ? '#fff' : '#6b7280',
                                                        fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: 'none',
                                                        '&:hover': { bgcolor: selectedItems.includes(item) ? '#2563eb' : '#e5e7eb' },
                                                    }} />
                                                ))}
                                            </Box>
                                        </Box>
                                    </Menu>

                                    {/* DBMS */}
                                    <Button onClick={e => setDbmsMenuAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={{
                                        minWidth: 130, height: 40, textTransform: 'none', fontSize: '13px', fontWeight: 500,
                                        color: '#6b7280', bgcolor: '#fff', border: '1px solid #d1d5db', borderRadius: '4px',
                                        justifyContent: 'space-between', px: 1.5, '&:hover': { bgcolor: '#fff', borderColor: '#9ca3af' },
                                    }}>DBMS {selectedDbms.length > 0 && `(${selectedDbms.length})`}</Button>
                                    <Menu anchorEl={dbmsMenuAnchor} open={Boolean(dbmsMenuAnchor)} onClose={() => setDbmsMenuAnchor(null)}
                                        PaperProps={{ sx: { minWidth: 280, mt: 0.5, borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' } }}>
                                        <Box sx={{ px: 2.5, py: 2 }}>
                                            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1f2937', mb: 1.5 }}>
                                                DBMS 유형 <span style={{ color: '#9ca3af', fontWeight: 400 }}>중복선택 가능</span>
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {dbmsOptions.map(db => (
                                                    <Chip key={db} label={db.toUpperCase()} onClick={() => toggleDbms(db)} sx={{
                                                        bgcolor: selectedDbms.includes(db) ? '#3b82f6' : '#eff6ff',
                                                        color: selectedDbms.includes(db) ? '#fff' : '#3b82f6',
                                                        fontSize: '12px', fontWeight: 600, cursor: 'pointer', border: 'none',
                                                        '&:hover': { bgcolor: selectedDbms.includes(db) ? '#2563eb' : '#dbeafe' },
                                                    }} />
                                                ))}
                                            </Box>
                                        </Box>
                                    </Menu>

                                    {/* 여부 */}
                                    <Box sx={{ display: 'flex', border: '1px solid #d1d5db', borderRadius: '4px', overflow: 'hidden', height: 40 }}>
                                        {['전체', '사용', '미사용'].map((s, i) => (
                                            <Button key={s} size="small" onClick={() => setSelectedUsage(s)} sx={{
                                                minWidth: 54, fontSize: '13px', fontWeight: 500, textTransform: 'none',
                                                bgcolor: selectedUsage === s ? '#3b82f6' : '#fff',
                                                color: selectedUsage === s ? '#fff' : '#6b7280',
                                                borderRadius: 0, border: 'none',
                                                borderRight: i < 2 ? '1px solid #d1d5db' : 'none',
                                                '&:hover': { bgcolor: selectedUsage === s ? '#2563eb' : '#f9fafb' },
                                            }}>{s}</Button>
                                        ))}
                                    </Box>
                                </Box>

                                {/* 오른쪽: 검색 */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {(['대상', '값', '제외사유'] as const).map(mode => (
                                        <Button key={mode} size="small" onClick={() => setSearchMode(mode)} sx={{
                                            minWidth: 54, fontSize: '12px', fontWeight: 600, textTransform: 'none',
                                            bgcolor: searchMode === mode ? '#3b82f6' : '#f3f4f6',
                                            color: searchMode === mode ? '#fff' : '#6b7280',
                                            '&:hover': { opacity: 0.85 },
                                        }}>{mode}</Button>
                                    ))}
                                    <TextField size="small" placeholder={`${searchMode} 검색...`} value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: '#9ca3af' }} /></InputAdornment> }}
                                        sx={{ width: 220, '& .MuiOutlinedInput-root': { fontSize: '14px', '& fieldset': { borderColor: '#d1d5db' }, '&:hover fieldset': { borderColor: '#9ca3af' } } }} />
                                </Box>
                            </Box>
                        </Box>

                        {/* 선택된 필터 칩 */}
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
                                    sx={{ textTransform: 'none', fontSize: '12px', color: '#ef4444', fontWeight: 600, px: 1, '&:hover': { bgcolor: '#fee2e2' } }}>
                                    전체 삭제
                                </Button>
                            </Box>
                        )}

                        {/* 메인 컨텐츠 영역 - 분할 */}
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            {/* 선택된 행 버튼 */}
                            {selectedRows.length > 0 && (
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
                                        {selectedRows.length}개 선택됨
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            onClick={toggleAllRows}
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
                                            onClick={toggleAllRows}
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
                                        onClick={() => setAddModalOpen(true)}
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
                            {selectedRows.length === 0 && (
                                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        onClick={() => setAddModalOpen(true)}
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

                            {/* 분할된 컨텐츠 */}
                            <Box sx={{ display: 'flex', gap: 3, flex: 1 }}>
                            {/* 드래그 선택 막대 */}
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
                            <Box sx={{ 
                                flex: 1,
                                position: 'relative',
                                height: 'calc(100vh - 250px)',
                                minHeight: 300,
                                overflow: 'hidden',
                            }}>
                                {/* 테이블 스크롤 영역 */}
                                <Box sx={{ 
                                    position: 'absolute',
                                    top: 0, left: 0, right: 0, bottom: 0,
                                    overflow: 'auto',
                                    pb: addModalOpen ? (sheetExpanded ? 'calc(100% - 60px)' : '340px') : 0,
                                    transition: 'padding-bottom 0.3s cubic-bezier(0.4,0,0.2,1)',
                                }}>
                                    <TableContainer component={Paper} sx={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                        <Table stickyHeader>
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                                    <TableCell padding="checkbox" sx={{ width: 50, borderBottom: '1px solid #e5e7eb' }}>
                                                        <Checkbox
                                                            size="small"
                                                            checked={selectedRows.length === tableData.length && tableData.length > 0}
                                                            indeterminate={selectedRows.length > 0 && selectedRows.length < tableData.length}
                                                            onChange={toggleAllRows}
                                                            sx={{
                                                                color: '#6b7280',
                                                                '&.Mui-checked': { color: '#3b82f6' },
                                                                '&.MuiCheckbox-indeterminate': { color: '#3b82f6' },
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>제외 대상</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>제외 항목</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>DBMS 유형</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>제외값</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>사용 여부</TableCell>
                                                    <TableCell sx={{ fontWeight: 600, fontSize: '14px', color: '#1f2937', borderBottom: '1px solid #e5e7eb' }}>제외사유</TableCell>
                                                    <TableCell sx={{ width: 50, borderBottom: '1px solid #e5e7eb' }}></TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {tableData.map((row) => (
                                                    <React.Fragment key={row.id}>
                                                        <TableRow
                                                            ref={(el) => { if (el) rowRefs.current.set(row.id, el as HTMLTableRowElement); else rowRefs.current.delete(row.id); }}
                                                            sx={{
                                                                bgcolor: selectedRows.includes(row.id) ? '#eff6ff' : undefined,
                                                                '&:hover': { bgcolor: selectedRows.includes(row.id) ? '#dbeafe' : '#f9fafb' },
                                                                '& td': { borderBottom: '1px solid #f3f4f6' }
                                                            }}
                                                        >
                                                            <TableCell padding="checkbox">
                                                                <Checkbox
                                                                    size="small"
                                                                    checked={selectedRows.includes(row.id)}
                                                                    onChange={() => toggleRowSelection(row.id)}
                                                                    sx={{
                                                                        color: '#6b7280',
                                                                        '&.Mui-checked': { color: '#3b82f6' },
                                                                    }}
                                                                />
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: '14px', color: '#1f2937', fontWeight: 500 }}>{row.excludeTarget}</TableCell>
                                                            <TableCell sx={{ fontSize: '13px', color: '#6b7280' }}>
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
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                    <Typography
                                                                        onClick={() => toggleRowExpansion(row.id)}
                                                                        sx={{
                                                                            fontSize: '12px',
                                                                            color: '#9ca3af',
                                                                            cursor: 'pointer',
                                                                            display: 'flex',
                                                                            alignItems: 'center'
                                                                        }}
                                                                    >
                                                                        {expandedRows.includes(row.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                                                    </Typography>
                                                                </Box>
                                                            </TableCell>
                                                        </TableRow>
                                                        {expandedRows.includes(row.id) && (
                                                            <TableRow>
                                                                <TableCell colSpan={8} sx={{ p: 0, bgcolor: '#fafbfc' }}>
                                                                    <Box sx={{ p: 3, borderTop: '1px solid #e5e7eb' }}>
                                                                        <Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', mb: 2 }}>
                                                                            상세 정보
                                                                        </Typography>
                                                                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                                                            <Box>
                                                                                <Typography sx={{ fontSize: '12px', color: '#6b7280', mb: 0.5 }}>생성일</Typography>
                                                                                <Typography sx={{ fontSize: '14px', color: '#1f2937' }}>2024-01-15</Typography>
                                                                            </Box>
                                                                            <Box>
                                                                                <Typography sx={{ fontSize: '12px', color: '#6b7280', mb: 0.5 }}>수정일</Typography>
                                                                                <Typography sx={{ fontSize: '14px', color: '#1f2937' }}>2024-02-20</Typography>
                                                                            </Box>
                                                                            <Box>
                                                                                <Typography sx={{ fontSize: '12px', color: '#6b7280', mb: 0.5 }}>생성자</Typography>
                                                                                <Typography sx={{ fontSize: '14px', color: '#1f2937' }}>관리자</Typography>
                                                                            </Box>
                                                                            <Box>
                                                                                <Typography sx={{ fontSize: '12px', color: '#6b7280', mb: 0.5 }}>사용 횟수</Typography>
                                                                                <Typography sx={{ fontSize: '14px', color: '#1f2937' }}>1,234회</Typography>
                                                                            </Box>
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

                                {/* 바텀 시트 추가창 */}
                                {addModalOpen && (
                                    <Box sx={{
                                        position: 'fixed',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: sheetExpanded ? 'calc(100vh - 60px)' : 340,
                                        bgcolor: '#ffffff',
                                        borderRadius: '16px 16px 0 0',
                                        boxShadow: '0 -8px 32px rgba(0,0,0,0.14)',
                                        border: '1px solid #e5e7eb',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        zIndex: 1300,
                                        transition: 'height 0.3s cubic-bezier(0.4,0,0.2,1)',
                                    }}>
                                        {/* 드래그 핸들 */}
                                        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5, pb: 0.5 }}>
                                            <Box sx={{ width: 36, height: 4, bgcolor: '#d1d5db', borderRadius: '2px' }} />
                                        </Box>

                                        {/* 헤더 */}
                                        <Box sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            px: 3,
                                            py: 1,
                                            borderBottom: '1px solid #f3f4f6',
                                        }}>
                                            <Typography sx={{ fontWeight: 700, fontSize: '15px', color: '#1f2937' }}>
                                                제외 대상 필터 추가
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => setSheetExpanded(prev => !prev)}
                                                    sx={{ color: '#9ca3af', '&:hover': { bgcolor: '#f3f4f6', color: '#374151' } }}
                                                    title={sheetExpanded ? '다시 복원' : '크게 보기'}
                                                >
                                                    {sheetExpanded
                                                        ? <CloseFullscreenIcon fontSize="small" />
                                                        : <OpenInFullIcon fontSize="small" />
                                                    }
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => { setAddModalOpen(false); setSheetExpanded(false); }}
                                                    sx={{ color: '#9ca3af', '&:hover': { bgcolor: '#f3f4f6' } }}
                                                >
                                                    <CloseIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </Box>

                                        {/* 폼 컨텐츠 */}
                                        <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2 }}>
                                            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 2 }}>
                                                {/* Row 1: 제외 대상(2) | 제외 항목(2) | DBMS 유형(1) | 사용 여부(1) */}
                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="제외 대상"
                                                        placeholder="예: 테이블 / 컬럼"
                                                        value={excludeTarget}
                                                        onChange={(e) => setExcludeTarget(e.target.value)}
                                                        sx={{ fontSize: '13px' }}
                                                    />
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel size="small">제외 항목</InputLabel>
                                                        <Select
                                                            size="small"
                                                            label="제외 항목"
                                                            value={excludeItem}
                                                            onChange={(e) => setExcludeItem(e.target.value)}
                                                            sx={{ fontSize: '13px' }}
                                                        >
                                                            <MenuItem value="시작 문자열">시작 문자열</MenuItem>
                                                            <MenuItem value="숫자포함">숫자포함</MenuItem>
                                                            <MenuItem value="길이">길이</MenuItem>
                                                            <MenuItem value="포함 문자열">포함 문자열</MenuItem>
                                                            <MenuItem value="끝 문자열">끝 문자열</MenuItem>
                                                            <MenuItem value="정규식">정규식</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 1' }}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel size="small">DBMS 유형</InputLabel>
                                                        <Select
                                                            size="small"
                                                            label="DBMS 유형"
                                                            value={dbmsType}
                                                            onChange={(e) => setDbmsType(e.target.value)}
                                                            sx={{ fontSize: '13px' }}
                                                        >
                                                            <MenuItem value="oracle">오라클</MenuItem>
                                                            <MenuItem value="mysql">MySQL</MenuItem>
                                                            <MenuItem value="mssql">MSSQL</MenuItem>
                                                            <MenuItem value="postgresql">PostgreSQL</MenuItem>
                                                            <MenuItem value="tibero">Tibero</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 1' }}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel size="small">사용 여부</InputLabel>
                                                        <Select
                                                            size="small"
                                                            label="사용 여부"
                                                            value={usageStatus}
                                                            onChange={(e) => setUsageStatus(e.target.value)}
                                                            sx={{ fontSize: '13px' }}
                                                        >
                                                            <MenuItem value="사용">사용</MenuItem>
                                                            <MenuItem value="미사용">미사용</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Box>

                                                {/* Row 2: 제외 값(2) | 최소값(2) | 최대값(2) */}
                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="제외 값"
                                                        value={excludeValue}
                                                        onChange={(e) => setExcludeValue(e.target.value)}
                                                        sx={{ fontSize: '13px' }}
                                                    />
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="최소값"
                                                        value={minValue}
                                                        onChange={(e) => setMinValue(e.target.value)}
                                                        sx={{ fontSize: '13px' }}
                                                    />
                                                </Box>

                                                <Box sx={{ gridColumn: 'span 2' }}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="최대값"
                                                        value={maxValue}
                                                        onChange={(e) => setMaxValue(e.target.value)}
                                                        sx={{ fontSize: '13px' }}
                                                    />
                                                </Box>

                                                {/* Row 3: 제외 사유 (full width) */}
                                                <Box sx={{ gridColumn: 'span 6' }}>
                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        rows={2}
                                                        label="제외 사유"
                                                        size="small"
                                                        value={excludeReason}
                                                        onChange={(e) => setExcludeReason(e.target.value)}
                                                        sx={{ fontSize: '13px' }}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>

                                        {/* 푸터 */}
                                        <Box sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            px: 3,
                                            py: 1.5,
                                            borderTop: '1px solid #f3f4f6',
                                        }}>
                                            <Typography sx={{ fontSize: '12px', color: '#9ca3af' }}>
                                                필터를 적용하려면 저장 버튼을 클릭하세요
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Button
                                                    onClick={() => setAddModalOpen(false)}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontSize: '13px',
                                                        fontWeight: 600,
                                                        borderColor: '#d1d5db',
                                                        color: '#6b7280',
                                                        '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' },
                                                    }}
                                                >
                                                    취소
                                                </Button>
                                                <Button
                                                    onClick={handleFormSubmit}
                                                    size="small"
                                                    variant="contained"
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontSize: '13px',
                                                        fontWeight: 600,
                                                        bgcolor: '#3b82f6',
                                                        '&:hover': { bgcolor: '#2563eb' },
                                                    }}
                                                >
                                                    저장
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                            </Box>{/* 드래그 flex wrapper 끝 */}
                        </Box>
                    </Box>
                </Box>

            </Box>
        </Box>
    )
}

export default ExcludeFilter;