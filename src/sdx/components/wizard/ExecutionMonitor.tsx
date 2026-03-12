import { useState, useEffect, useRef, useCallback } from 'react'
import { SCAN_TABLES, SCAN_LOGS } from '../../data/patterns'

interface ExecutionMonitorProps {
    onComplete: () => void
    onStop: () => void
    dispatch: React.Dispatch<any>
}

interface TableStatus {
    name: string
    status: 'waiting' | 'scanning' | 'done'
    progress: number
    found: number
}

function ExecutionMonitor({ onComplete, onStop, dispatch }: ExecutionMonitorProps) {
    const [progress, setProgress] = useState(0)
    const [elapsed, setElapsed] = useState(0)
    const [tables, setTables] = useState<TableStatus[]>(
        SCAN_TABLES.map(t => ({ name: t.name, status: 'waiting', progress: 0, found: 0 }))
    )
    const [logs, setLogs] = useState<string[]>([])
    const [paused, setPaused] = useState(false)

    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const logIdxRef = useRef(0)
    const progressRef = useRef(0)
    const logAreaRef = useRef<HTMLDivElement>(null)

    const tick = useCallback(() => {
        setElapsed(prev => prev + 1)

        progressRef.current = Math.min(100, progressRef.current + Math.random() * 5 + 2)
        const p = progressRef.current
        setProgress(Math.floor(p))

        // 테이블 상태 업데이트
        const doneTbls = Math.floor(p / 100 * SCAN_TABLES.length)
        setTables(SCAN_TABLES.map((t, i) => {
            if (i < doneTbls) return { name: t.name, status: 'done', progress: 100, found: Math.floor(Math.random() * 200 + 10) }
            if (i === doneTbls) return { name: t.name, status: 'scanning', progress: Math.floor((p % 20) * 5), found: Math.floor(Math.random() * 50) }
            return { name: t.name, status: 'waiting', progress: 0, found: 0 }
        }))

        // 로그 추가
        if (logIdxRef.current < SCAN_LOGS.length && Math.random() > 0.5) {
            const now = new Date()
            const ts = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0')
            const logMsg = `[${ts}] ${SCAN_LOGS[logIdxRef.current]}`
            setLogs(prev => [...prev, logMsg])
            logIdxRef.current++
        }

        // 완료 체크
        if (p >= 100) {
            if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
            setTimeout(onComplete, 1000)
        }
    }, [onComplete])

    useEffect(() => {
        intervalRef.current = setInterval(tick, 400)
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [tick])

    useEffect(() => {
        if (logAreaRef.current) {
            logAreaRef.current.scrollTop = logAreaRef.current.scrollHeight
        }
    }, [logs])

    const handlePause = () => {
        if (paused) {
            intervalRef.current = setInterval(tick, 400)
            setPaused(false)
            dispatch({ type: 'SHOW_TOAST', msg: '▶ 스캔이 재개되었습니다' })
        } else {
            if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
            setPaused(true)
            dispatch({ type: 'SHOW_TOAST', msg: '⏸ 스캔이 일시정지되었습니다' })
        }
    }

    const handleStop = () => {
        if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
        dispatch({ type: 'SHOW_TOAST', msg: '⏹ 스캔이 중지되었습니다. 이미 검출된 결과를 표시합니다.' })
        onStop()
    }

    const est = progress < 100
        ? `예상 잔여: ${Math.ceil((100 - progress) / 7)}초`
        : '완료!'

    return (
        <div className="sdx-wiz-panel active">
            <div className="sdx-wiz-panel-title">
                <div className="icon" style={{ background: '#BEE3F8', color: '#2b6cb0' }}>🔄</div>
                검출 진행 중
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{progress}%</span>
                <span style={{ fontSize: 12, color: '#718096' }}>경과: {elapsed}초</span>
                <span style={{ fontSize: 12, color: '#718096', marginLeft: 'auto' }}>{est}</span>
            </div>
            <div className="sdx-wiz-progress-bar">
                <div className="sdx-wiz-progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <table className="sdx-wiz-monitor-table">
                <thead><tr><th>테이블</th><th>상태</th><th>진행률</th><th>검출건수</th></tr></thead>
                <tbody>
                    {tables.map(t => (
                        <tr key={t.name}>
                            <td>{t.name}</td>
                            <td>
                                {t.status === 'done' && <span style={{ color: '#38a169', fontWeight: 600 }}>✅ 완료</span>}
                                {t.status === 'scanning' && <span style={{ color: '#2E86C1', fontWeight: 600 }}>🔄 진행중</span>}
                                {t.status === 'waiting' && <span>⏳ 대기</span>}
                            </td>
                            <td>{t.progress}%</td>
                            <td>{t.found}건</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="sdx-wiz-log-area" ref={logAreaRef}>
                {logs.map((log, i) => (
                    <div key={i} className="log-line">
                        <span className="log-time">{log.substring(0, 10)}</span>
                        {log.substring(10)}
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
                <button className="sdx-wiz-btn sdx-wiz-btn-secondary" onClick={handlePause}>
                    {paused ? '▶ 재개' : '⏸ 일시정지'}
                </button>
                <button className="sdx-wiz-btn sdx-wiz-btn-danger" onClick={handleStop}>⏹ 중지</button>
            </div>
        </div>
    )
}

export default ExecutionMonitor