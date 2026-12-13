import { ImageResponse } from 'next/og';

export const alt =
  "Sakib's Physicsphere — Understand Physics. Master Concepts. Achieve Excellence.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  const pills = [
    'Class 7-10 & SSC',
    'HSC 1st & 2nd Paper',
    'Model Tests & Admission',
    '@Sakibsphysicsphere',
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background:
            'linear-gradient(135deg, #070E1F 0%, #101D3A 55%, #172B56 100%)',
          color: '#FFFFFF',
          position: 'relative',
        }}
      >
        {/* Top Row: Brand Badge + Formula Tag */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              SP
            </div>
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: '#F59E0B',
              }}
            >
              SAKIB&apos;S PHYSICSPHERE
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 20px',
              borderRadius: 9999,
              background: 'rgba(37, 99, 235, 0.25)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              fontSize: 18,
              fontWeight: 700,
              color: '#93C5FD',
            }}
          >
            Bangladesh EdTech Platform
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
            }}
          >
            Understand Physics. Master Concepts. Achieve Excellence.
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: '#CBD5E1',
            }}
          >
            Concept-first academic Physics coaching with structured batches, live exams,
            study materials, and dedicated student analytics.
          </div>
        </div>

        {/* Bottom Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          {pills.map((label) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 20px',
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                fontSize: 18,
                fontWeight: 700,
                color: '#F8FAFC',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
