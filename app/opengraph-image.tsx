import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Altklausuro: Mit Altklausuren gezielt üben.';

export default function SocialImage() {
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', height: '100%', padding: 88, background: '#174334', color: '#ffffff' }}>
      <div style={{ display: 'flex', fontSize: 32, color: '#bbedc9', marginBottom: 44 }}>Altklausuro</div>
      <div style={{ display: 'flex', fontSize: 78, fontWeight: 700 }}>Mit Altklausuren</div>
      <div style={{ display: 'flex', fontSize: 78, fontWeight: 700 }}>gezielt üben.</div>
      <div style={{ display: 'flex', fontSize: 32, marginTop: 32, color: '#bbedc9' }}>Schulaufgaben für Bayerns Gymnasien</div>
    </div>,
    size,
  );
}
