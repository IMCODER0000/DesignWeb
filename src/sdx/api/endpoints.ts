export const EP = {
  DB: {
    LIST:      '/managements/db-detect/list',
    SAVE:      '/managements/save',
    DELETE:    '/managements/delete',
    CONN_TEST: '/managements/conn-test',
  },
  COLUMN: {
    LIST:   '/managements/column/list',
    SAVE:   '/managements/column/save',
    DELETE: '/managements/column/delete',
  },
} as const
