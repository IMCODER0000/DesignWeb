import { useReducer, useCallback } from 'react'
import { DATABASES } from '../data/databases'
import { PATTERNS, INITIAL_RESULTS } from '../data/patterns'
import type { ResultRecord } from '../data/patterns'
import StepIndicator from '../components/wizard/StepIndicator'
import TargetSelection from '../components/wizard/step1/TargetSelection'
import RuleConfig from '../components/wizard/step2/RuleConfig'
import ExecutionConfig from '../components/wizard/step3/ExecutionConfig'
import ResultView from '../components/wizard/step4/ResultView'
import ExecutionMonitor from '../components/wizard/ExecutionMonitor'
import ConfirmDialog from '../components/wizard/ConfirmDialog'
import PresetDialog from '../components/wizard/PresetDialog'
import Toast from '../components/Toast.tsx'
import '../styles/wizard.css'

/* ── 상태 타입 ── */
export type ExecMode = 'now' | 'scheduled' | 'recurring'
type Phase = 'wizard' | 'monitor'

export interface WizardState {
    step: number
    maxReached: number
    phase: Phase
    /* Step 1 */
    selectedDBs: Set<string>            // db.id
    selectedTables: Set<string>         // "dbId::tableName"
    useReplica: boolean
    dbSearch: string
    expandedDBs: Set<string>
    /* Step 2 */
    selectedPatterns: Set<string>       // pattern id
    excludeChips: Record<string, Set<string>>  // category → active chips
    dataLenMin: number
    dataLenMax: number
    /* Step 3 */
    execMode: ExecMode
    sampling: number
    timeout: number
    concurrency: number
    notifications: { complete: boolean; critical: boolean; popup: boolean }
    scheduledDate: string
    scheduledTime: string
    recurringFreq: string
    recurringDays: Set<string>
    recurringTime: string
    incrementalScan: boolean
    endCondition: string
    /* Step 4 */
    results: ResultRecord[]
    /* Dialogs */
    showConfirm: boolean
    showPreset: boolean
    /* Toast */
    toast: string
}

/* ── 액션 타입 ── */
type Action =
    | { type: 'GO_STEP'; step: number }
    | { type: 'NEXT_STEP' }
    | { type: 'PREV_STEP' }
    | { type: 'START_MONITOR' }
    | { type: 'SCAN_COMPLETE' }
    | { type: 'TOGGLE_DB'; dbId: string }
    | { type: 'TOGGLE_TABLE'; dbId: string; tableName: string }
    | { type: 'SET_REPLICA'; value: boolean }
    | { type: 'SET_DB_SEARCH'; value: string }
    | { type: 'TOGGLE_EXPAND_DB'; dbId: string }
    | { type: 'TOGGLE_PATTERN'; patternId: string }
    | { type: 'SELECT_RECOMMENDED' }
    | { type: 'SELECT_ALL_PATTERNS' }
    | { type: 'CLEAR_PATTERNS' }
    | { type: 'TOGGLE_EXCLUDE_CHIP'; category: string; chip: string }
    | { type: 'SET_DATA_LEN'; min?: number; max?: number }
    | { type: 'SET_EXEC_MODE'; mode: ExecMode }
    | { type: 'SET_SAMPLING'; value: number }
    | { type: 'SET_TIMEOUT'; value: number }
    | { type: 'SET_CONCURRENCY'; value: number }
    | { type: 'SET_NOTIFICATION'; key: 'complete' | 'critical' | 'popup'; value: boolean }
    | { type: 'SET_SCHEDULED_DATE'; value: string }
    | { type: 'SET_SCHEDULED_TIME'; value: string }
    | { type: 'SET_RECURRING_FREQ'; value: string }
    | { type: 'TOGGLE_RECURRING_DAY'; day: string }
    | { type: 'SET_RECURRING_TIME'; value: string }
    | { type: 'SET_INCREMENTAL'; value: boolean }
    | { type: 'SET_END_CONDITION'; value: string }
    | { type: 'APPROVE_ROW'; index: number }
    | { type: 'BULK_APPROVE'; indices: number[] }
    | { type: 'SHOW_CONFIRM'; value: boolean }
    | { type: 'SHOW_PRESET'; value: boolean }
    | { type: 'SHOW_TOAST'; msg: string }
    | { type: 'HIDE_TOAST' }

/* ── 초기 상태 ── */
const initialState: WizardState = {
    step: 1,
    maxReached: 1,
    phase: 'wizard',
    selectedDBs: new Set(),
    selectedTables: new Set(),
    useReplica: true,
    dbSearch: '',
    expandedDBs: new Set(),
    selectedPatterns: new Set(),
    excludeChips: {
        dataType: new Set(['INT', 'DATE']),
        sysCol: new Set(['id', 'created_at', 'updated_at']),
    },
    dataLenMin: 3,
    dataLenMax: 50,
    execMode: 'now',
    sampling: 80,
    timeout: 30,
    concurrency: 3,
    notifications: { complete: true, critical: true, popup: false },
    scheduledDate: '2026-02-11',
    scheduledTime: '02:00',
    recurringFreq: 'weekly',
    recurringDays: new Set(['금', '일']),
    recurringTime: '02:00',
    incrementalScan: true,
    endCondition: '무기한 반복',
    results: INITIAL_RESULTS.map(r => ({ ...r })),
    showConfirm: false,
    showPreset: false,
    toast: '',
}

/* ── 리듀서 ── */
function reducer(state: WizardState, action: Action): WizardState {
    switch (action.type) {
        case 'GO_STEP':
            if (action.step > state.maxReached) return state
            return { ...state, step: action.step, phase: 'wizard' }

        case 'NEXT_STEP':
            if (state.step >= 4) return state
            return {
                ...state,
                step: state.step + 1,
                maxReached: Math.max(state.maxReached, state.step + 1),
            }

        case 'PREV_STEP':
            if (state.step <= 1) return state
            return { ...state, step: state.step - 1 }

        case 'START_MONITOR':
            return { ...state, phase: 'monitor', showConfirm: false }

        case 'SCAN_COMPLETE':
            return { ...state, phase: 'wizard', step: 4, maxReached: 4 }

        case 'TOGGLE_DB': {
            const next = new Set(state.selectedDBs)
            const nextT = new Set(state.selectedTables)
            const db = DATABASES.find(d => d.id === action.dbId)
            if (!db) return state
            if (next.has(action.dbId)) {
                next.delete(action.dbId)
                db.tables.forEach(t => nextT.delete(`${action.dbId}::${t.name}`))
            } else {
                next.add(action.dbId)
                db.tables.forEach(t => nextT.add(`${action.dbId}::${t.name}`))
            }
            return { ...state, selectedDBs: next, selectedTables: nextT }
        }

        case 'TOGGLE_TABLE': {
            const nextT = new Set(state.selectedTables)
            const key = `${action.dbId}::${action.tableName}`
            if (nextT.has(key)) nextT.delete(key)
            else nextT.add(key)
            // DB 레벨 체크 동기화
            const nextD = new Set(state.selectedDBs)
            const db = DATABASES.find(d => d.id === action.dbId)
            if (db) {
                const allSelected = db.tables.every(t => nextT.has(`${action.dbId}::${t.name}`))
                if (allSelected) nextD.add(action.dbId)
                else nextD.delete(action.dbId)
            }
            return { ...state, selectedDBs: nextD, selectedTables: nextT }
        }

        case 'SET_REPLICA':
            return { ...state, useReplica: action.value }

        case 'SET_DB_SEARCH':
            return { ...state, dbSearch: action.value }

        case 'TOGGLE_EXPAND_DB': {
            const next = new Set(state.expandedDBs)
            if (next.has(action.dbId)) next.delete(action.dbId)
            else next.add(action.dbId)
            return { ...state, expandedDBs: next }
        }

        case 'TOGGLE_PATTERN': {
            const next = new Set(state.selectedPatterns)
            if (next.has(action.patternId)) next.delete(action.patternId)
            else next.add(action.patternId)
            return { ...state, selectedPatterns: next }
        }

        case 'SELECT_RECOMMENDED': {
            const next = new Set<string>()
            PATTERNS.forEach(g => g.items.forEach(p => { if (p.rec) next.add(p.id) }))
            return { ...state, selectedPatterns: next }
        }

        case 'SELECT_ALL_PATTERNS': {
            const next = new Set<string>()
            PATTERNS.forEach(g => g.items.forEach(p => next.add(p.id)))
            return { ...state, selectedPatterns: next }
        }

        case 'CLEAR_PATTERNS':
            return { ...state, selectedPatterns: new Set() }

        case 'TOGGLE_EXCLUDE_CHIP': {
            const nextChips = { ...state.excludeChips }
            const cat = new Set(nextChips[action.category] || [])
            if (cat.has(action.chip)) cat.delete(action.chip)
            else cat.add(action.chip)
            nextChips[action.category] = cat
            return { ...state, excludeChips: nextChips }
        }

        case 'SET_DATA_LEN':
            return {
                ...state,
                dataLenMin: action.min ?? state.dataLenMin,
                dataLenMax: action.max ?? state.dataLenMax,
            }

        case 'SET_EXEC_MODE':
            return { ...state, execMode: action.mode }

        case 'SET_SAMPLING':
            return { ...state, sampling: action.value }

        case 'SET_TIMEOUT':
            return { ...state, timeout: action.value }

        case 'SET_CONCURRENCY':
            return { ...state, concurrency: action.value }

        case 'SET_NOTIFICATION':
            return { ...state, notifications: { ...state.notifications, [action.key]: action.value } }

        case 'SET_SCHEDULED_DATE':
            return { ...state, scheduledDate: action.value }

        case 'SET_SCHEDULED_TIME':
            return { ...state, scheduledTime: action.value }

        case 'SET_RECURRING_FREQ':
            return { ...state, recurringFreq: action.value }

        case 'TOGGLE_RECURRING_DAY': {
            const next = new Set(state.recurringDays)
            if (next.has(action.day)) next.delete(action.day)
            else next.add(action.day)
            return { ...state, recurringDays: next }
        }

        case 'SET_RECURRING_TIME':
            return { ...state, recurringTime: action.value }

        case 'SET_INCREMENTAL':
            return { ...state, incrementalScan: action.value }

        case 'SET_END_CONDITION':
            return { ...state, endCondition: action.value }

        case 'APPROVE_ROW': {
            const results = state.results.map((r, i) =>
                i === action.index ? { ...r, status: 'approved' as const } : r
            )
            return { ...state, results }
        }

        case 'BULK_APPROVE': {
            const idxSet = new Set(action.indices)
            const results = state.results.map((r, i) =>
                idxSet.has(i) && r.status === 'pending' ? { ...r, status: 'approved' as const } : r
            )
            return { ...state, results }
        }

        case 'SHOW_CONFIRM':
            return { ...state, showConfirm: action.value }

        case 'SHOW_PRESET':
            return { ...state, showPreset: action.value }

        case 'SHOW_TOAST':
            return { ...state, toast: action.msg }

        case 'HIDE_TOAST':
            return { ...state, toast: '' }

        default:
            return state
    }
}

/* ── 컴포넌트 ── */
function WizardPage() {
    const [state, dispatch] = useReducer(reducer, initialState)

    /* 선택 요약 계산 */
    const selectionSummary = useCallback(() => {
        const dbCount = state.selectedDBs.size
        const tableCount = state.selectedTables.size
        const colCount = Array.from(state.selectedTables).reduce((sum, key) => {
            const [dbId, tblName] = key.split('::')
            const db = DATABASES.find(d => d.id === dbId)
            const tbl = db?.tables.find(t => t.name === tblName)
            return sum + (tbl?.cols ?? 0)
        }, 0)
        return { dbCount, tableCount, colCount }
    }, [state.selectedDBs, state.selectedTables])

    /* 확인 다이얼로그 요약 정보 */
    const confirmInfo = useCallback(() => {
        const dbNames = DATABASES
            .filter(d => state.selectedDBs.has(d.id))
            .map(d => d.name)
        const summary = selectionSummary()
        return {
            dbNames: dbNames.join(', ') || '-',
            useReplica: state.useReplica,
            tables: summary.tableCount,
            cols: summary.colCount,
            patterns: state.selectedPatterns.size,
            mode: state.execMode === 'now' ? '즉시 실행' : state.execMode === 'scheduled' ? '예약 실행' : '반복 실행',
            sampling: state.sampling,
        }
    }, [state.selectedDBs, state.useReplica, state.selectedPatterns.size, state.execMode, state.sampling, selectionSummary])

    /* Step 이동 (유효성 검사 포함) */
    const handleNext = useCallback(() => {
        if (state.step === 1 && state.selectedTables.size === 0) {
            dispatch({ type: 'SHOW_TOAST', msg: '⚠️ 최소 1개 이상의 테이블을 선택해주세요' })
            return
        }
        if (state.step === 2 && state.selectedPatterns.size === 0) {
            dispatch({ type: 'SHOW_TOAST', msg: '⚠️ 최소 1개 이상의 패턴을 선택해주세요' })
            return
        }
        dispatch({ type: 'NEXT_STEP' })
    }, [state.step, state.selectedTables.size, state.selectedPatterns.size])

    return (
        <div className="sdx-wiz-content">
            <StepIndicator step={state.step} maxReached={state.maxReached} onGoStep={n => dispatch({ type: 'GO_STEP', step: n })} />

            <div className="sdx-wiz-main">
                {state.phase === 'wizard' && state.step === 1 && (
                    <TargetSelection state={state} dispatch={dispatch} summary={selectionSummary()} onNext={handleNext} />
                )}
                {state.phase === 'wizard' && state.step === 2 && (
                    <RuleConfig state={state} dispatch={dispatch} onNext={handleNext} onPrev={() => dispatch({ type: 'PREV_STEP' })} />
                )}
                {state.phase === 'wizard' && state.step === 3 && (
                    <ExecutionConfig
                        state={state}
                        dispatch={dispatch}
                        onPrev={() => dispatch({ type: 'PREV_STEP' })}
                        onExecute={() => dispatch({ type: 'SHOW_CONFIRM', value: true })}
                    />
                )}
                {state.phase === 'monitor' && (
                    <ExecutionMonitor
                        onComplete={() => dispatch({ type: 'SCAN_COMPLETE' })}
                        onStop={() => dispatch({ type: 'SCAN_COMPLETE' })}
                        dispatch={dispatch}
                    />
                )}
                {state.phase === 'wizard' && state.step === 4 && (
                    <ResultView
                        results={state.results}
                        dispatch={dispatch}
                    />
                )}
            </div>

            {state.showConfirm && (
                <ConfirmDialog
                    info={confirmInfo()}
                    onConfirm={() => dispatch({ type: 'START_MONITOR' })}
                    onCancel={() => dispatch({ type: 'SHOW_CONFIRM', value: false })}
                />
            )}

            {state.showPreset && (
                <PresetDialog
                    dispatch={dispatch}
                    onClose={() => dispatch({ type: 'SHOW_PRESET', value: false })}
                />
            )}

            {state.toast && (
                <Toast message={state.toast} onClose={() => dispatch({ type: 'HIDE_TOAST' })} />
            )}
        </div>
    )
}

export default WizardPage