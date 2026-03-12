import { GridFooterContainer, GridPagination, useGridApiContext, useGridSelector, gridRowCountSelector, type GridSlotProps } from '@mui/x-data-grid'
import { IconButton, Tooltip, Typography } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'

// Footer 슬롯 커스텀 props (전역 1회 선언)
declare module '@mui/x-data-grid' {
  interface FooterPropsOverrides {
    onRefresh?: () => void
    refreshDisabled?: boolean
    hidePagination?: boolean
  }
}

export default function SdxPaging({ onRefresh, refreshDisabled, hidePagination }: GridSlotProps['footer']) {
  const apiRef = useGridApiContext()
  const rowCount = useGridSelector(apiRef, gridRowCountSelector)

  return (
    <GridFooterContainer>
      {onRefresh && (
        <Tooltip title="새로고침">
          <span>
            <IconButton size="small" onClick={onRefresh} disabled={refreshDisabled} sx={{ ml: 1 }}>
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}
      {hidePagination ? (
        <Typography fontSize={13} color="#6b7280" sx={{ ml: 'auto', mr: 2 }}>
          총 {rowCount.toLocaleString()}건
        </Typography>
      ) : (
        <GridPagination />
      )}
    </GridFooterContainer>
  )
}
