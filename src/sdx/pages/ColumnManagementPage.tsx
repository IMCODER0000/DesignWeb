import { useState, useEffect } from 'react'
import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, IconButton,
  Menu, MenuItem, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material'
import { DataGrid, GridPagination, GridFooterContainer } from '@mui/x-data-grid'
import type { GridColDef, GridSlotProps } from '@mui/x-data-grid'

declare module '@mui/x-data-grid' {
  interface FooterPropsOverrides {
    onRefresh?: () => void
    refreshDisabled?: boolean
  }
}

import FilterListIcon        from '@mui/icons-material/FilterList'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import DeleteOutlineIcon     from '@mui/icons-material/DeleteOutline'
import EditNoteIcon          from '@mui/icons-material/EditNote'
import RefreshIcon           from '@mui/icons-material/Refresh'
import '../styles/columManagement.css'
import {columnApi} from "../api/columnApi.ts";

// ── Types ──────────────────────────────────────────────────────
interface RowData {
  id:       string
  instNm:   string
  objId:    string
  objNm:    string
  colId:    string
  excldRsn: string
}

// ── 커스텀 푸터 ─────────────────────────────────────────────────
const CustomFooter = ({ onRefresh, refreshDisabled }: GridSlotProps['footer']) => (
  <GridFooterContainer>
    <Tooltip title="새로고침">
      <span>
      <IconButton size="small" onClick={onRefresh} disabled={refreshDisabled} sx={{ ml: 1 }}>
        <RefreshIcon fontSize="small" />
      </IconButton>
    </span>
    </Tooltip>
    <GridPagination />
  </GridFooterContainer>
)

// ── 컬럼 정의 ──────────────────────────────────────────────────
const COLUMNS: GridColDef[] = [
  { field: 'instNm',    headerName: '인스턴스명', flex: 1, align: 'center', headerAlign: 'center' },
  { field: 'objNm',       headerName: '테이블명',   flex: 1, align: 'center', headerAlign: 'center' },
  { field: 'colId',      headerName: '컬럼명',     flex: 1, align: 'center', headerAlign: 'center' },
  {
    field: 'excldRsn', headerName: '제외사유',   flex: 2, headerAlign: 'center',
    renderCell: ({ value }) => (
      <Typography fontSize={13} color={value ? 'error.main' : 'text.disabled'}>
        {value || '-'}
      </Typography>
    ),
  },
]

// ── Main ───────────────────────────────────────────────────────
export default function ColumnManagementPage() {
  const [totalCount, setTotalCount]               = useState(0);
  const [rows, setRows]                           = useState<RowData[]>([])
  const [loading, setLoading]                     = useState(false)
  const [paginationModel, setPaginationModel]     = useState({ page: 0, pageSize: 50 })
  const [checkedIds, setCheckedIds]               = useState<string[]>([])
  const [filterConfirmOpen, setFilterConfirmOpen] = useState(false)
  const [reasonDialogOpen, setReasonDialogOpen]   = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [reasonText, setReasonText]               = useState('')
  const [excludeAnchor, setExcludeAnchor]         = useState<null | HTMLElement>(null)

  const hasChecked   = checkedIds.length > 0
  const checkedRows  = rows.filter(r => checkedIds.includes(r.id))
  const instancePath = hasChecked
    ? [...new Set(checkedRows.map(r => r.instNm))].join(' > ')
    : '-'

  const fetchList = async () => {
    setLoading(true)
    try {
      const { list, totalCount:total } = await columnApi.list({
        page:  paginationModel.page,
        limit: paginationModel.pageSize,
      });
      setRows(list)
      setTotalCount(total);
    } catch (err) {
      console.error('컬럼 목록 조회 실패', err)
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchList() }, [paginationModel.page, paginationModel.pageSize])

  const applyFilter = () => {
    setRows(prev => prev.map(r => checkedIds.includes(r.id) ? { ...r, excldReason: '00조건에 의한 제외' } : r))
    setFilterConfirmOpen(false)
    setCheckedIds([])
  }

  const saveReason = async () => {
    try {
      await columnApi.saveList(
        checkedRows.map(row => ({
          instNm:   row.instNm,
          objId:    row.objId,
          objNm:    row.objNm,
          colId:    row.colId,
          excldRsn: reasonText,
        }))
      )
      await fetchList()
    } catch (err) {
      console.error('컬럼 제외사유 저장 실패', err)
    }
    setReasonDialogOpen(false)
    setCheckedIds([])
  }

  const deleteReason = async () => {
    try {
      await columnApi.deletList(
        checkedRows.map(row => ({
          objId:    row.objId,
          colId:    row.colId
        }))
      )
      await fetchList()
    } catch (err) {
      console.error('컬럼 제외사유 삭제 실패', err)
    }
    setCheckedIds([])
    setDeleteConfirmOpen(false)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: '#f0f2f5' }}>

      {/* Top Bar */}
      <Paper elevation={1} square
        sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography fontSize={13} color="text.secondary">
          {hasChecked ? `${checkedIds.length}건 선택됨` : ''}
        </Typography>
        <Stack direction="row" gap={1}>

          {/* 제외필터적용 */}
          <Button size="small" variant="contained" startIcon={<FilterListIcon />}
            disabled={!hasChecked} onClick={() => setFilterConfirmOpen(true)}
            sx={{ bgcolor: '#5c6bc0', '&:hover': { bgcolor: '#3949ab' } }}>
            제외필터적용
          </Button>

          {/* 제외 드롭다운 */}
          <Button size="small" variant="contained" color="error"
            disabled={!hasChecked} endIcon={<KeyboardArrowDownIcon />}
            onClick={e => setExcludeAnchor(e.currentTarget)}>
            제외
          </Button>
          <Menu anchorEl={excludeAnchor} open={Boolean(excludeAnchor)}
            onClose={() => setExcludeAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <MenuItem onClick={() => { setExcludeAnchor(null); setReasonText(''); setReasonDialogOpen(true) }}>
              <Stack direction="row" alignItems="center" gap={1}>
                <EditNoteIcon fontSize="small" /><span>등록</span>
              </Stack>
            </MenuItem>
            <MenuItem onClick={() => { setExcludeAnchor(null); setDeleteConfirmOpen(true) }} sx={{ color: 'error.main' }}>
              <Stack direction="row" alignItems="center" gap={1}>
                <DeleteOutlineIcon fontSize="small" /><span>삭제</span>
              </Stack>
            </MenuItem>
          </Menu>
        </Stack>
      </Paper>

      {/* Grid */}
      <Box sx={{ flex: 1, p: 2, overflow: 'auto' }}>
        <Paper elevation={1}>
          <Typography variant="subtitle1" fontWeight={700}
            sx={{ px: 2, py: 1.5, borderBottom: '1px solid #eee' }}>
            검출대상 목록 조회
          </Typography>
          <DataGrid
            rows={rows}
            columns={COLUMNS}
            getRowId={row => row.id}
            checkboxSelection
            disableColumnMenu
            disableRowSelectionOnClick
            loading={loading}
            rowCount={totalCount}
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[25, 50, 100]}
            autoHeight
            slots={{ footer: CustomFooter }}
            slotProps={{ footer: { onRefresh: fetchList, refreshDisabled: loading } }}
            rowSelectionModel={{ type: 'include', ids: new Set(checkedIds) }}
            onRowSelectionModelChange={model => {
              if (model.type === 'exclude') {
                const excludedIds = new Set(model.ids)
                setCheckedIds(rows.map(r => r.id).filter(id => !excludedIds.has(id)))
              } else {
                setCheckedIds(Array.from(model.ids) as string[])
              }
            }}
            sx={{
              border: 'none',
              '& .MuiDataGrid-columnHeaders': { bgcolor: '#f5f5f5' },
              '& .MuiDataGrid-cell:focus': { outline: 'none' },
              '& .MuiDataGrid-cell:focus-within': { outline: 'none' },
            }}
          />
        </Paper>
      </Box>

      {/* 제외필터적용 확인 */}
      <Dialog open={filterConfirmOpen} onClose={() => setFilterConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700 }}>제외필터 적용</DialogTitle>
        <DialogContent>
          <DialogContentText fontSize={13} sx={{ lineHeight: 1.8 }}>
            <strong>{instancePath}</strong> 경로에 지정해 놓은<br />
            인스턴스의 제외필터가 적용됩니다.<br />
            계속하시겠습니까?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button size="small" color="inherit" onClick={() => setFilterConfirmOpen(false)}>취소</Button>
          <Button size="small" variant="contained" onClick={applyFilter}>확인</Button>
        </DialogActions>
      </Dialog>

      {/* 제외사유 등록 팝업 */}
      <Dialog open={reasonDialogOpen} onClose={() => setReasonDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700 }}>제외 사유</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth multiline rows={4}
            placeholder="제외 사유를 입력하세요."
            value={reasonText}
            onChange={e => setReasonText(e.target.value)}
            sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button size="small" color="inherit" onClick={() => setReasonDialogOpen(false)}>취소</Button>
          <Button size="small" variant="contained" onClick={saveReason}>저장</Button>
        </DialogActions>
      </Dialog>

      {/* 제외사유 삭제 확인 */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700 }}>제외사유 삭제</DialogTitle>
        <DialogContent>
          <DialogContentText fontSize={13}>제외사유를 삭제합니다. 계속하시겠습니까?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button size="small" color="inherit" onClick={() => setDeleteConfirmOpen(false)}>취소</Button>
          <Button size="small" variant="contained" color="error" onClick={deleteReason}>삭제</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}