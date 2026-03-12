import type { DatabaseInfo } from '../../../data/databases'
import * as React from "react";

interface DatabaseItemProps {
    db: DatabaseInfo
    isDbChecked: boolean
    selectedTables: Set<string>
    isExpanded: boolean
    dispatch: React.Dispatch<any>
}

function DatabaseItem({ db, isDbChecked, selectedTables, isExpanded, dispatch }: DatabaseItemProps) {
    const iconLabel = db.type.split(' ')[0].substring(0, 3).toUpperCase()

    return (
        <div className="sdx-wiz-db-item">
            <div className="sdx-wiz-db-header" onClick={() => dispatch({ type: 'TOGGLE_EXPAND_DB', dbId: db.id })}>
                <input
                    type="checkbox"
                    checked={isDbChecked}
                    onClick={e => e.stopPropagation()}
                    onChange={() => dispatch({ type: 'TOGGLE_DB', dbId: db.id })}
                />
                <div className={`sdx-wiz-db-icon ${db.icon}`}>{iconLabel}</div>
                <div>
                    <div className="sdx-wiz-db-name">{db.name}</div>
                    <div style={{ fontSize: 11, color: '#718096' }}>{db.type} | {db.ip}</div>
                </div>
                <div className="sdx-wiz-db-meta">{db.tables.length}개 테이블</div>
                <span className="sdx-wiz-toggle-btn">{isExpanded ? '▼' : '▶'}</span>
            </div>

            {isExpanded && (
                <div className="sdx-wiz-db-tables open">
                    {db.tables.map(t => {
                        const key = `${db.id}::${t.name}`
                        return (
                            <div key={t.name} className="sdx-wiz-table-row">
                                <input
                                    type="checkbox"
                                    checked={selectedTables.has(key)}
                                    onChange={() => dispatch({ type: 'TOGGLE_TABLE', dbId: db.id, tableName: t.name })}
                                />
                                <span>📄 {t.name}</span>
                                {t.suspect && (
                                    <span className="sdx-wiz-suspect" title={t.suspectReason || ''}>⚠️ 민감 의심</span>
                                )}
                                <span className="sdx-wiz-col-count">{t.cols}개 컬럼</span>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default DatabaseItem