import type { SimpleIcon } from 'simple-icons';
import {
  siPostgresql, siMysql, siMariadb, siMongodb,
  siApachecassandra, siSnowflake, siDatabricks,
  siGooglebigquery, siGooglecloud,
  siSap, siTeradata,
  siApachehive, siApachehbase,
  siAlibabacloud,
} from 'simple-icons';

export interface DbTypeInfo {
  label:     string;
  icon?:     SimpleIcon;   // simple-icons 브랜드 로고
  color?:    string;       // 이니셜 칩 배경색 (icon 없을 때)
  initials?: string;       // 칩 텍스트 (기본: label 앞 3자)
}

export const DB_TYPE_MAP: Record<string, DbTypeInfo> = {
  '0000': { label: 'NONE',             color: '#9e9e9e', initials: 'N/A' },
  '0001': { label: 'Oracle',           color: '#F80000', initials: 'ORA' },
  '0002': { label: 'DB2 OS/390',       color: '#052FAD', initials: 'DB2' },
  '0003': { label: 'DB2 UDB',          color: '#052FAD', initials: 'DB2' },
  '0004': { label: 'Sybase ASE',       color: '#0070c0', initials: 'SYB' },
  '0005': { label: 'Sybase ASIQ',      color: '#0070c0', initials: 'IQ'  },
  '0006': { label: 'MS SQL Server',    color: '#CC2927', initials: 'SQL' },
  '0007': { label: '기타',             color: '#78909c', initials: 'ETC' },
  '0008': { label: 'Informix',         color: '#052FAD', initials: 'IFX' },
  '0009': { label: 'Teradata',         icon: siTeradata },
  '0010': { label: 'Altibase',         color: '#003087', initials: 'ALT' },
  '0011': { label: 'MySQL',            icon: siMysql },
  '0012': { label: 'CUBRID',           color: '#e84c4c', initials: 'CUB' },
  '0013': { label: 'Tibero',           color: '#005bac', initials: 'TIB' },
  '0014': { label: 'PostgreSQL',       icon: siPostgresql },
  '0015': { label: 'Hive',             icon: siApachehive },
  '0016': { label: 'PPAS',             color: '#336791', initials: 'PPS' },
  '0017': { label: 'Greenplum',        color: '#00b140', initials: 'GP'  },
  '0018': { label: 'Netezza',          color: '#052FAD', initials: 'NTZ' },
  '0019': { label: 'SAP HANA',         icon: siSap },
  '0020': { label: 'GBase',            color: '#c8102e', initials: 'GB'  },
  '0021': { label: 'MariaDB',          icon: siMariadb },
  '0022': { label: 'Redshift',         color: '#8C4FFF', initials: 'RS'  },
  '0023': { label: 'Impala',           color: '#f5a623', initials: 'IMP' },
  '0024': { label: 'Vertica',          color: '#00457c', initials: 'VTC' },
  '0025': { label: 'OceanBase',        color: '#1677ff', initials: 'OCN' },
  '0026': { label: 'IRIS',             color: '#5b2d8e', initials: 'IRS' },
  '0027': { label: 'HBase',            icon: siApachehbase },
  '0028': { label: 'BigQuery',         icon: siGooglebigquery },
  '0029': { label: 'Synapse',          color: '#0089D6', initials: 'SYN' },
  '0030': { label: 'S3 Athena',        color: '#FF9900', initials: 'ATH' },
  '0031': { label: 'MaxCompute',       icon: siAlibabacloud, initials: 'MC'  },
  '0033': { label: 'SQreamDB',         color: '#7b2fff', initials: 'SQR' },
  '0034': { label: 'Snowflake',        icon: siSnowflake },
  '0035': { label: 'Yellowbrick',      color: '#f5c400', initials: 'YB'  },
  '0036': { label: 'Databricks',       icon: siDatabricks },
  '0037': { label: 'DB2 AS/400',       color: '#052FAD', initials: 'AS4' },
  '0401': { label: 'Cassandra',        icon: siApachecassandra },
  '0402': { label: 'MongoDB',          icon: siMongodb },
  '0403': { label: 'DynamoDB',         color: '#4053D6', initials: 'DDB' },
  '1001': { label: 'VDB',              color: '#00897b', initials: 'VDB' },
  '2001': { label: 'CSV',              color: '#43a047', initials: 'CSV' },
  '3001': { label: 'AWS Glue',         color: '#FF9900', initials: 'GLU' },
  '3002': { label: 'Azure Purview',    color: '#0089D6', initials: 'PVW' },
  '3003': { label: 'Google Dataplex',  icon: siGooglecloud, initials: 'DPX' },
};
