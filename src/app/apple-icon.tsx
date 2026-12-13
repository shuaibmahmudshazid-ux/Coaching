import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          borderRadius: 36,
          background: 'linear-gradient(135deg, #0A1226 0%, #101D3A 55%, #2563EB 100%)',
          border: '4px solid rgba(56, 189, 248, 0.35)',
          color: '#FFFFFF',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 22,
            right: 24,
            width: 22,
            height: 22,
            borderRadius: 9999,
            background: '#F59E0B',
          }}
        />
        <span
          style={{
            fontSize: 78,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-0.05em',
          }}
        >
          SP
        </span>
        <span
          style={{
            marginTop: 6,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#93C5FD',
          }}
        >
          PHYSICS
        </span>
      </div>
    ),
    {
      ...size,
    }
  );
}
