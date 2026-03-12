import { useState } from "react";
import type { CSSProperties } from "react";

// ── Types ─────────────────────────────────────────────────────
export interface FieldOption {
  label: string;
  value: string;
}

export interface DateRangeValue {
  from: string;
  to: string;
}

export type FieldType = "text" | "select" | "date" | "dateRange" | "checkbox" | "autocomplete";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  options?: FieldOption[];
  placeholder?: string;
  defaultValue?: string | boolean | DateRangeValue;
  gridProps?: { md?: number };
}

// ── 내부 컴포넌트 ─────────────────────────────────────────────
function TextField({ label, value, onChange, placeholder, fullWidth }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; fullWidth?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: fullWidth ? "100%" : undefined }}>
      <label style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{label}</label>
      <input
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14, outline: "none" }}
      />
    </div>
  );
}

function Select({ label, value, onChange, options = [], fullWidth }: {
  label: string; value: string; onChange: (v: string) => void;
  options?: FieldOption[]; fullWidth?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: fullWidth ? "100%" : undefined }}>
      <label style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{label}</label>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14, background: "white" }}
      >
        <option value="">전체</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function DateField({ label, value, onChange, fullWidth }: {
  label: string; value: string; onChange: (v: string) => void; fullWidth?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: fullWidth ? "100%" : undefined }}>
      <label style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{label}</label>
      <input
        type="date"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14 }}
      />
    </div>
  );
}

function CheckboxField({ label, value, onChange }: {
  label: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 20 }}>
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 16, height: 16 }}
      />
      <label style={{ fontSize: 14, color: "#333" }}>{label}</label>
    </div>
  );
}

function DateRangeField({ label, value, onChange, fullWidth }: {
  label: string; value: DateRangeValue; onChange: (v: DateRangeValue) => void; fullWidth?: boolean;
}) {
  const from = value?.from ?? "";
  const to   = value?.to   ?? "";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: fullWidth ? "100%" : undefined }}>
      <label style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{label}</label>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input type="date" value={from} onChange={(e) => onChange({ from: e.target.value, to })}
          style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14, flex: 1 }} />
        <span style={{ color: "#999" }}>~</span>
        <input type="date" value={to} onChange={(e) => onChange({ from, to: e.target.value })}
          style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14, flex: 1 }} />
      </div>
    </div>
  );
}

function Autocomplete({ label, value, onChange, options = [], fullWidth }: {
  label: string; value: string; onChange: (v: string) => void;
  options?: FieldOption[]; fullWidth?: boolean;
}) {
  const listId = `ac-${label}`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: fullWidth ? "100%" : undefined }}>
      <label style={{ fontSize: 12, color: "#666", fontWeight: 500 }}>{label}</label>
      <input
        list={listId}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 4, fontSize: 14, outline: "none" }}
      />
      <datalist id={listId}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </datalist>
    </div>
  );
}

// ── 핵심: 공통 검색 폼 컴포넌트 ──────────────────────────────
interface SearchFormProps {
  fields: FieldConfig[];
  onSearch: (values: Record<string, any>) => void;
  onReset?: (values: Record<string, any>) => void;
}

export function SearchForm({ fields, onSearch, onReset }: SearchFormProps) {
  const buildInitial = (fs: FieldConfig[]) =>
    fs.reduce<Record<string, any>>((acc, f) => {
      acc[f.name] = f.defaultValue ?? (f.type === "checkbox" ? false : f.type === "dateRange" ? { from: "", to: "" } : "");
      return acc;
    }, {});

  const [values, setValues] = useState<Record<string, any>>(() => buildInitial(fields));

  const handleChange = (name: string, val: any) =>
    setValues((prev) => ({ ...prev, [name]: val }));

  const handleReset = () => {
    const reset = buildInitial(fields);
    setValues(reset);
    onReset?.(reset);
  };

  const renderField = (field: FieldConfig) => {
    const { name, label, type, options, placeholder } = field;
    const value  = values[name];
    const change = (v: any) => handleChange(name, v);

    switch (type) {
      case "text":         return <TextField     label={label} value={value}  onChange={change} placeholder={placeholder} fullWidth />;
      case "select":       return <Select        label={label} value={value}  onChange={change} options={options} fullWidth />;
      case "date":         return <DateField     label={label} value={value}  onChange={change} fullWidth />;
      case "dateRange":    return <DateRangeField label={label} value={value} onChange={change} fullWidth />;
      case "checkbox":     return <CheckboxField  label={label} value={value} onChange={change} />;
      case "autocomplete": return <Autocomplete  label={label} value={value}  onChange={change} options={options} fullWidth />;
      default:             return null;
    }
  };

  const getColStyle = (gridProps: { md?: number } = {}): CSSProperties => {
    const md = gridProps.md ?? 3;
    return {
      flex: `0 0 ${(md / 12) * 100}%`,
      maxWidth: `${(md / 12) * 100}%`,
      padding: "0 8px",
      boxSizing: "border-box",
    };
  };

  return (
    <div style={{ background: "#f9fafb", border: "1px solid #e0e0e0", borderRadius: 8, padding: "20px 16px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", margin: "0 -8px", gap: "16px 0" }}>
        {fields.map((field) => (
          <div key={field.name} style={getColStyle(field.gridProps)}>
            {renderField(field)}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
        <button onClick={handleReset}
          style={{ padding: "8px 20px", border: "1px solid #ccc", borderRadius: 4, background: "white", cursor: "pointer", fontSize: 14 }}>
          초기화
        </button>
        <button onClick={() => onSearch(values)}
          style={{ padding: "8px 20px", border: "none", borderRadius: 4, background: "#1976d2", color: "white", cursor: "pointer", fontSize: 14 }}>
          조회
        </button>
      </div>
    </div>
  );
}

// ── 사용 예시 (demo) ──────────────────────────────────────────
const DB_OPTIONS: FieldOption[] = [
  { label: "Oracle", value: "oracle" },
  { label: "PostgreSQL", value: "postgresql" },
  { label: "DB2", value: "db2" },
  { label: "MySQL", value: "mysql" },
];

const STATUS_OPTIONS: FieldOption[] = [
  { label: "활성", value: "active" },
  { label: "비활성", value: "inactive" },
  { label: "대기", value: "pending" },
];

const PAGE_CONFIGS: Record<string, FieldConfig[]> = {
  "데이터베이스 관리": [
    { name: "dbName",   label: "DB명",          type: "text",     placeholder: "DB명 입력", gridProps: { md: 3 } },
    { name: "dbType",   label: "DB 유형",        type: "select",   options: DB_OPTIONS,      gridProps: { md: 3 } },
    { name: "status",   label: "상태",           type: "select",   options: STATUS_OPTIONS,  gridProps: { md: 3 } },
    { name: "isActive", label: "활성 DB만 표시", type: "checkbox",                           gridProps: { md: 3 } },
  ],
  "데이터 품질 진단": [
    { name: "tableName", label: "테이블명", type: "text",      placeholder: "테이블명 입력", gridProps: { md: 4 } },
    { name: "diagDate",  label: "진단일자", type: "dateRange",                               gridProps: { md: 5 } },
    { name: "dbType",    label: "DB 유형",  type: "select",    options: DB_OPTIONS,          gridProps: { md: 3 } },
  ],
  "감사 로그": [
    { name: "userId",     label: "사용자 ID", type: "text",   gridProps: { md: 3 } },
    { name: "logDate",    label: "로그 일자", type: "dateRange", gridProps: { md: 6 } },
    { name: "actionType", label: "작업 유형", type: "select",
      options: [{ label: "INSERT", value: "I" }, { label: "UPDATE", value: "U" }, { label: "DELETE", value: "D" }],
      gridProps: { md: 3 } },
  ],
};

export default function App() {
  const [page, setPage]     = useState("데이터베이스 관리");
  const [result, setResult] = useState<Record<string, any> | null>(null);

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 16, color: "#1976d2" }}>공통 SearchForm 컴포넌트 데모</h2>

      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {Object.keys(PAGE_CONFIGS).map((p) => (
          <button key={p} onClick={() => { setPage(p); setResult(null); }}
            style={{ padding: "8px 16px", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 13,
              background: page === p ? "#1976d2" : "#e0e0e0", color: page === p ? "white" : "#333" }}>
            {p}
          </button>
        ))}
      </div>

      <SearchForm
        key={page}
        fields={PAGE_CONFIGS[page]}
        onSearch={(v) => setResult(v)}
        onReset={() => setResult(null)}
      />

      {result && (
        <div style={{ marginTop: 20, background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#388e3c", marginBottom: 8 }}>조회 파라미터</div>
          <pre style={{ margin: 0, fontSize: 13, color: "#333" }}>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
