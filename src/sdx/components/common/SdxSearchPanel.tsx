import { Box, Button, IconButton, Paper, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import RestartAltIcon from '@mui/icons-material/RestartAlt'

interface SdxSearchPanelProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  onSearch?: () => void
  onReset?: () => void
  title?: string
}

export default function SdxSearchPanel({
  open,
  onClose,
  children,
  onSearch,
  onReset,
  title = '검색조건',
}: SdxSearchPanelProps) {
  return (
    <>
      {/* ── 백드롭 ─────────────────────────────────────────────── */}
      <Box
        onClick={onClose}
        sx={{
          position: 'fixed', inset: 0, zIndex: 100,
          bgcolor: 'rgba(0,0,0,0.15)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
      />

      {/* ── 드로어 패널 ────────────────────────────────────────── */}
      <Paper
        elevation={4}
        onClick={e => e.stopPropagation()}
        sx={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 101,
          borderRadius: '12px 12px 0 0',
          transform: open ? 'translateY(0)' : 'translateY(110%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          maxHeight: '80%',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* 헤더 */}
        <Box sx={{
          px: 2.5, py: 1.5, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid #e5e7eb', bgcolor: '#f9fafb',
          borderRadius: '0',
        }}>
          <Typography fontSize={13} fontWeight={600} color="#374151">
            {title}
          </Typography>
          <IconButton size="small" onClick={onClose} sx={{ color: '#9ca3af' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* 검색 필드 */}
        <Box sx={{ px: 2.5, pt: 2, pb: 1.5, overflowY: 'auto', flex: 1 }}>
          {children}
        </Box>

        {/* 버튼 */}
        <Box sx={{
          px: 2.5, py: 1.5, flexShrink: 0,
          borderTop: '1px solid #f3f4f6',
          display: 'flex', justifyContent: 'flex-end', gap: 1,
        }}>
          {onReset && (
            <Button
              size="small" variant="outlined"
              startIcon={<RestartAltIcon fontSize="small" />}
              onClick={onReset}
              sx={{
                fontSize: '13px', textTransform: 'none',
                borderColor: '#d1d5db', color: '#6b7280',
                '&:hover': { borderColor: '#9ca3af', bgcolor: '#f9fafb' },
              }}
            >
              초기화
            </Button>
          )}
          {onSearch && (
            <Button
              size="small" variant="contained"
              startIcon={<SearchIcon fontSize="small" />}
              onClick={onSearch}
              sx={{
                fontSize: '13px', textTransform: 'none', fontWeight: 600,
                bgcolor: '#3b82f6', '&:hover': { bgcolor: '#2563eb' },
              }}
            >
              검색
            </Button>
          )}
        </Box>
      </Paper>
    </>
  )
}