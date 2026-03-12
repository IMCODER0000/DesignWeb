import http from './http'
import { EP } from './endpoints'

// ── Request 타입 ───────────────────────────────────────────────
export interface ColumnRequest {
  instNm?:    string
  objId:       string
  objNm?:       string
  colId:      string
  excldRsn?: string
}

// ── API ────────────────────────────────────────────────────────
export const columnApi = {
  list: async (params: { page: number; limit: number }) => {
    const { data } = await http.post(
      EP.COLUMN.LIST,
      {},
      { params: { page: params.page + 1, limit: params.limit } },
    )
    return { list: data.data, totalCount: data.total ?? 0 }
  },

  saveList: async (list: ColumnRequest[]) =>
    await http.post(EP.COLUMN.SAVE, { colList: list }),

  deletList: (list: ColumnRequest[]) =>
    http.post(EP.COLUMN.DELETE, { colList: list }),
}