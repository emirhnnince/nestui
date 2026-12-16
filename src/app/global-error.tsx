'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    fetch('/api/report-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message || 'Unhandled global error',
        stack: error.stack,
        source: 'nestui-global-error',
      }),
    }).catch(() => {});
  }, [error]);

  return (
    <html lang="tr">
      <body style={{ background: '#09090b', color: '#fafafa', fontFamily: 'sans-serif', padding: '48px 20px' }}>
        <div style={{ maxWidth: 520, margin: '0 auto' }}>
          <h2 style={{ fontSize: 22, marginBottom: 10 }}>Beklenmeyen bir hata oluştu</h2>
          <p style={{ color: '#a1a1aa', fontSize: 14, marginBottom: 20 }}>
            Hata otomatik olarak izleme sistemine raporlandı.
          </p>
          <button
            onClick={() => reset()}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: 'none',
              background: '#38bdf8',
              color: '#09090b',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Yeniden Dene
          </button>
        </div>
      </body>
    </html>
  );
}
