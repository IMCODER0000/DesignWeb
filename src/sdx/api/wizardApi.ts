import axios from 'axios';

const basePath = (window.contextPath || '').replace(/\/$/, '') + '/api/v1/sdx';



// ── Wizard DB API ──────────────────────────────────────────────
export interface WizardDbItem {
    dbId:            string;
    instId:          string;
    svrId:           string;
    dbNm:            string;
    instNm:          string;
    dbType:          string;  // 4자리 코드 ('0001', '0011', ...)
    metaConnAcctId?: string;
}

export const wizardApi = {
    /** 전체 DB 목록 (db_type별 상위 N개) */
    dbList: async (limit = 5): Promise<WizardDbItem[]> => {
        const { data } = await axios.get(
            `${basePath}/wizard/db/list`,
            { params: { page: 1, limit } }
        );
        return data.data ?? [];
    },


};