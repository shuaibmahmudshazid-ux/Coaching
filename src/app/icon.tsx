import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          borderRadius: 8,
          background: 'linear-gradient(135deg, #101D3A 0%, #2563EB 100%)',
          color: '#FFFFFF',
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: '-0.04em',
        }}
      >
        <span>SP</span>
        <div
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 6,
            height: 6,
            borderRadius: 9999,
            background: '#F59E0B',
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
