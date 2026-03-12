import { useEffect } from 'react'

interface ToastProps {
    message: string
    type?: 'success' | 'warning'
    duration?: number
    onClose: () => void
}

function Toast({ message, type = 'success', duration = 3000, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, duration)
        return () => clearTimeout(timer)
    }, [duration, onClose])

    const bg = type === 'warning' ? '#dd6b20' : '#38a169'

    return (
        <div className="sdx-wiz-toast show" style={{ background: bg }}>
            {message}
        </div>
    )
}

export default Toast