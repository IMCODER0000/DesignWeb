import { IconDatabase } from '@tabler/icons-react';
import { DB_TYPE_MAP } from '../data/dbTypeMap';

interface Props {
  dbType: string;
  size?: number;
  showLabel?: boolean;
}

export default function DbTypeIcon({ dbType, size = 18, showLabel = false }: Props) {
  const info = DB_TYPE_MAP[dbType];

  if (!info) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <IconDatabase size={size} color="#9e9e9e" />
        {showLabel && <span style={{ fontSize: size * 0.75 }}>{dbType}</span>}
      </span>
    );
  }

  const { label, icon, color, initials } = info;

  // simple-icons 브랜드 로고
  if (icon) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <svg
          width={size} height={size}
          viewBox="0 0 24 24"
          fill={`#${icon.hex}`}
          aria-label={label}
          role="img"
        >
          <path d={icon.path} />
        </svg>
        {showLabel && <span style={{ fontSize: size * 0.75 }}>{label}</span>}
      </span>
    );
  }

  // 이니셜 칩 (브랜드 로고 없는 DB)
  const chipText = initials ?? label.slice(0, 3).toUpperCase();
  const bgColor  = color ?? '#78909c';
  const chipW    = size * 1.7;
  const chipH    = size * 0.9;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: chipW, height: chipH,
        borderRadius: 3,
        backgroundColor: bgColor,
        color: '#fff',
        fontSize: size * 0.48,
        fontWeight: 700,
        letterSpacing: '-0.3px',
        flexShrink: 0,
      }}>
        {chipText}
      </span>
      {showLabel && <span style={{ fontSize: size * 0.75 }}>{label}</span>}
    </span>
  );
}
