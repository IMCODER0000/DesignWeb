/* ============================================
   SDX 검출DB 데이터
   ============================================ */
import type { FormState } from '../components/criteria/DbRegistrationDrawer';

export const EMPTY_FORM: FormState = {
  db: "", userName: "", password: "", svrId: "", instId: "", dbId: "",
  useReplica: false,
  clonDbmsId: "", clonUserName: "", clonPassWd: "",
};