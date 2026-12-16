'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

export default function ContributePage() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('dev');
  const [description, setDescription] = useState('');

  const issueUrl = useMemo(() => {
    const title = encodeURIComponent(`[İkon Önerisi]: ${name || 'Yeni İkon'}`);
    const body = encodeURIComponent(
      `### İkon / Emoji Adı\n${name || '-'}\n\n### Kategori\n${category}\n\n### Kullanım Senaryosu\n${description || '-'}`
    );
    return `https://github.com/emirhnnince/nestui/issues/new?title=${title}&body=${body}`;
  }, [name, category, description]);

  return (
    <main className="container" style={{ paddingTop: 36, paddingBottom: 60, maxWidth: 760 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>İkon Öner &amp; Katkıda Bulun</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            NestUI açık kaynaklıdır. Yeni ikon veya dev emojisi talebini doğrudan GitHub Issue olarak açabilirsin.
          </p>
        </div>
        <Link className="btn" href="/">
          ← Stüdyoya Dön
        </Link>
      </div>

      <div className="doc-card" style={{ gap: 14 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span>İkon / Emoji Adı (örn. NestDocker)</span>
          <input
            type="text"
            className="search-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="NestKubernetes"
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span>Kategori</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              height: 38,
              padding: '0 12px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg)',
              color: 'var(--text)',
            }}
          >
            <option value="dev">Dev &amp; Kod</option>
            <option value="git">Git &amp; Sürüm</option>
            <option value="ai">AI &amp; Otomasyon</option>
            <option value="status">Durum &amp; Sistem</option>
            <option value="stack">Tech Stack</option>
            <option value="keys">Klavye Tuşları</option>
            <option value="animated">Animasyonlu</option>
            <option value="emoji">Dev Emojileri</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
          <span>Kısa Açıklama / Kullanım Yeri</span>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nerede ve hangi amaçla kullanılacağını yaz..."
            style={{
              padding: 12,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg)',
              color: 'var(--text)',
            }}
          />
        </label>

        <div style={{ display: 'flex', gap: 10 }}>
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            GitHub Issue Olarak Aç →
          </a>
        </div>
      </div>
    </main>
  );
}
