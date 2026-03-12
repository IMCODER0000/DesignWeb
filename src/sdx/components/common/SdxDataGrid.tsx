import React, { useState, useEffect } from 'react'
import { DataGrid } from '@mui/x-data-grid'
import { koKR } from '@mui/x-data-grid/locales'
import type { GridColDef, GridRowIdGetter, GridValidRowModel } from '@mui/x-data-grid'
import { Box, IconButton, Menu, MenuItem, Paper, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import SdxPaging from './SdxPaging'

// ── Row Action ─────────────────────────────────────────────────
export interface RowAction<R> {
  label: string
  icon?: React.ReactNode
  color?: string
  onClick: (row: R) => void
}

// ── Props ──────────────────────────────────────────────────────
export interface SdxDataGridProps<R extends GridValidRowModel> {
  rows: R[]
  columns: GridColDef<R>[]
  getRowId?: GridRowIdGetter<R>
  loading?: boolean
  totalCount?: number
  paginationModel?: { page: number; pageSize: number }
  onPaginationModelChange?: (model: { page: number; pageSize: number }) => void
  pageSizeOptions?: number[]
  paginationResetKey?: number   // 값 변경 시 page를 0으로 리셋 (검색 조건 변경 등)
  hidePagination?: boolean      // 페이징 숨김처리 여부
  checkboxSelection?: boolean
  gridName?: string
  toolbarActions?: React.ReactNode
  checkedIds?: string[]
  onCheckedIdsChange?: (ids: string[]) => void
  onRowClick?: (row: R) => void
  selectedId?: string | null
  onRefresh?: () => void
  rowActions?: RowAction<R>[]
  sx?: SxProps<Theme>
}

// ── Component ──────────────────────────────────────────────────
export default function SdxDataGrid<R extends GridValidRowModel>({
  rows,
  columns,
  getRowId,
  loading,
  totalCount,
  paginationModel,
  onPaginationModelChange,
  pageSizeOptions = [25, 50, 100], // 페이지사이즈 옵션
  paginationResetKey,
  hidePagination = false,
  checkboxSelection = false,
  checkedIds = [],
  onCheckedIdsChange,
  onRowClick,
  selectedId,
  onRefresh,
  rowActions,
  gridName,
  toolbarActions,
  sx,
}: SdxDataGridProps<R>) {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [menuRow, setMenuRow]       = useState<R | null>(null)

  const isControlled = paginationModel !== undefined
  const [internalPagination, setInternalPagination] = useState({ page: 0, pageSize: pageSizeOptions[0] })

  // 비제어 모드: 마운트 시 초기 pagination 값을 부모에 알려줌
  useEffect(() => {
    if (!isControlled) onPaginationModelChange?.(internalPagination)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // paginationResetKey 변경 시 page를 0으로 리셋
  useEffect(() => {
    if (paginationResetKey === undefined) return
    if (isControlled) return
    setInternalPagination(p => ({ ...p, page: 0 }))
  }, [paginationResetKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const activePagination = isControlled
    ? (!pageSizeOptions.includes(paginationModel!.pageSize) ? { ...paginationModel!, pageSize: pageSizeOptions[0] } : paginationModel!)
    : internalPagination

  const handlePaginationChange = (model: { page: number; pageSize: number }) => {
    if (!isControlled) setInternalPagination(model)
    onPaginationModelChange?.(model)
  }

  const openMenu = (e: React.MouseEvent<HTMLElement>, row: R) => {
    e.stopPropagation()
    setMenuAnchor(e.currentTarget)
    setMenuRow(row)
  }
  const closeMenu = () => { setMenuAnchor(null); setMenuRow(null) }

  const resolveId = (row: R): string =>
    getRowId ? String(getRowId(row)) : String((row as Record<string, unknown>).id)

  const actionsColumn: GridColDef<R> = {
    field: '__actions__',
    headerName: '',
    width: 52,
    sortable: false,
    renderCell: ({ row }) => (
      <IconButton size="small" onClick={(e) => openMenu(e, row as R)} sx={{ color: '#9ca3af' }}>
        <MoreVertIcon sx={{ fontSize: 16 }} />
      </IconButton>
    ),
  }

  const finalColumns = rowActions?.length ? [...columns, actionsColumn] : columns

  return (
    <Paper elevation={1}>
      {/* ── 툴바 (gridName 또는 toolbarActions 있을 때만 렌더) ── */}
      {(gridName || toolbarActions) && (
        <Box sx={{
          px: 2, py: 1.5,
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          {gridName && (
            <Typography variant="subtitle1" fontWeight={700} fontSize={14}>
              {gridName}
            </Typography>
          )}
          {toolbarActions && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', ml: 'auto' }}>
              {toolbarActions}
            </Box>
          )}
        </Box>
      )}

      {/* ── DataGrid ─────────────────────────────────────────── */}
      <DataGrid
        rows={rows}
        columns={finalColumns}
        density="compact"
        getRowId={getRowId}
        checkboxSelection={checkboxSelection}
        disableColumnMenu
        disableRowSelectionOnClick
        loading={loading}
        rowCount={totalCount ?? rows.length}
        paginationMode={!hidePagination && totalCount !== undefined ? 'server' : 'client'}
        paginationModel={!hidePagination ? activePagination : undefined}
        localeText={koKR.components.MuiDataGrid.defaultProps.localeText}
        onPaginationModelChange={
          !hidePagination
            ? (model) => handlePaginationChange({ page: model.page, pageSize: model.pageSize })
            : undefined
        }
        pageSizeOptions={pageSizeOptions}
        autoHeight
        slots={{ footer: SdxPaging }}
        slotProps={{ footer: { onRefresh, refreshDisabled: loading, hidePagination } }}
        rowSelectionModel={
          checkboxSelection ? { type: 'include', ids: new Set(checkedIds) } : undefined
        }
        onRowSelectionModelChange={
          checkboxSelection && onCheckedIdsChange
            ? (model) => {
                if (model.type === 'exclude') {
                  const excludedIds = new Set(model.ids)
                  onCheckedIdsChange(rows.map(resolveId).filter(id => !excludedIds.has(id)))
                } else {
                  onCheckedIdsChange(Array.from(model.ids) as string[])
                }
              }
            : undefined
        }
        onRowClick={onRowClick ? (params) => onRowClick(params.row as R) : undefined}
        getRowClassName={(params) =>
          String(params.id) === selectedId ? 'sdx-grid-row-selected' : ''
        }
        sx={{
          border: 'none',
          fontSize: '13px',
          '& .MuiDataGrid-columnHeaders':         { borderBottom: '3px solid #d1d5db' },
          '& .MuiDataGrid-scrollbarFiller':       { backgroundColor: '#e5e7eb !important' },
          '& .MuiDataGrid-columnHeaderTitle':     { fontWeight: 600, fontSize: '13px', color: '#1f2937' },
          '& .MuiDataGrid-columnSeparator':       { display: 'none' },
          '& .MuiDataGrid-columnHeader:focus':        { outline: 'none' },
          '& .MuiDataGrid-columnHeader:focus-within': { outline: 'none' },
          '& .MuiDataGrid-cell':              { borderBottom: '1px solid #f3f4f6', fontSize: '13px', color: '#374151' },
          '& .MuiDataGrid-cell:focus':        { outline: 'none' },
          '& .MuiDataGrid-cell:focus-within': { outline: 'none' },
          '& .MuiDataGrid-row':               { cursor: onRowClick ? 'pointer' : 'default' },
          '& .MuiDataGrid-row:hover':         { bgcolor: '#f9fafb' },
          '& .sdx-grid-row-selected':         { bgcolor: '#eff6ff !important' },
          '& .sdx-grid-row-selected:hover':   { bgcolor: '#dbeafe !important' },
          '& .MuiDataGrid-withBorderColor':   { borderColor: '#fafbfc' },
          ...sx,
        }}
      />

      {/* ── Row Action Menu ──────────────────────────────────── */}
      {!!rowActions?.length && (
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={closeMenu}
          PaperProps={{ sx: { minWidth: 120, borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.12)' } }}
        >
          {rowActions.map((action) => (
            <MenuItem
              key={action.label}
              onClick={() => { if (menuRow) action.onClick(menuRow); closeMenu() }}
              sx={{ fontSize: '13px', gap: 1.5, py: 1, color: action.color }}
            >
              {action.icon}
              {action.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Paper>
  )
}