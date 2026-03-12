import { useState } from 'react'
import type { PatternGroup } from '../../../data/patterns'
import * as React from "react";

interface PatternSelectorProps {
    groups: PatternGroup[]
    selectedPatterns: Set<string>
    dispatch: React.Dispatch<any>
}

function PatternSelector({ groups, selectedPatterns, dispatch }: PatternSelectorProps) {
    const [collapsed, setCollapsed] = useState<Set<number>>(new Set())

    const toggleGroup = (idx: number) => {
        setCollapsed(prev => {
            const next = new Set(prev)
            if (next.has(idx)) next.delete(idx)
            else next.add(idx)
            return next
        })
    }

    return (
        <div>
            {groups.map((g, gi) => (
                <div key={g.group} className="sdx-wiz-pattern-group">
                    <div className="sdx-wiz-pattern-header" onClick={() => toggleGroup(gi)}>
                        <span className={`badge ${g.groupClass}`}>{g.group}</span>
                        <span style={{ fontSize: 11, color: '#718096', marginLeft: 'auto' }}>{g.law}</span>
                    </div>
                    {!collapsed.has(gi) && (
                        <div className="sdx-wiz-pattern-items">
                            {g.items.map(p => (
                                <div key={p.id} className="sdx-wiz-pattern-row">
                                    <input
                                        type="checkbox"
                                        checked={selectedPatterns.has(p.id)}
                                        onChange={() => dispatch({ type: 'TOGGLE_PATTERN', patternId: p.id })}
                                    />
                                    <span style={{ fontWeight: 500 }}>{p.name}</span>
                                    <span className="sdx-wiz-pattern-regex">{p.regex}</span>
                                    <span className="sdx-wiz-pattern-verify">✅ {p.verify}</span>
                                    <span
                                        className="sdx-wiz-info-icon"
                                        title={`${g.law}: ${p.name} 검출 패턴`}
                                        onClick={e => {
                                            e.stopPropagation()
                                            dispatch({ type: 'SHOW_TOAST', msg: `ⓘ ${p.name}: ${p.verify}을 통해 정확도를 높입니다.` })
                                        }}
                                    >ⓘ</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}

export default PatternSelector