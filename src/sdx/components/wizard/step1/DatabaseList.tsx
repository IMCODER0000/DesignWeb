import type { DatabaseInfo } from '../../../data/databases'
import DatabaseItem from './DatabaseItem'
import * as React from "react";

interface DatabaseListProps {
    databases: DatabaseInfo[]
    selectedDBs: Set<string>
    selectedTables: Set<string>
    expandedDBs: Set<string>
    dispatch: React.Dispatch<any>
}

function DatabaseList({ databases, selectedDBs, selectedTables, expandedDBs, dispatch }: DatabaseListProps) {
    return (
        <div className="sdx-wiz-db-list">
            {databases.map(db => (
                <DatabaseItem
                    key={db.id}
                    db={db}
                    isDbChecked={selectedDBs.has(db.id)}
                    selectedTables={selectedTables}
                    isExpanded={expandedDBs.has(db.id)}
                    dispatch={dispatch}
                />
            ))}
        </div>
    )
}

export default DatabaseList