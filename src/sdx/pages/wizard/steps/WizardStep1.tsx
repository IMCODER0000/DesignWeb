import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, InputAdornment, TextField,
  Button, IconButton,
} from '@mui/material';
import type { GridColDef } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { wizardApi, type WizardDbItem } from '../../../api/wizardApi';
import { DB_TYPE_MAP } from '../../../data/dbTypeMap';
import SdxDataGrid from '../../../components/common/SdxDataGrid';
import DbTypeIcon from '../../../components/DbTypeIcon';

interface SchemaRow extends Record<string, unknown> { name: string }

interface WizardStep1Props {
  onSelectionChange?: (items: WizardDbItem[]) => void;
}

const MOCK_SCHEMAS: Record<string, string[]> = {
  '0001': ['HR', 'SCOTT', 'SYSTEM', 'SYS', 'USERS', 'EXAMPLE', 'APEX_PUBLIC_USER'],
  '0011': ['information_schema', 'mysql', 'performance_schema', 'test', 'app_db', 'analytics'],
  '0006': ['dbo', 'sys', 'INFORMATION_SCHEMA', 'guest', 'app', 'audit'],
  '0014': ['public', 'pg_catalog', 'information_schema', 'app', 'audit', 'reporting'],
  '0013': ['SYS', 'SYSTEM', 'HR', 'SCOTT', 'APP', 'AUDIT'],
};
const getSchemas = (dbType: string) => MOCK_SCHEMAS[dbType] ?? ['DEFAULT', 'PUBLIC'];

type DbStatus = 'managed' | 'sensitive' | 'hasResult';
const MOCK_DB_STATUS: Record<string, DbStatus[]> = {
  '0001': ['managed'],                              // 1개
  '0011': ['sensitive', 'hasResult'],               // 2개
  '0006': ['managed', 'sensitive', 'hasResult'],    // 3개
  '0014': ['hasResult'],                            // 1개
  '0013': [],                                       // 없음
  // 그 외 dbType → 없음 (default)
};
const getDbStatus = (dbType: string): DbStatus[] => MOCK_DB_STATUS[dbType] ?? [];

const STATUS_CONFIG: Record<DbStatus, { label: string; color: string; bg: string; Icon: React.ElementType }> = {
  managed:   { label: '관리 대상', color: '#15803d', bg: '#dcfce7', Icon: TaskAltIcon     },
  sensitive: { label: '민감 의심', color: '#b45309', bg: '#fef3c7', Icon: WarningAmberIcon },
  hasResult: { label: '이전 결과', color: '#b91c1c', bg: '#fee2e2', Icon: ErrorOutlineIcon },
};

/* ── 메인 컴포넌트 ── */
const WizardStep1 = ({ onSelectionChange }: WizardStep1Props) => {
  const onSelectionChangeRef = useRef(onSelectionChange);
  useEffect(() => { onSelectionChangeRef.current = onSelectionChange; }, [onSelectionChange]);

  const panelWrapperRef = useRef<HTMLDivElement>(null);

  const [items,            setItems]            = useState<WizardDbItem[]>([]);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState<string | null>(null);
  const [searchQuery,      setSearchQuery]      = useState('');
  const [selectedDbIds,    setSelectedDbIds]    = useState<Set<string>>(new Set());
  const [activeDbId,       setActiveDbId]       = useState<string | null>(null);
  const [confirmedSchemas, setConfirmedSchemas] = useState<Record<string, Set<string>>>({});

  useEffect(() => {
    wizardApi.dbList(100)
      .then(data => setItems(data))
      .catch(() => setError('DB 목록을 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const selected = items.filter(i => selectedDbIds.has(i.dbId));
    onSelectionChangeRef.current?.(selected);
  }, [selectedDbIds, items]);

  /* 스키마 전체 선택 시 인스턴스 자동 체크 */
  useEffect(() => {
    if (items.length === 0) return;
    setSelectedDbIds(prev => {
      const next = new Set(prev);
      items.forEach(item => {
        const schemas = getSchemas(item.dbType);
        const sel     = confirmedSchemas[item.dbId];
        if (schemas.length > 0 && sel && schemas.every(s => sel.has(s))) {
          next.add(item.dbId);
        }
      });
      return next;
    });
  }, [confirmedSchemas, items]);

  /* 두 패널 바깥 클릭 → 닫기 */
  useEffect(() => {
    if (!activeDbId) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (panelWrapperRef.current && !panelWrapperRef.current.contains(e.target as Node)) {
        setActiveDbId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeDbId]);

  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? items.filter(i =>
        i.dbNm.toLowerCase().includes(q) ||
        i.instNm.toLowerCase().includes(q) ||
        (DB_TYPE_MAP[i.dbType]?.label ?? '').toLowerCase().includes(q)
      )
    : items;

  const resetAll = () => {
    setSelectedDbIds(new Set());
    setConfirmedSchemas({});
  };

  const activeItem    = items.find(i => i.dbId === activeDbId);
  const schemas       = activeDbId ? getSchemas(activeItem?.dbType ?? '') : [];
  const activeSchemas = activeDbId ? (confirmedSchemas[activeDbId] ?? new Set<string>()) : new Set<string>();
  const schemaRows: SchemaRow[] = schemas.map(name => ({ name }));


  const resetSchemas = () =>
    setConfirmedSchemas(prev => ({ ...prev, [activeDbId!]: new Set() }));

  const resetBtnSx = {
    minWidth: 0, height: 22, px: 1, fontSize: '10.5px', fontWeight: 500,
    textTransform: 'none' as const, color: '#6b7280', borderColor: '#d1d5db',
    borderRadius: '5px', lineHeight: 1,
    '&:hover': { color: '#374151', borderColor: '#9ca3af', bgcolor: '#f3f4f6' },
  };

  const gridSx = {
    /* 헤더 */
    '& .MuiDataGrid-columnHeaders':                                    { bgcolor: '#f9fafb', borderBottom: '1px solid #f3f4f6' },
    '& .MuiDataGrid-columnHeaderTitle':                                { fontSize: '10.5px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' },
    /* 행 높이 */
    '& .MuiDataGrid-row':                                              { minHeight: '56px !important', maxHeight: '56px !important' },
    /* 셀 */
    '& .MuiDataGrid-cell':                                             { borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', minHeight: '56px !important', maxHeight: '56px !important' },
    '& .MuiDataGrid-row:last-child .MuiDataGrid-cell':                 { borderBottom: 'none' },
    /* 교대 행 색 */
    '& .MuiDataGrid-row:nth-child(odd)':                               { bgcolor: '#fff' },
    '& .MuiDataGrid-row:nth-child(even)':                              { bgcolor: '#fcfcfd' },
    /* hover */
    '& .MuiDataGrid-row:hover':                                        { bgcolor: '#f3f4f6' },
    /* 체크박스 */
    '& .MuiCheckbox-root':                                             { color: '#d1d5db' },
    '& .MuiCheckbox-root.Mui-checked':                                 { color: '#6b7280' },
    '& .MuiCheckbox-root.MuiCheckbox-indeterminate':                   { color: '#6b7280' },
    /* 선택(활성) 행 — 왼쪽 강조선 + 배경 */
    '& .sdx-grid-row-selected':                                        { bgcolor: '#f3f4f6 !important', borderLeft: '2px solid #9ca3af' },
    '& .sdx-grid-row-selected:hover':                                  { bgcolor: '#e5e7eb !important' },
    /* 비선택 행 왼쪽선 리셋 (교대색 위에서 덮어쓰기 방지) */
    '& .MuiDataGrid-row:not(.sdx-grid-row-selected)':                  { borderLeft: '2px solid transparent' },
    /* DB명 컬럼 헤더 타이틀 컨테이너 전체 너비 채우기 (선택 초기화 버튼 우측 정렬용) */
    '& .MuiDataGrid-columnHeader[data-field="dbNm"] .MuiDataGrid-columnHeaderTitleContainerContent': { flex: 1 },
  } as const;

  /* ── DB 인스턴스 컬럼 정의 ── */
  const dbColumns: GridColDef<WizardDbItem & Record<string, unknown>>[] = [
    {
      field: 'dbType',
      headerName: 'DB 유형',
      width: 70,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: ({ row }) => (
        <DbTypeIcon dbType={row.dbType} size={15} />
      ),
    },
    {
      field: 'dbNm',
      headerName: 'DB명 / 인스턴스',
      flex: 1,
      sortable: false,
      renderHeader: () => (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between', pr: 1 }}>
          <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            DB명 / 인스턴스
          </Typography>
          {selectedDbIds.size > 0 && (
            <Button variant="outlined" size="small"
              onClick={e => { e.stopPropagation(); resetAll(); }}
              sx={resetBtnSx}
            >
              선택 초기화
            </Button>
          )}
        </Box>
      ),
      renderCell: ({ row }) => {
        const schCnt   = confirmedSchemas[row.dbId]?.size ?? 0;
        const statuses = getDbStatus(row.dbType);
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', pr: 1.5 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* DB명 + 상태 배지 */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                <Typography sx={{
                  fontSize: '12.5px', fontWeight: 600, color: '#111827',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  flex: '1 1 0', minWidth: 0,
                }}>
                  {row.dbNm}
                </Typography>
                {statuses.map(s => {
                  const { label, color, bg, Icon } = STATUS_CONFIG[s];
                  return (
                    <Box key={s} sx={{
                      flexShrink: 0, display: 'flex', alignItems: 'center', gap: '2px',
                      px: '5px', py: '2px', borderRadius: '4px', bgcolor: bg,
                    }}>
                      <Icon sx={{ fontSize: 10, color }} />
                      <Typography sx={{ fontSize: '9.5px', fontWeight: 600, color, lineHeight: 1, whiteSpace: 'nowrap' }}>
                        {label}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
              {/* 인스턴스명 */}
              <Typography sx={{ fontSize: '11px', color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {row.instNm}
              </Typography>
              {row.metaConnAcctId && (
                <Typography sx={{ fontSize: '11px', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  유저: {row.metaConnAcctId}
                </Typography>
              )}
            </Box>
            {schCnt > 0 && (
              <Box sx={{ flexShrink: 0, px: 0.75, py: 0.25, borderRadius: '4px', bgcolor: '#e5e7eb' }}>
                <Typography sx={{ fontSize: '10.5px', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                  선택:{schCnt}
                </Typography>
              </Box>
            )}
          </Box>
        );
      },
    },
  ];

  /* ── 스키마 컬럼 정의 ── */
  const schemaColumns: GridColDef<SchemaRow>[] = [
    {
      field: 'name',
      headerName: '스키마명',
      flex: 1,
      sortable: false,
      renderCell: ({ row }) => {
        const isSel = activeSchemas.has(row.name);
        return (
          <Typography sx={{ fontSize: '12.5px', fontWeight: isSel ? 600 : 400, color: isSel ? '#111827' : '#4b5563' }}>
            {row.name}
          </Typography>
        );
      },
    },
  ];

  return (
    <Box sx={{ px: 3.5, py: 3, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>

      <TextField
        size="small" fullWidth placeholder="DB명, 인스턴스명, DB 유형 검색..."
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: '#9ca3af' }} /></InputAdornment> }}
        sx={{
          mb: 2,
          '& .MuiOutlinedInput-root': {
            fontSize: '13px', bgcolor: '#fff', borderRadius: '8px',
            '& fieldset': { borderColor: '#e5e7eb' },
            '&:hover fieldset': { borderColor: '#d1d5db' },
            '&.Mui-focused fieldset': { borderColor: '#6b7280', borderWidth: '1.5px' },
          },
        }}
      />

      {loading && <Box sx={{ py: 8, textAlign: 'center' }}><Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>불러오는 중...</Typography></Box>}
      {error   && <Box sx={{ py: 8, textAlign: 'center' }}><Typography sx={{ fontSize: '13px', color: '#dc2626' }}>{error}</Typography></Box>}
      {!loading && !error && filtered.length === 0 && (
        <Box sx={{ py: 8, textAlign: 'center' }}><Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>검색 결과가 없습니다.</Typography></Box>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Box ref={panelWrapperRef} sx={{ display: 'flex', gap: 2, flex: 1, minHeight: 0 }}>

          {/* ── 왼쪽: DB 인스턴스 그리드 ── */}
          <Box sx={{
            width: activeDbId ? '70%' : '100%', flexShrink: 0,
            transition: 'width 0.3s ease',
            overflow: 'auto',
          }}>
            <SdxDataGrid<WizardDbItem & Record<string, unknown>>
              rows={filtered as (WizardDbItem & Record<string, unknown>)[]}
              columns={dbColumns}
              getRowId={(row) => row.dbId}
              loading={loading}
              hidePagination
              checkboxSelection
              checkedIds={Array.from(selectedDbIds)}
              onCheckedIdsChange={(ids) => setSelectedDbIds(new Set(ids))}
              onRowClick={(row) => setActiveDbId(prev => prev === row.dbId ? null : row.dbId)}
              selectedId={activeDbId}
              sx={gridSx}
            />
          </Box>

          {/* ── 오른쪽: 스키마 그리드 ── */}
          {activeDbId && activeItem && (
            <Box sx={{ flex: 1, minWidth: 0, overflow: 'auto' }}>
              <SdxDataGrid<SchemaRow>
                rows={schemaRows}
                columns={schemaColumns}
                getRowId={(row) => row.name}
                hidePagination
                checkboxSelection
                checkedIds={Array.from(activeSchemas)}
                onCheckedIdsChange={(ids) => {
                  setConfirmedSchemas(prev => ({ ...prev, [activeDbId]: new Set(ids) }));
                }}
                gridName={activeItem.dbNm}
                toolbarActions={
                  <>
                    {activeSchemas.size > 0 && (
                      <Button variant="outlined" size="small" onClick={resetSchemas} sx={resetBtnSx}>
                        선택 초기화
                      </Button>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => setActiveDbId(null)}
                      sx={{ p: 0.5, color: '#9ca3af', '&:hover': { color: '#374151', bgcolor: '#f3f4f6' } }}
                    >
                      <CloseIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </>
                }
                sx={gridSx}
              />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default WizardStep1;
