import React, { useState, useRef } from "react";
import {
    AppBar, Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Toolbar, Typography, TextField, InputAdornment, FormControl, Select, MenuItem,
    Menu, Button, Chip, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Checkbox, IconButton, InputLabel,
} from "@mui/material";
import DashboardIcon  from "@mui/icons-material/Dashboard";
import TuneIcon       from "@mui/icons-material/Tune";
import SearchIcon     from "@mui/icons-material/Search";
import MoreVertIcon   from "@mui/icons-material/MoreVert";
import EditIcon       from "@mui/icons-material/Edit";
import DeleteIcon     from "@mui/icons-material/Delete";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ExpandMoreIcon        from "@mui/icons-material/ExpandMore";
import ExpandLessIcon        from "@mui/icons-material/ExpandLess";
import CloseIcon             from "@mui/icons-material/Close";
import RestartAltIcon        from "@mui/icons-material/RestartAlt";
import { useNavigate, useLocation } from "react-router-dom";

const DRAWER_WIDTH = 240;

const MENU_ITEMS = [
    { label: "검출패턴",    icon: <DashboardIcon fontSize="small" />, path: "/filter/"         },
    { label: "제외필터 v1", icon: <TuneIcon fontSize="small" />,      path: "/filter/exclude"  },
    { label: "제외필터 v2", icon: <TuneIcon fontSize="small" />,      path: "/filter/exclude2" },
    { label: "제외필터 v3", icon: <TuneIcon fontSize="small" />,      path: "/filter/exclude3" },
    { label: "제외필터 v4", icon: <TuneIcon fontSize="small" />,      path: "/filter/exclude4" },
    { label: "제외필터 v5", icon: <TuneIcon fontSize="small" />,      path: "/filter/exclude5" },
];

const DB_TYPE_OPTIONS   = ["ORA", "PG", "MYS", "MSS", "TIB"];
const FLTR_TRGT_OPTIONS = ["COL", "TABLE", "SCHEMA", "DB"];
const FLTR_ITEM_OPTIONS = ["TYPE", "NAME", "LENGTH"];

const SEARCH_MODES = [
    { label: "필터대상", field: "FLTR_TRGT" as const },
    { label: "필터항목", field: "FLTR_ITEM" as const },
    { label: "필터값",   field: "FLTR_VAL"  as const },
];

interface SdxExcldFltr {
    FLTR_ID:      string;
    DB_TYPE:      string;
    FLTR_TRGT:    string;
    FLTR_ITEM:    string;
    FLTR_VAL:     string;
    FLTR_MIN_VAL: number | null;
    FLTR_MAX_VAL: number | null;
    EXCPT_RSN:    string;
    USE_YN:       "Y" | "N";
}

interface FilterForm {
    DB_TYPE:      string;
    FLTR_TRGT:    string;
    FLTR_ITEM:    string;
    FLTR_VAL:     string;
    FLTR_MIN_VAL: string;
    FLTR_MAX_VAL: string;
    EXCPT_RSN:    string;
    USE_YN:       "Y" | "N";
}

const EMPTY_FORM: FilterForm = {
    DB_TYPE: "", FLTR_TRGT: "", FLTR_ITEM: "",
    FLTR_VAL: "", FLTR_MIN_VAL: "", FLTR_MAX_VAL: "",
    EXCPT_RSN: "", USE_YN: "Y",
};

const DUMMY_DATA: SdxExcldFltr[] = [
    { FLTR_ID: "FLTR_001", DB_TYPE: "ORA", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "VARCHAR",   FLTR_MIN_VAL: 1,    FLTR_MAX_VAL: 10,   EXCPT_RSN: "최소/최대 길이 범위 외 컬럼 제외",       USE_YN: "Y" },
    { FLTR_ID: "FLTR_002", DB_TYPE: "ORA", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "DATE",      FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "DATE 형식 — 패턴 매칭 불가",            USE_YN: "Y" },
    { FLTR_ID: "FLTR_003", DB_TYPE: "ORA", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "VARCHAR",   FLTR_MIN_VAL: 1,    FLTR_MAX_VAL: 5,    EXCPT_RSN: "길이 5 이하 단순 코드 컬럼 제외",        USE_YN: "N" },
    { FLTR_ID: "FLTR_004", DB_TYPE: "ORA", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "NUMBER",    FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "숫자형 컬럼 — 텍스트 패턴 검출 불가",   USE_YN: "Y" },
    { FLTR_ID: "FLTR_005", DB_TYPE: "PG",  FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "VARCHAR",   FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "필터 조건 없는 VARCHAR 전체 제외",       USE_YN: "Y" },
    { FLTR_ID: "FLTR_006", DB_TYPE: "PG",  FLTR_TRGT: "TABLE", FLTR_ITEM: "NAME", FLTR_VAL: "%.-숫자",   FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "숫자로 끝나는 임시 테이블 제외",         USE_YN: "Y" },
    { FLTR_ID: "FLTR_007", DB_TYPE: "PG",  FLTR_TRGT: "TABLE", FLTR_ITEM: "NAME", FLTR_VAL: "%_temp",    FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "_temp 접미어 임시 테이블 제외",          USE_YN: "Y" },
    { FLTR_ID: "FLTR_008", DB_TYPE: "MYS", FLTR_TRGT: "TABLE", FLTR_ITEM: "NAME", FLTR_VAL: "%.-숫자",   FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "숫자로 끝나는 임시 테이블 제외",         USE_YN: "Y" },
    { FLTR_ID: "FLTR_009", DB_TYPE: "MYS", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "DATETIME",  FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "DATETIME 형식 — 패턴 매칭 불가",        USE_YN: "Y" },
    { FLTR_ID: "FLTR_010", DB_TYPE: "MYS", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "TINYINT",   FLTR_MIN_VAL: 1,    FLTR_MAX_VAL: 3,    EXCPT_RSN: "범위 내 TINYINT 코드성 컬럼 제외",       USE_YN: "N" },
    { FLTR_ID: "FLTR_011", DB_TYPE: "MSS", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "DATETIME2", FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "DATETIME2 형식 — 패턴 매칭 불가",       USE_YN: "Y" },
    { FLTR_ID: "FLTR_012", DB_TYPE: "MSS", FLTR_TRGT: "COL",   FLTR_ITEM: "NAME", FLTR_VAL: "%_dt",      FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "_dt 접미어 날짜 컬럼 제외",             USE_YN: "Y" },
    { FLTR_ID: "FLTR_013", DB_TYPE: "TIB", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "DATE",      FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "DATE 형식 — 패턴 매칭 불가",            USE_YN: "Y" },
    { FLTR_ID: "FLTR_014", DB_TYPE: "TIB", FLTR_TRGT: "COL",   FLTR_ITEM: "TYPE", FLTR_VAL: "NUMBER",    FLTR_MIN_VAL: 1,    FLTR_MAX_VAL: 15,   EXCPT_RSN: "범위 내 NUMBER 코드성 컬럼 제외",        USE_YN: "N" },
    { FLTR_ID: "FLTR_015", DB_TYPE: "TIB", FLTR_TRGT: "TABLE", FLTR_ITEM: "NAME", FLTR_VAL: "TB_%",      FLTR_MIN_VAL: null, FLTR_MAX_VAL: null, EXCPT_RSN: "TB_ 접두어 내부 관리 테이블 제외",       USE_YN: "N" },
];

const ExcludeFilter5 = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [selectedDbTypes, setSelectedDbTypes] = useState<string[]>([]);
    const [selectedTrgts,   setSelectedTrgts]   = useState<string[]>([]);
    const [dbTypeAnchor,    setDbTypeAnchor]    = useState<null | HTMLElement>(null);
    const [trgtAnchor,      setTrgtAnchor]      = useState<null | HTMLElement>(null);
    const [searchQuery,     setSearchQuery]     = useState("");
    const [searchModeIdx,   setSearchModeIdx]   = useState(2);

    const [selectedRows, setSelectedRows] = useState<string[]>([]);
    const [expandedRows, setExpandedRows] = useState<string[]>([]);

    const rowRefs = useRef<Map<string, HTMLTableRowElement>>(new Map());
    const dragRef = useRef<{ active: boolean; startY: number; mode: "select" | "deselect" }>({ active: false, startY: 0, mode: "select" });
    const [dragRange, setDragRange] = useState<{ top: number; bottom: number } | null>(null);

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSaved,   setIsSaved]   = useState(false);
    const [form,      setForm]      = useState<FilterForm>(EMPTY_FORM);

    const [rowMenuAnchor,    setRowMenuAnchor]    = useState<null | HTMLElement>(null);
    const [rowMenuTargetId,  setRowMenuTargetId]  = useState<string | null>(null);

    const openRowMenu  = (e: React.MouseEvent<HTMLElement>, id: string) => {
        e.stopPropagation();
        setRowMenuAnchor(e.currentTarget);
        setRowMenuTargetId(id);
    };
    const closeRowMenu = () => { setRowMenuAnchor(null); setRowMenuTargetId(null); };

    const handleEdit = () => {
        const target = DUMMY_DATA.find(r => r.FLTR_ID === rowMenuTargetId);
        if (target) {
            setForm({
                DB_TYPE:      target.DB_TYPE,
                FLTR_TRGT:    target.FLTR_TRGT,
                FLTR_ITEM:    target.FLTR_ITEM,
                FLTR_VAL:     target.FLTR_VAL,
                FLTR_MIN_VAL: target.FLTR_MIN_VAL != null ? String(target.FLTR_MIN_VAL) : "",
                FLTR_MAX_VAL: target.FLTR_MAX_VAL != null ? String(target.FLTR_MAX_VAL) : "",
                EXCPT_RSN:    target.EXCPT_RSN,
                USE_YN:       target.USE_YN,
            });
            setIsAddOpen(true);
            setIsSaved(false);
        }
        closeRowMenu();
    };

    const handleDelete = () => {
        console.log("삭제:", rowMenuTargetId);
        closeRowMenu();
    };

    const toggleItem = (arr: string[], val: string) =>
        arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

    const toggleDbType   = (v: string) => setSelectedDbTypes(p => toggleItem(p, v));
    const toggleTrgt     = (v: string) => setSelectedTrgts(p   => toggleItem(p, v));
    const toggleRowCheck = (id: string) => setSelectedRows(p   => toggleItem(p, id));
    const toggleAllRows  = () =>
        setSelectedRows(selectedRows.length === DUMMY_DATA.length ? [] : DUMMY_DATA.map(r => r.FLTR_ID));
    const toggleRowExpand = (id: string) => setExpandedRows(p => toggleItem(p, id));

    const setFormField = (field: keyof FilterForm, value: string) =>
        setForm(prev => ({ ...prev, [field]: value }));

    const resetForm = () => { setForm(EMPTY_FORM); setIsSaved(false); };

    const handleSubmit = () => {
        console.log("제외 필터 추가:", form);
        setIsSaved(true);
        setTimeout(resetForm, 1800);
    };

    const handleDragStart = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        const startY = e.clientY;
        const initialSelected = [...selectedRows];

        let mode: "select" | "deselect" = "select";
        rowRefs.current.forEach((el, id) => {
            const rect = el.getBoundingClientRect();
            if (startY >= rect.top && startY <= rect.bottom) {
                mode = initialSelected.includes(id) ? "deselect" : "select";
            }
        });

        dragRef.current = { active: true, startY, mode };
        setDragRange({ top: startY, bottom: startY });

        const onMouseMove = (ev: MouseEvent) => {
            if (!dragRef.current.active) return;
            const { startY: sy, mode: m } = dragRef.current;
            const minY = Math.min(sy, ev.clientY);
            const maxY = Math.max(sy, ev.clientY);
            setDragRange({ top: minY, bottom: maxY });

            const inRange: string[] = [];
            rowRefs.current.forEach((el, id) => {
                const rect = el.getBoundingClientRect();
                if (rect.top <= maxY && rect.bottom >= minY) inRange.push(id);
            });

            setSelectedRows(() => {
                const base = initialSelected.filter(id => !rowRefs.current.has(id) || !inRange.includes(id));
                return m === "select"
                    ? [...new Set([...base, ...inRange])]
                    : base.filter(id => !inRange.includes(id));
            });
        };

        const onMouseUp = () => {
            dragRef.current.active = false;
            setDragRange(null);
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
    };

    const filteredData = DUMMY_DATA.filter(row => {
        if (selectedDbTypes.length > 0 && !selectedDbTypes.includes(row.DB_TYPE))  return false;
        if (selectedTrgts.length   > 0 && !selectedTrgts.includes(row.FLTR_TRGT)) return false;
        const q = searchQuery.trim().toLowerCase();
        if (q) return row[SEARCH_MODES[searchModeIdx].field].toLowerCase().includes(q);
        return true;
    });

    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100vh", bgcolor: "#fafbfc", overflow: "hidden" }}>

            <AppBar position="static" elevation={0} sx={{ bgcolor: "#fff", borderBottom: "1px solid #e5e7eb", zIndex: 1201, flexShrink: 0 }}>
                <Toolbar>
                    <Typography variant="h6" sx={{ color: "#1f2937", fontWeight: 700 }}>Dataware</Typography>
                </Toolbar>
            </AppBar>

            <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>

                <Drawer variant="permanent" sx={{
                    width: DRAWER_WIDTH, flexShrink: 0,
                    "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", borderRight: "1px solid #e5e7eb", bgcolor: "#fff", position: "relative" },
                }}>
                    <List sx={{ px: 2, pt: 2.5, py: 0 }}>
                        {MENU_ITEMS.map(item => {
                            const isActive = location.pathname === item.path
                                || (item.path !== "/filter/" && location.pathname.startsWith(item.path));
                            return (
                                <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
                                    <ListItemButton
                                        onClick={() => navigate(item.path)}
                                        sx={{ borderRadius: "8px", bgcolor: isActive ? "#f3f4f6" : "transparent", "&:hover": { bgcolor: "#f3f4f6" } }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 32, color: isActive ? "#1f2937" : "#6b7280" }}>
                                            {item.icon}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={item.label}
                                            primaryTypographyProps={{ fontSize: "13px", fontWeight: isActive ? 600 : 500, color: isActive ? "#1f2937" : "#6b7280" }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            );
                        })}
                    </List>
                </Drawer>

                <Box component="main" sx={{ flexGrow: 1, px: 4, py: 3, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

                    <Box sx={{ mb: 2, flexShrink: 0 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
                                <Button onClick={e => setTrgtAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={dropdownButtonStyle}>
                                    필터대상 {selectedTrgts.length > 0 && `(${selectedTrgts.length})`}
                                </Button>
                                <Menu anchorEl={trgtAnchor} open={Boolean(trgtAnchor)} onClose={() => setTrgtAnchor(null)}
                                    PaperProps={{ sx: { minWidth: 260, mt: 0.5, borderRadius: "8px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" } }}>
                                    <Box sx={{ px: 2.5, py: 2 }}>
                                        <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#1f2937", mb: 1.5 }}>
                                            필터대상 <span style={{ color: "#9ca3af", fontWeight: 400 }}>중복 선택 가능</span>
                                        </Typography>
                                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                            {FLTR_TRGT_OPTIONS.map(t => (
                                                <Chip key={t} label={t} onClick={() => toggleTrgt(t)} sx={filterChipStyle(selectedTrgts.includes(t))} />
                                            ))}
                                        </Box>
                                    </Box>
                                </Menu>

                                <Button onClick={e => setDbTypeAnchor(e.currentTarget)} endIcon={<KeyboardArrowDownIcon />} sx={dropdownButtonStyle}>
                                    DB유형 {selectedDbTypes.length > 0 && `(${selectedDbTypes.length})`}
                                </Button>
                                <Menu anchorEl={dbTypeAnchor} open={Boolean(dbTypeAnchor)} onClose={() => setDbTypeAnchor(null)}
                                    PaperProps={{ sx: { minWidth: 280, mt: 0.5, borderRadius: "8px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" } }}>
                                    <Box sx={{ px: 2.5, py: 2 }}>
                                        <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#1f2937", mb: 1.5 }}>
                                            DB유형 <span style={{ color: "#9ca3af", fontWeight: 400 }}>중복 선택 가능</span>
                                        </Typography>
                                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                                            {DB_TYPE_OPTIONS.map(db => (
                                                <Chip key={db} label={db} onClick={() => toggleDbType(db)} sx={dbChipStyle(selectedDbTypes.includes(db))} />
                                            ))}
                                        </Box>
                                    </Box>
                                </Menu>
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                {SEARCH_MODES.map((mode, idx) => (
                                    <Button key={mode.label} size="small" onClick={() => setSearchModeIdx(idx)} sx={searchModeButtonStyle(searchModeIdx === idx)}>
                                        {mode.label}
                                    </Button>
                                ))}
                                <TextField
                                    size="small"
                                    placeholder={`${SEARCH_MODES[searchModeIdx].label} 검색...`}
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: "#9ca3af" }} /></InputAdornment> }}
                                    sx={{ width: 200, "& .MuiOutlinedInput-root": { fontSize: "13px", "& fieldset": { borderColor: "#d1d5db" } } }}
                                />
                            </Box>
                        </Box>

                        {(selectedTrgts.length > 0 || selectedDbTypes.length > 0) && (
                            <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                                {selectedTrgts.map(t => (
                                    <Chip key={t} label={t} size="small" onDelete={() => toggleTrgt(t)}
                                        sx={{ bgcolor: "#dbeafe", color: "#1e40af", fontSize: "12px", fontFamily: "monospace", fontWeight: 600, "& .MuiChip-deleteIcon": { color: "#1e40af" } }} />
                                ))}
                                {selectedDbTypes.map(db => (
                                    <Chip key={db} label={db} size="small" onDelete={() => toggleDbType(db)}
                                        sx={{ bgcolor: "#eff6ff", color: "#3b82f6", fontSize: "12px", fontWeight: 600, "& .MuiChip-deleteIcon": { color: "#3b82f6" } }} />
                                ))}
                                <Button size="small" onClick={() => { setSelectedTrgts([]); setSelectedDbTypes([]); }}
                                    sx={{ textTransform: "none", fontSize: "12px", color: "#ef4444", fontWeight: 600, px: 1 }}>
                                    전체 삭제
                                </Button>
                            </Box>
                        )}
                    </Box>

                    <Box sx={{ flex: 1, display: "flex", gap: 2, overflow: "hidden", minHeight: 0 }}>

                        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
                            <Box sx={{ mb: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Typography sx={{ fontSize: "15px", fontWeight: 600, color: "#1f2937" }}>제외 필터 목록</Typography>
                                    <Chip label={`${filteredData.length}건`} size="small" sx={{ bgcolor: "#f3f4f6", color: "#6b7280", fontSize: "12px" }} />
                                    {selectedRows.length > 0 && (
                                        <>
                                            <Typography sx={{ fontSize: "12px", color: "#6b7280" }}>{selectedRows.length}개 선택</Typography>
                                            <Button size="small" variant="outlined" onClick={() => setSelectedRows([])}
                                                sx={{ textTransform: "none", fontSize: "12px", borderColor: "#d1d5db", color: "#374151" }}>
                                                선택 해제
                                            </Button>
                                            <Button size="small" variant="outlined"
                                                sx={{ textTransform: "none", fontSize: "12px", borderColor: "#ef4444", color: "#ef4444" }}>
                                                삭제
                                            </Button>
                                        </>
                                    )}
                                </Box>
                                <Button
                                    size="small"
                                    variant={isAddOpen ? "contained" : "outlined"}
                                    onClick={() => { setIsAddOpen(p => !p); if (!isAddOpen) resetForm(); }}
                                    sx={{
                                        textTransform: "none", fontSize: "13px", fontWeight: 600,
                                        borderColor: "#d1d5db",
                                        color:   isAddOpen ? "#fff" : "#374151",
                                        bgcolor: isAddOpen ? "#3b82f6" : "transparent",
                                        "&:hover": { bgcolor: isAddOpen ? "#2563eb" : "#f9fafb", borderColor: "#9ca3af" },
                                    }}
                                >
                                    + 추가
                                </Button>
                            </Box>

                            <Box sx={{ display: "flex", gap: 3, flex: 1, overflow: "hidden" }}>
                                <Box onMouseDown={handleDragStart} sx={{
                                    width: 8, borderRadius: 4, bgcolor: "#e5e7eb", flexShrink: 0,
                                    cursor: "ns-resize", position: "relative",
                                    transition: "background-color 0.15s",
                                    "&:hover": { bgcolor: "#93c5fd" },
                                    userSelect: "none",
                                }}>
                                    {dragRange && (
                                        <Box sx={{
                                            position: "fixed", top: dragRange.top,
                                            height: dragRange.bottom - dragRange.top,
                                            width: 8, bgcolor: "#3b82f6", borderRadius: 4,
                                            pointerEvents: "none", zIndex: 9999,
                                        }} />
                                    )}
                                </Box>

                                <Box sx={{ flex: 1, overflow: "auto" }}>
                                    <TableContainer component={Paper} sx={{ boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                                        <Table stickyHeader size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell padding="checkbox" sx={thStyle}>
                                                        <Checkbox
                                                            size="small"
                                                            checked={selectedRows.length === DUMMY_DATA.length && DUMMY_DATA.length > 0}
                                                            indeterminate={selectedRows.length > 0 && selectedRows.length < DUMMY_DATA.length}
                                                            onChange={toggleAllRows}
                                                            sx={{ color: "#6b7280", "&.Mui-checked": { color: "#3b82f6" } }}
                                                        />
                                                    </TableCell>
                                                    {["DB유형", "필터대상", "필터항목", "필터값", "최소값", "최대값", "제외사유", "사용여부"].map(h => (
                                                        <TableCell key={h} sx={thStyle}>{h}</TableCell>
                                                    ))}
                                                    <TableCell sx={{ ...thStyle, width: 44 }} />
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {filteredData.map(row => (
                                                    <React.Fragment key={row.FLTR_ID}>
                                                        <TableRow
                                                            ref={el => {
                                                                if (el) rowRefs.current.set(row.FLTR_ID, el as HTMLTableRowElement);
                                                                else    rowRefs.current.delete(row.FLTR_ID);
                                                            }}
                                                            sx={{
                                                                bgcolor: selectedRows.includes(row.FLTR_ID) ? "#eff6ff" : undefined,
                                                                "&:hover": { bgcolor: selectedRows.includes(row.FLTR_ID) ? "#dbeafe" : "#f9fafb" },
                                                                "& td": { borderBottom: "1px solid #f3f4f6" },
                                                            }}
                                                        >
                                                            <TableCell padding="checkbox">
                                                                <Checkbox size="small" checked={selectedRows.includes(row.FLTR_ID)} onChange={() => toggleRowCheck(row.FLTR_ID)}
                                                                    sx={{ color: "#6b7280", "&.Mui-checked": { color: "#3b82f6" } }} />
                                                            </TableCell>
                                                            <TableCell>
                                                                <Chip label={row.DB_TYPE} size="small"
                                                                    sx={{ fontSize: "10px", height: 18, bgcolor: "#eff6ff", color: "#3b82f6", fontWeight: 700 }} />
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "13px", fontWeight: 600, fontFamily: "monospace", color: "#1f2937" }}>
                                                                {row.FLTR_TRGT}
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "13px", fontFamily: "monospace", color: "#6b7280" }}>
                                                                {row.FLTR_ITEM}
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "12px", fontFamily: "monospace", fontWeight: 500, color: "#374151" }}>
                                                                {row.FLTR_VAL}
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "12px", textAlign: "center", color: row.FLTR_MIN_VAL != null ? "#475569" : "#d1d5db" }}>
                                                                {row.FLTR_MIN_VAL ?? "—"}
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "12px", textAlign: "center", color: row.FLTR_MAX_VAL != null ? "#475569" : "#d1d5db" }}>
                                                                {row.FLTR_MAX_VAL ?? "—"}
                                                            </TableCell>
                                                            <TableCell sx={{ fontSize: "12px", color: "#6b7280", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                                {row.EXCPT_RSN}
                                                            </TableCell>
                                                            <TableCell sx={{ textAlign: "center" }}>
                                                                {row.USE_YN === "Y" && (
                                                                    <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#22c55e", display: "inline-block" }} />
                                                                )}
                                                            </TableCell>
                                                            <TableCell sx={{ whiteSpace: "nowrap" }}>
                                                                <IconButton size="small" onClick={e => openRowMenu(e, row.FLTR_ID)} sx={{ color: "#9ca3af" }}>
                                                                    <MoreVertIcon sx={{ fontSize: 16 }} />
                                                                </IconButton>
                                                                <IconButton size="small" onClick={() => toggleRowExpand(row.FLTR_ID)} sx={{ color: "#9ca3af" }}>
                                                                    {expandedRows.includes(row.FLTR_ID)
                                                                        ? <ExpandLessIcon sx={{ fontSize: 16 }} />
                                                                        : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
                                                                </IconButton>
                                                            </TableCell>
                                                        </TableRow>

                                                        {expandedRows.includes(row.FLTR_ID) && (
                                                            <TableRow>
                                                                <TableCell colSpan={10} sx={{ p: 0, bgcolor: "#fafbfc" }}>
                                                                    <Box sx={{ p: 2.5, borderTop: "1px solid #e5e7eb" }}>
                                                                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
                                                                            {[
                                                                                ["DB유형",   row.DB_TYPE],
                                                                                ["필터대상", row.FLTR_TRGT],
                                                                                ["필터항목", row.FLTR_ITEM],
                                                                                ["필터값",   row.FLTR_VAL],
                                                                                ["최소값",   row.FLTR_MIN_VAL != null ? String(row.FLTR_MIN_VAL) : "—"],
                                                                                ["최대값",   row.FLTR_MAX_VAL != null ? String(row.FLTR_MAX_VAL) : "—"],
                                                                                ["사용여부", row.USE_YN === "Y" ? "사용" : "미사용"],
                                                                            ].map(([label, value]) => (
                                                                                <Box key={label}>
                                                                                    <Typography sx={{ fontSize: "11px", color: "#9ca3af", mb: 0.25 }}>{label}</Typography>
                                                                                    <Typography sx={{ fontSize: "13px", color: "#1f2937", fontWeight: 500, fontFamily: "monospace" }}>{value}</Typography>
                                                                                </Box>
                                                                            ))}
                                                                        </Box>
                                                                        <Box sx={{ mt: 2 }}>
                                                                            <Typography sx={{ fontSize: "11px", color: "#9ca3af", mb: 0.5 }}>제외사유</Typography>
                                                                            <Typography sx={{ fontSize: "13px", color: "#374151", lineHeight: 1.6 }}>{row.EXCPT_RSN}</Typography>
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

                                    <Menu
                                        anchorEl={rowMenuAnchor}
                                        open={Boolean(rowMenuAnchor)}
                                        onClose={closeRowMenu}
                                        PaperProps={{ sx: { minWidth: 120, borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.12)" } }}
                                    >
                                        <MenuItem onClick={handleEdit} sx={{ fontSize: "13px", gap: 1.5, py: 1 }}>
                                            <EditIcon sx={{ fontSize: 16, color: "#6b7280" }} />
                                            수정
                                        </MenuItem>
                                        <MenuItem onClick={handleDelete} sx={{ fontSize: "13px", gap: 1.5, py: 1, color: "#ef4444" }}>
                                            <DeleteIcon sx={{ fontSize: 16, color: "#ef4444" }} />
                                            삭제
                                        </MenuItem>
                                    </Menu>
                                </Box>
                            </Box>
                        </Box>

                        {isAddOpen && (
                            <Box sx={{ width: 360, flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                                <Paper elevation={0} sx={{
                                    flex: 1, display: "flex", flexDirection: "column",
                                    border: "1px solid #e5e7eb", borderRadius: "12px",
                                    overflow: "hidden", bgcolor: "#fff",
                                    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
                                }}>
                                    <Box sx={{ px: 2.5, py: 2, borderBottom: "1px solid #f3f4f6", bgcolor: "#f9fafb", flexShrink: 0 }}>
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                            <Box>
                                                <Typography sx={{ fontSize: "14px", fontWeight: 700, color: "#1f2937" }}>제외 필터 추가</Typography>
                                                <Typography sx={{ fontSize: "11px", color: "#9ca3af", mt: 0.25 }}>새 제외 필터를 등록합니다</Typography>
                                            </Box>
                                            <Box sx={{ display: "flex", gap: 0.5 }}>
                                                <IconButton size="small" onClick={resetForm} title="초기화"
                                                    sx={{ color: "#9ca3af", "&:hover": { bgcolor: "#f3f4f6", color: "#6b7280" } }}>
                                                    <RestartAltIcon fontSize="small" />
                                                </IconButton>
                                                <IconButton size="small" onClick={() => setIsAddOpen(false)}
                                                    sx={{ color: "#9ca3af", "&:hover": { bgcolor: "#f3f4f6", color: "#374151" } }}>
                                                    <CloseIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </Box>
                                    </Box>

                                    <Box sx={{ flex: 1, overflow: "auto", px: 2.5, py: 2 }}>
                                        {isSaved ? (
                                            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 2 }}>
                                                <Box sx={{ width: 52, height: 52, borderRadius: "50%", bgcolor: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <Typography sx={{ fontSize: 24 }}>✓</Typography>
                                                </Box>
                                                <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#1f2937" }}>저장되었습니다</Typography>
                                                <Typography sx={{ fontSize: "12px", color: "#9ca3af" }}>잠시 후 폼이 초기화됩니다</Typography>
                                            </Box>
                                        ) : (
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                                                <FormControl fullWidth size="small">
                                                    <InputLabel>DB유형</InputLabel>
                                                    <Select label="DB유형" value={form.DB_TYPE} onChange={e => setFormField("DB_TYPE", e.target.value)}>
                                                        {DB_TYPE_OPTIONS.map(db => <MenuItem key={db} value={db}>{db}</MenuItem>)}
                                                    </Select>
                                                </FormControl>

                                                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>필터대상</InputLabel>
                                                        <Select label="필터대상" value={form.FLTR_TRGT} onChange={e => setFormField("FLTR_TRGT", e.target.value)}>
                                                            {FLTR_TRGT_OPTIONS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                                                        </Select>
                                                    </FormControl>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>필터항목</InputLabel>
                                                        <Select label="필터항목" value={form.FLTR_ITEM} onChange={e => setFormField("FLTR_ITEM", e.target.value)}>
                                                            {FLTR_ITEM_OPTIONS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                                                        </Select>
                                                    </FormControl>
                                                </Box>

                                                <TextField fullWidth size="small" label="필터값" placeholder="예: VARCHAR, DATE, %_temp"
                                                    value={form.FLTR_VAL} onChange={e => setFormField("FLTR_VAL", e.target.value)}
                                                    sx={{ "& .MuiOutlinedInput-root": { fontFamily: "monospace" } }} />

                                                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                                                    <TextField fullWidth size="small" label="최소값" type="number"
                                                        value={form.FLTR_MIN_VAL} onChange={e => setFormField("FLTR_MIN_VAL", e.target.value)} />
                                                    <TextField fullWidth size="small" label="최대값" type="number"
                                                        value={form.FLTR_MAX_VAL} onChange={e => setFormField("FLTR_MAX_VAL", e.target.value)} />
                                                </Box>

                                                <TextField fullWidth label="제외사유" placeholder="제외 사유를 입력하세요" multiline rows={5}
                                                    value={form.EXCPT_RSN} onChange={e => setFormField("EXCPT_RSN", e.target.value)} />

                                                <FormControl fullWidth size="small">
                                                    <InputLabel>사용여부</InputLabel>
                                                    <Select label="사용여부" value={form.USE_YN} onChange={e => setFormField("USE_YN", e.target.value as "Y" | "N")}>
                                                        <MenuItem value="Y">사용</MenuItem>
                                                        <MenuItem value="N">미사용</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Box>
                                        )}
                                    </Box>

                                    {!isSaved && (
                                        <Box sx={{ px: 2.5, py: 1.5, borderTop: "1px solid #f3f4f6", bgcolor: "#fafbfc", flexShrink: 0 }}>
                                            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                                                <Button onClick={() => setIsAddOpen(false)} size="small" variant="outlined"
                                                    sx={{ textTransform: "none", fontSize: "13px", borderColor: "#d1d5db", color: "#6b7280" }}>
                                                    취소
                                                </Button>
                                                <Button onClick={handleSubmit} size="small" variant="contained"
                                                    sx={{ textTransform: "none", fontSize: "13px", fontWeight: 600, bgcolor: "#3b82f6", "&:hover": { bgcolor: "#2563eb" } }}>
                                                    추가
                                                </Button>
                                            </Box>
                                        </Box>
                                    )}
                                </Paper>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

const thStyle = {
    fontWeight: 600, fontSize: "13px", color: "#1f2937",
    borderBottom: "1px solid #e5e7eb", bgcolor: "#f9fafb",
};

const dropdownButtonStyle = {
    minWidth: 130, height: 40, textTransform: "none" as const, fontSize: "13px", fontWeight: 500,
    color: "#6b7280", bgcolor: "#fff", border: "1px solid #d1d5db", borderRadius: "4px",
    justifyContent: "space-between", px: 1.5,
    "&:hover": { bgcolor: "#fff", borderColor: "#9ca3af" },
};

const searchModeButtonStyle = (active: boolean) => ({
    minWidth: 60, fontSize: "12px", fontWeight: 600, textTransform: "none" as const,
    bgcolor: active ? "#3b82f6" : "#f3f4f6",
    color:   active ? "#fff"    : "#6b7280",
    "&:hover": { opacity: 0.85 },
});

const filterChipStyle = (selected: boolean) => ({
    bgcolor: selected ? "#3b82f6" : "#f3f4f6",
    color:   selected ? "#fff"    : "#6b7280",
    fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "monospace",
    "&:hover": { bgcolor: selected ? "#2563eb" : "#e5e7eb" },
});

const dbChipStyle = (selected: boolean) => ({
    bgcolor: selected ? "#3b82f6" : "#eff6ff",
    color:   selected ? "#fff"    : "#3b82f6",
    fontSize: "12px", fontWeight: 600, cursor: "pointer",
    "&:hover": { bgcolor: selected ? "#2563eb" : "#dbeafe" },
});

export default ExcludeFilter5;
