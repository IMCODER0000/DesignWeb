import { useState, useEffect, useRef } from "react";
import {
  Box, Button, Badge, IconButton,
  FormControlLabel, Grid,
  TextField, Typography, Switch,
  Stack, Divider
} from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import SdxDataGrid from '../components/common/SdxDataGrid';
import SdxSearchPanel from '../components/common/SdxSearchPanel';
import AddIcon        from "@mui/icons-material/Add";
import DeleteIcon     from "@mui/icons-material/Delete";
import EditIcon       from "@mui/icons-material/Edit";
import FilterListIcon from "@mui/icons-material/FilterList";
import DbRegistrationDrawer from '../components/criteria/DbRegistrationDrawer';
import type { DbRow, FormState, ConnStatus } from '../components/criteria/DbRegistrationDrawer';
import { EMPTY_FORM } from '../data/dbData';
import { dbApi } from '../api/dbApi';
import type { DbDeleteRequest } from '../api/dbApi';
import '../styles/dbManagement.css';
import DbTypeIcon from '../components/DbTypeIcon';
import Autocomplete from '@mui/material/Autocomplete';

// ── 내부 컴포넌트 ──────────────────────────────────────────────
const YNChip = ({ v }: { v: string | null }) => {
  if (v !== 'Y') return null;
  return <Box className="sdx-db-detect-chip" component="span" />;
};

// ── 컬럼 정의 ──────────────────────────────────────────────────
const COLUMNS: GridColDef[] = [
  {
    field: 'dbType', width: 48, headerName: '', renderHeader: () => null,
    renderCell: ({ row }) => (
      <Stack direction="row" alignItems="center" justifyContent="center" sx={{ width: '100%', height: '100%' }}>
        <DbTypeIcon dbType={row.dbType ?? ''} size={16} />
      </Stack>
    ),
  },
  {
    field: 'instNm', headerName: '인스턴스명', flex: 1, headerAlign: 'center',
    renderCell: ({ row }) => (
      <Stack direction="row" alignItems="center" justifyContent="center" gap={1} sx={{ px: 1, width: '100%' }}>
        <span>{row.instNm}</span>
      </Stack>
    ),
  },
  { field: 'userName',    headerName: '사용자',        flex: 1, align: 'center', headerAlign: 'center' },
  {
    field: 'replicaYn', headerName: '복제DB등록여부', flex: 1, align: 'center', headerAlign: 'center',
    renderCell: ({ value }) => <YNChip v={value} />,
    sortable: false,
  },
  {
    field: 'configYn',  headerName: '설정여부',      flex: 1, align: 'center', headerAlign: 'center',
    renderCell: ({ value }) => <YNChip v={value} />,
    sortable: false,
  },
];

// ── Main ───────────────────────────────────────────────────────
export default function DbManagementPage() {
  const [totalCount, setTotalCount]       = useState(0);
  const [paginationResetKey, setPaginationResetKey] = useState(0);
  const paginationRef = useRef({ page: 0, pageSize: 0 });
  const isFirstRender = useRef(true);
  const [rows, setRows]               = useState<DbRow[]>([]);
  const [allInstances, setAllInstances] = useState<DbRow[]>([]);
  const [loading, setLoading]         = useState(false);
  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const [checkedIds, setCheckedIds]   = useState<string[]>([]);
  const [mode, setMode]               = useState<"insert" | "update" | null>(null);
  const [form, setForm]               = useState<FormState>(EMPTY_FORM);
  const [dirty, setDirty]             = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showAll, setShowAll]         = useState(false);
  const [searchForm, setSearchForm]     = useState({ instNm: '', replicaYn: '' });
  const [appliedSearch, setAppliedSearch] = useState({ instNm: '', replicaYn: '' });
  const [searchOpen, setSearchOpen]     = useState(false);
  const [connStatus, setConnStatus]               = useState<ConnStatus>("idle");
  const [replicaConnStatus, setReplicaConnStatus] = useState<ConnStatus>("idle");

  const open = mode !== null;
  const filterCount = [appliedSearch.instNm, appliedSearch.replicaYn].filter(Boolean).length;

  // ── 데이터 로드 ─────────────────────────────────────────────
  const fetchList = async (search?: { instNm: string; replicaYn: string }, pagination?: { page: number; pageSize: number }) => {
    const s = search ?? appliedSearch;
    const p = pagination ?? paginationRef.current;
    setLoading(true);
    try {
      const { list, totalCount:total } = await dbApi.list({
        showAll,
        page:  p.page,
        limit: p.pageSize,
        instNm:    s.instNm    || undefined,
        replicaYn: s.replicaYn || undefined,
      });
      setRows(list);
      setTotalCount(total);
    } catch (err) {
      console.error("DB 목록 조회 실패", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllInstances = async () => {
    try {
      const list = await dbApi.allList();
      setAllInstances(list);
    } catch (err) {
      console.error("전체 인스턴스 조회 실패", err);
    }
  };

  // 초기 마운트는 SdxDataGrid의 onPaginationModelChange 콜백이 fetch를 트리거함
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    fetchList(undefined, { ...paginationRef.current, page: 0 });
  }, [showAll]);
  useEffect(() => { fetchAllInstances(); }, []);

  // ── 이벤트 핸들러 ────────────────────────────────────────────
  const setF = (k: keyof FormState) => (v: string | boolean | number) => {
    setForm(p => ({ ...p, [k]: v }));
    setDirty(true);
  };

  const handleRowClick = (row: DbRow) => {
    setSelectedId(row.id);
    setMode("update");
    setDirty(false);
    setConnStatus("idle");
    setReplicaConnStatus("idle");
    setForm({
      db: row.instNm, userName: row.userName, password: "", svrId: row.svrId, instId: row.instId, dbId: row.dbId,
      useReplica:      row.replicaYn === "Y",
      clonDbmsId:       row.replicaYn === "Y" ? (row.clonInstNm ?? "") : "",
      clonUserName: row.replicaYn === "Y" ? (row.clonUserName ?? "") : "",
      clonPassWd: row.replicaYn === "Y" ? "••••••" : "",
    });
  };

  const handleInsert = () => {
    setSelectedId(null); setMode("insert");
    setDirty(false); setForm(EMPTY_FORM);
    setConnStatus("idle"); setReplicaConnStatus("idle");
  };

  const handleOverlayClose = () => {
    if (dirty) setConfirmOpen(true); else doClose();
  };

  const doClose = () => {
    setMode(null); setSelectedId(null); setForm(EMPTY_FORM);
    setDirty(false); setConfirmOpen(false);
    setConnStatus("idle"); setReplicaConnStatus("idle");
  };

  const handleSave = async () => {
    try {
      await dbApi.save(selectedId, form);
      await Promise.all([fetchList(), fetchAllInstances()]);
    } catch (err) {
      console.error("DB 저장 실패", err);
    }
    doClose();
  };

  const handleCheckedDelete = async () => {
    if (!confirm(`${checkedIds.length}건을 삭제하시겠습니까?`)) return;
    try {
      const deleteList: DbDeleteRequest[] = rows
        .filter(r => checkedIds.includes(r.id))
        .map(r => ({ dbmsId: r.dbmsId }));
      await dbApi.delete(deleteList);
      await Promise.all([fetchList(), fetchAllInstances()]);
    } catch (err) {
      console.error("DB 삭제 실패", err);
    }
    if (selectedId && checkedIds.includes(selectedId)) doClose();
    setCheckedIds([]);
  };

  const handleRowDelete = async (row: DbRow) => {
    if (!confirm(`'${row.instNm}'을(를) 삭제하시겠습니까?`)) return;
    try {
      await dbApi.delete([{ dbmsId: row.dbmsId }]);
      await Promise.all([fetchList(), fetchAllInstances()]);
    } catch (err) {
      console.error("DB 삭제 실패", err);
    }
    if (selectedId === row.id) doClose();
  };

  const handleConnTest = async (isReplica = false) => {
    const setter = isReplica ? setReplicaConnStatus : setConnStatus;
    setter("testing");
    try {
      const instNm   = isReplica ? form.clonDbmsId       : form.db;
      const UserName   = isReplica ? form.clonUserName   : form.userName;
      const password = isReplica ? form.clonPassWd : form.password;
      const { data } = await dbApi.connTest(instNm, UserName, password);
      setter(data.success ? "ok" : "fail");
    } catch {
      setter("fail");
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh", bgcolor: "#fafbfc" }}>

      {/* Body */}
      <Box sx={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>

        <SdxSearchPanel
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSearch={() => {
            const s = { ...searchForm };
            setAppliedSearch(s);
            setPaginationResetKey(k => k + 1);
            fetchList(s, { ...paginationRef.current, page: 0 });
            setSearchOpen(false);
          }}
          onReset={() => {
            const empty = { instNm: '', replicaYn: '' };
            setSearchForm(empty);
            setAppliedSearch(empty);
            fetchList(empty);
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid size={3}>
              <TextField size="small" fullWidth label="인스턴스명"
                value={searchForm.instNm}
                onChange={e => setSearchForm(p => ({ ...p, instNm: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter') { const s = { ...searchForm }; setAppliedSearch(s); fetchList(s); setSearchOpen(false); } }}
              />
            </Grid>
            <Grid size={3}>
              <Autocomplete
                size="small"
                options={['전체', 'Y', 'N']}
                value={searchForm.replicaYn || '전체'}
                onChange={(_, val) => setSearchForm(p => ({ ...p, replicaYn: val === '전체' ? '' : (val ?? '') }))}
                renderInput={(params) => (
                  <TextField {...params} label="복제DB설정여부"
                    onKeyDown={e => { if (e.key === 'Enter') { const s = { ...searchForm }; setAppliedSearch(s); fetchList(s); setSearchOpen(false); } }}
                  />
                )}
              />
            </Grid>
            <Grid size="auto">
              <FormControlLabel
                control={<Switch size="small" checked={showAll} onChange={e => setShowAll(e.target.checked)} />}
                label={<Typography fontSize={13}>전체 인스턴스</Typography>}
              />
            </Grid>
          </Grid>
        </SdxSearchPanel>

        {/* Grid */}
        <Box sx={{
          flex: 1, p: 2, overflow: "auto", position: 'relative',
          transition: "opacity .2s, filter .2s",
          opacity: open ? 0.4 : 1,
          pointerEvents: open ? "none" : "auto",
          filter: open ? "blur(1px)" : "none",
        }}>
          <SdxDataGrid
            rows={rows}
            // gridName="DB 목록 조회"
            // pageSizeOptions={[10, 20, 30]} // 페이지사이즈 옵션
            // hidePagination={true} // 페이징 사용여부
            toolbarActions={
              <>
                <IconButton
                  size="small"
                  onClick={() => setSearchOpen(p => !p)}
                  sx={{
                    border: '1px solid',
                    borderColor: filterCount > 0 ? '#3b82f6' : '#d1d5db',
                    borderRadius: 1,
                    color: filterCount > 0 ? '#3b82f6' : '#374151',
                  }}
                >
                  <Badge badgeContent={filterCount} color="primary" sx={{ '& .MuiBadge-badge': { fontSize: 10, minWidth: 16, height: 16 } }}>
                    <FilterListIcon fontSize="small" />
                  </Badge>
                </IconButton>
                <Divider orientation="vertical" variant="middle" flexItem
                />
                <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={handleInsert}
                  disabled={checkedIds.length > 0 || open}>
                  등록
                </Button>
                {!showAll && (
                  <Button variant="contained" size="small" color="error" startIcon={<DeleteIcon />}
                    disabled={checkedIds.length === 0} onClick={handleCheckedDelete}>
                    삭제{checkedIds.length > 0 ? ` (${checkedIds.length})` : ''}
                  </Button>
                )}
              </>
            }
            columns={COLUMNS}
            getRowId={(row) => row.id}
            loading={loading}
            totalCount={totalCount}
            paginationResetKey={paginationResetKey}
            onPaginationModelChange={(model) => { paginationRef.current = model; fetchList(undefined, model); }}
            checkboxSelection
            checkedIds={checkedIds}
            onCheckedIdsChange={setCheckedIds}
            onRowClick={handleRowClick}
            selectedId={selectedId}
            onRefresh={() => { fetchList(); fetchAllInstances(); }}
            rowActions={[
              { label: '수정', icon: <EditIcon sx={{ fontSize: 15 }} />, onClick: handleRowClick },
              { label: '삭제', icon: <DeleteIcon sx={{ fontSize: 15 }} />, color: '#ef4444', onClick: handleRowDelete },
            ]}
          />
        </Box>

        {/* Overlay */}
        {open && (
          <Box onClick={handleOverlayClose}
            sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.15)", zIndex: 10 }} />
        )}

        {/* 우측 등록/수정 drawer */}
        <DbRegistrationDrawer
          open={open}
          mode={mode}
          form={form}
          rows={rows}
          allInstances={allInstances}
          connStatus={connStatus}
          replicaConnStatus={replicaConnStatus}
          confirmOpen={confirmOpen}
          onFieldChange={setF}
          onConnTest={handleConnTest}
          onRequestClose={handleOverlayClose}
          onSave={handleSave}
          onConfirmCancel={() => setConfirmOpen(false)}
          onConfirmDiscard={doClose}
        />
      </Box>
    </Box>
  );
}