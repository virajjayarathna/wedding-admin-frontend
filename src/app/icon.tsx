import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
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
          background: 'linear-gradient(135deg, #e11d48, #be123c)',
          borderRadius: 8,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M12 21s-6.7-4.35-9.3-8.1C.8 10.1 1.2 6.6 3.8 4.9c2.2-1.45 4.9-.9 6.6 1 .6.65 1.6.65 2.2 0 1.7-1.9 4.4-2.45 6.6-1 2.6 1.7 3 5.2 1.1 8-2.6 3.75-9.3 8.1-9.3 8.1z" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
