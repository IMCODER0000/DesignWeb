import * as React from "react";

interface ExcludeFilterProps {
    excludeChips: Record<string, Set<string>>
    dataLenMin: number
    dataLenMax: number
    dispatch: React.Dispatch<any>
}

const DATA_TYPES = ['INT', 'DATE', 'BLOB', 'BOOLEAN', 'FLOAT']
const SYS_COLS = ['id', 'created_at', 'updated_at', 'is_deleted']

function ExcludeFilter({ excludeChips, dataLenMin, dataLenMax, dispatch }: ExcludeFilterProps) {
    return (
        <div className="sdx-wiz-exclude">
            <h4>🚫 제외 필터</h4>
            <div className="sdx-wiz-exclude-row">
                <label>데이터타입 제외</label>
                <div className="chips">
                    {DATA_TYPES.map(dt => (
                        <span
                            key={dt}
                            className={`sdx-wiz-chip${excludeChips.dataType?.has(dt) ? ' active' : ''}`}
                            onClick={() => dispatch({ type: 'TOGGLE_EXCLUDE_CHIP', category: 'dataType', chip: dt })}
                        >{dt}</span>
                    ))}
                </div>
            </div>
            <div className="sdx-wiz-exclude-row">
                <label>시스템 컬럼</label>
                <div className="chips">
                    {SYS_COLS.map(sc => (
                        <span
                            key={sc}
                            className={`sdx-wiz-chip${excludeChips.sysCol?.has(sc) ? ' active' : ''}`}
                            onClick={() => dispatch({ type: 'TOGGLE_EXCLUDE_CHIP', category: 'sysCol', chip: sc })}
                        >{sc}</span>
                    ))}
                </div>
            </div>
            <div className="sdx-wiz-exclude-row">
                <label>데이터 길이</label>
                <div className="sdx-wiz-range-input">
                    최소 <input
                        type="number"
                        value={dataLenMin}
                        min={1}
                        onChange={e => dispatch({ type: 'SET_DATA_LEN', min: Number(e.target.value) })}
                    /> ~ 최대 <input
                        type="number"
                        value={dataLenMax}
                        min={1}
                        onChange={e => dispatch({ type: 'SET_DATA_LEN', max: Number(e.target.value) })}
                    /> 자리
                </div>
            </div>
        </div>
    )
}

export default ExcludeFilter