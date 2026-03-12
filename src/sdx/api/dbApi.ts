import http from './http'
import { EP } from './endpoints'
import type { DbRow, FormState } from '../components/criteria/DbRegistrationDrawer'

// ── Request 타입 ───────────────────────────────────────────────
export interface DbSaveRequest {
  id?:          string
  dbmsId?:      string
  svrId?:       string
  instId?:      string
  dbId?:        string
  instNm:       string
  userName:     string
  passWd:       string
  replicaYn:    'Y' | 'N'
  clonDbmsId?:  string
  clonSvrId?:   string
  clonInstId?:  string
  clonDbId?:    string
  clonUserName?: string
  clonPassWd?:  string
}

// ── API ────────────────────────────────────────────────────────
export interface DbDeleteRequest {
  dbmsId: string;
}

// export interface ConnTestResponse {
//   success: boolean;
//   message?: string;
// }

// ── API 함수 ───────────────────────────────────────────────────
export const dbApi = {
  list: async (params: { showAll: boolean; page: number; limit: number; instNm?: string; replicaYn?: string; }): Promise<{ list: DbRow[]; totalCount: number }> => {
    const { data } = await http.post(
      EP.DB.LIST,
      { showAll: params.showAll, instNm: params.instNm, replicaYn: params.replicaYn },
      { params: { page: params.page + 1, limit: params.limit } },
    )
    return { list: data.data, totalCount: data.total ?? 0 }
  },

  allList: async (): Promise<DbRow[]> => {
    const { data } = await http.post(
      EP.DB.LIST,
      { showAll: true },
      { params: { page: 1, limit: 9999 } },
    )
    return data.data ?? []
  },

  save: (id: string | null, form: FormState) => {
    const body: DbSaveRequest = {
      id:       id ?? undefined,
      dbmsId:   id ?? undefined,
      svrId:    form.svrId,
      instId:   form.instId,
      dbId:     form.dbId,
      instNm:   form.db,
      userName: form.userName,
      passWd:   form.password,
      replicaYn: form.useReplica ? 'Y' : 'N',
      ...(form.useReplica && {
        clonDbmsId:   form.clonDbmsId,
        clonSvrId:    form.svrId,
        clonInstId:   form.instId,
        clonDbId:     form.dbId,
        clonUserName: form.clonUserName,
        clonPassWd:   form.clonPassWd,
      }),
    }
    return http.post(EP.DB.SAVE, body)
  },

  /** DB 삭제 */
  delete: (list: DbDeleteRequest[]) =>
    http.post(EP.DB.DELETE, { dbList: list }),

  connTest: (instNm: string, userId: string, password: string) =>
    http.post(EP.DB.CONN_TEST, { instNm, userId, password }),
}
