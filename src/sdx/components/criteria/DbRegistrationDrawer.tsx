import { useState, useEffect } from "react";
import {
  Box, Button, Chip, Drawer, Divider,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  FormControlLabel, IconButton, MenuItem,
  TextField, Typography, Stack, Switch,
} from "@mui/material";
import CloseIcon         from "@mui/icons-material/Close";
import WifiTetheringIcon from "@mui/icons-material/WifiTethering";
import DbTypeIcon from '../DbTypeIcon';

// ── Shared Types ───────────────────────────────────────────────
export interface DbRow {
  id: string;
  dbmsId: string;
  instNm: string;
  svrId:  string;
  instId: string;
  dbId:   string;
  dbType?: string;
  userName: string;
  clonUserName?: string;
  clonInstNm?: string;
  replicaYn: "Y" | "N";
  configYn:  "Y" | "N" | null;
}
export interface FormState {
  db: string; userName: string; password: string; svrId: string; instId: string; dbId: string;
  useReplica: boolean;
  clonDbmsId: string; clonUserName: string; clonPassWd: string;
}
export type ConnStatus = "idle" | "ok" | "fail" | "testing";

const PANEL_WIDTH = 600;

// ── 내부 컴포넌트 ──────────────────────────────────────────────
const ConnChip = ({ status }: { status: ConnStatus }) => {
  // TODO 엔진 호출 API 생성 필요
  if (status === "idle")    return null;
  if (status === "testing") return <Chip label="테스트 중..." size="small" color="default" sx={{ fontSize: 11 }} />;
  return <Chip label={status === "ok" ? "연결 성공" : "연결 실패"} size="small"
    color={status === "ok" ? "success" : "error"} sx={{ fontSize: 11 }} />;
};

const DbSelect = ({
  value, onChange, rows, required, error, helperText,
}: { value: string; onChange: (v: string) => void; rows: DbRow[]; required?: boolean; error?: boolean; helperText?: string }) => (
  <TextField fullWidth select size="small" label="DB" value={value}
    required={required} error={error} helperText={helperText}
    onChange={e => onChange(e.target.value)} sx={{ mb: 1.5 }}>
    <MenuItem value=""><em>선택하세요</em></MenuItem>
    {rows.map(r => (
      <MenuItem key={r.id} value={r.instNm}>
        <Stack direction="row" alignItems="center" gap={1}>
          <DbTypeIcon dbType={r.dbType ?? ''} size={16} />
          <span>{r.instNm}</span>
          <Chip label={r.configYn === "Y" ? "설정완료" : "미설정"} size="small"
            color={r.configYn === "Y" ? "success" : "default"}
            variant="outlined" sx={{ fontSize: 10, height: 18 }} />
        </Stack>
      </MenuItem>
    ))}
  </TextField>
);

const FormField = ({
  label, value, onChange, type = "text", required, error, helperText,
}: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; error?: boolean; helperText?: string }) => (
  <TextField fullWidth size="small" label={label} type={type}
    required={required} error={error} helperText={helperText}
    value={value} onChange={e => onChange(e.target.value)} sx={{ mb: 1.5 }} />
);

// const ExecOptionsSliders = ({
//   samplingRate, timeout, concurrentConns,
//   onSamplingRate, onTimeout, onConcurrentConns,
// }: {
//   samplingRate: number; timeout: number; concurrentConns: number;
//   onSamplingRate: (v: number) => void;
//   onTimeout: (v: number) => void;
//   onConcurrentConns: (v: number) => void;
// }) => (
//   <Accordion disableGutters elevation={0}
//     sx={{
//       mt: 1, mb: 0.5,
//       border: '1px solid #e0e0e0', borderRadius: '6px !important',
//       '&:before': { display: 'none' },
//       '& .MuiAccordionSummary-root': { minHeight: 40, px: 1.5 },
//       '& .MuiAccordionSummary-content': { my: 0.5, alignItems: 'center', gap: 1 },
//     }}>
//     <AccordionSummary expandIcon={<ExpandMoreIcon fontSize="small" />}>
//       <Typography fontSize={13} fontWeight={600} color="text.secondary">실행 옵션</Typography>
//       <Typography fontSize={12} color="text.disabled">
//         샘플링 {samplingRate}% · 타임아웃 {timeout}분 · 동시접속 {concurrentConns}개
//       </Typography>
//     </AccordionSummary>
//     <AccordionDetails sx={{ px: 1.5, pt: 0.5, pb: 1.5 }}>
//
//       {/* 샘플링 비율 */}
//       <Box sx={{ mb: 2 }}>
//         <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
//           <Typography fontSize={13}>샘플링 비율</Typography>
//           <Typography fontSize={13} fontWeight={700} color="primary.main">{samplingRate}%</Typography>
//         </Stack>
//         <Slider
//           value={samplingRate}
//           onChange={(_, v) => onSamplingRate(v as number)}
//           min={10} max={100} step={5} size="small"
//           sx={{ color: '#1976d2' }}
//         />
//         <Typography fontSize={11} color="warning.dark" sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
//           ⚠ 100%=전수검사, DB 부하가 걱정 된다면 비율을 낮추세요.
//         </Typography>
//       </Box>
//
//       {/* 타임아웃 */}
//       <Box sx={{ mb: 2 }}>
//         <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
//           <Typography fontSize={13}>타임아웃</Typography>
//           <Typography fontSize={13} fontWeight={700} color="primary.main">{timeout}분</Typography>
//         </Stack>
//         <Slider
//           value={timeout}
//           onChange={(_, v) => onTimeout(v as number)}
//           min={1} max={120} step={1} size="small"
//           sx={{ color: '#1976d2' }}
//         />
//       </Box>
//
//       {/* 동시 접속 수 */}
//       <Box>
//         <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
//           <Typography fontSize={13}>동시 접속 수</Typography>
//           <Typography fontSize={13} fontWeight={700} color="primary.main">{concurrentConns}개</Typography>
//         </Stack>
//         <Slider
//           value={concurrentConns}
//           onChange={(_, v) => onConcurrentConns(v as number)}
//           min={1} max={10} step={1} size="small"
//           sx={{ color: '#1976d2' }}
//         />
//       </Box>
//     </AccordionDetails>
//   </Accordion>
// );

// ── Props ──────────────────────────────────────────────────────
interface Props {
  open: boolean;
  mode: "insert" | "update" | null;
  form: FormState;
  rows: DbRow[];
  allInstances: DbRow[];
  connStatus: ConnStatus;
  replicaConnStatus: ConnStatus;
  confirmOpen: boolean;
  onFieldChange: (k: keyof FormState) => (v: string | boolean | number) => void;
  onConnTest: (isReplica?: boolean) => void;
  onRequestClose: () => void;
  onSave: () => void;
  onConfirmCancel: () => void;
  onConfirmDiscard: () => void;
}

interface Errors {
  db?: string; userName?: string; password?: string;
  clonDbmsId?: string; clonUserName?: string; clonPassWd?: string;
}
const MSG = "필수 항목입니다.";

// ── Main ───────────────────────────────────────────────────────
export default function DbRegistrationDrawer({
  open, mode, form, rows: _rows, allInstances,
  connStatus, replicaConnStatus,
  confirmOpen,
  onFieldChange, onConnTest,
  onRequestClose, onSave,
  onConfirmCancel, onConfirmDiscard,
}: Props) {
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => { if (!open) setErrors({}); }, [open]);

  const clearError = (k: keyof Errors) =>
    setErrors(p => ({ ...p, [k]: undefined }));

  const handleFieldChange = (k: keyof FormState) => (v: string | boolean | number) => {
    onFieldChange(k)(v);
    clearError(k as keyof Errors);
  };

  const handleSave = () => {
    const e: Errors = {};
    if (!form.db)       e.db = MSG;
    if (!form.userName)   e.userName = MSG;
    if (!form.password) e.password = MSG;
    if (form.useReplica) {
      if (!form.clonDbmsId)       e.clonDbmsId = MSG;
      if (!form.clonUserName)   e.clonUserName = MSG;
      if (!form.clonPassWd) e.clonPassWd = MSG;
    }
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSave();
  };

  return (
    <>
      {/* Floating Panel */}
      <Drawer anchor="right" open={open} onClose={onRequestClose} variant="persistent"
        sx={{
          width: open ? PANEL_WIDTH : 0, flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: PANEL_WIDTH, position: "absolute",
            top: 16, right: 16, bottom: 16, height: "auto",
            borderRadius: 2, boxShadow: 6, border: "1px solid #d0d7de",
          },
        }}>

        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between"
          sx={{ px: 2, py: 1.5, borderBottom: "1px solid #eee" }}>
          <Typography variant="subtitle1" fontWeight={700}>
            DB {mode === "insert" ? "등록" : "수정"}
          </Typography>
          <IconButton size="small" onClick={onRequestClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        {/* Panel Body */}
        <Box sx={{ flex: 1, overflowY: "auto", px: 2, py: 2 }}>

          {/* 복제DB 체크박스 */}
          <FormControlLabel
            control={<Switch size="small" checked={form.useReplica}
              onChange={e => onFieldChange("useReplica")(e.target.checked)} />}
            label={<Typography fontSize={13} fontWeight={600}>복제DB 설정</Typography>}
            sx={{ mb: 1.5 }}
          />

          {/* DB 등록 */}
          <Typography variant="caption" fontWeight={600} color="text.secondary"
            sx={{ mb: 1, display: "block" }}>DB 등록</Typography>

          <DbSelect required value={form.db} onChange={v => handleFieldChange("db")(v)} rows={allInstances}
            error={!!errors.db} helperText={errors.db} />
          <FormField required label="사용자" value={form.userName} onChange={v => handleFieldChange("userName")(v)}
            error={!!errors.userName} helperText={errors.userName} />
          <FormField required label="비밀번호" value={form.password} onChange={v => handleFieldChange("password")(v)} type="password"
            error={!!errors.password} helperText={errors.password} />
          <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 2 }}>
            <Button size="small" variant="outlined" startIcon={<WifiTetheringIcon />}
              onClick={() => onConnTest(false)}
              disabled={!form.userName || !form.password || connStatus === "testing"}>
              연결 테스트
            </Button>
            <ConnChip status={connStatus} />
          </Stack>

          {/*<ExecOptionsSliders*/}
          {/*  samplingRate={form.samplingRate}*/}
          {/*  timeout={form.timeout}*/}
          {/*  concurrentConns={form.concurrentConns}*/}
          {/*  onSamplingRate={v => handleFieldChange("samplingRate")(v)}*/}
          {/*  onTimeout={v => handleFieldChange("timeout")(v)}*/}
          {/*  onConcurrentConns={v => handleFieldChange("concurrentConns")(v)}*/}
          {/*/>*/}

          {/* 복제DB 등록 */}
          {form.useReplica && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" fontWeight={600} color="text.secondary"
                sx={{ mb: 1, display: "block" }}>복제 DB 등록</Typography>

              <DbSelect required value={form.clonDbmsId} onChange={v => handleFieldChange("clonDbmsId")(v)} rows={allInstances}
                error={!!errors.clonDbmsId} helperText={errors.clonDbmsId} />
              <FormField required label="사용자" value={form.clonUserName} onChange={v => handleFieldChange("clonUserName")(v)}
                error={!!errors.clonUserName} helperText={errors.clonUserName} />
              <FormField required label="비밀번호" value={form.clonPassWd} onChange={v => handleFieldChange("clonPassWd")(v)} type="password"
                error={!!errors.clonPassWd} helperText={errors.clonPassWd} />
              <Stack direction="row" alignItems="center" gap={1} sx={{ mb: 1 }}>
                <Button size="small" variant="outlined" startIcon={<WifiTetheringIcon />}
                  onClick={() => onConnTest(true)}
                  disabled={!form.clonUserName || !form.clonPassWd || replicaConnStatus === "testing"}>
                  연결 테스트
                </Button>
                <ConnChip status={replicaConnStatus} />
              </Stack>

              {/*<ExecOptionsSliders*/}
              {/*  samplingRate={form.clonSamplingRate}*/}
              {/*  timeout={form.clonTimeout}*/}
              {/*  concurrentConns={form.clonConcurrentConns}*/}
              {/*  onSamplingRate={v => handleFieldChange("clonSamplingRate")(v)}*/}
              {/*  onTimeout={v => handleFieldChange("clonTimeout")(v)}*/}
              {/*  onConcurrentConns={v => handleFieldChange("clonConcurrentConns")(v)}*/}
              {/*/>*/}
            </>
          )}
        </Box>

        {/* Footer */}
        <Stack direction="row" justifyContent="flex-end" gap={1}
          sx={{ px: 2, py: 1.5, borderTop: "1px solid #eee" }}>
          <Button variant="outlined" size="small" color="inherit" onClick={onRequestClose}>취소</Button>
          <Button variant="contained" size="small" onClick={handleSave}>저장</Button>
        </Stack>
      </Drawer>

      {/* 미저장 확인 다이얼로그 */}
      <Dialog open={confirmOpen} onClose={onConfirmCancel} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700 }}>저장되지 않은 변경사항</DialogTitle>
        <DialogContent>
          <DialogContentText fontSize={13}>
            저장되지 않은 변경사항이 있습니다. 닫으면 내용이 사라집니다. 계속하시겠습니까?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={onConfirmCancel}>계속 편집</Button>
          <Button size="small" color="error" onClick={onConfirmDiscard}>닫기</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}