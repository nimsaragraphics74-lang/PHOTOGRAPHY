'use client';

import { useEffect, useState } from 'react';
import { Content, initial, normalizeContent, REEL_CATEGORIES } from '../data';

const PHOTO_CATEGORIES = ['Portraits', 'Weddings', 'Birthdays', 'Events'] as const;

export default function Admin() {
  const [d, setD] = useState<Content>(initial);
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adminUrl, setAdminUrl] = useState('/admin');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setAdminUrl(`${window.location.origin}/admin`);
    }
    fetch('/api/content')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load studio content');
        return r.json();
      })
      .then((x) => {
        setD(normalizeContent(x));
        setReady(true);
      })
      .catch(() => setStatus('Unable to load content. Reload to try again.'));
  }, []);

  async function persistContent(next: Content, successMessage: string) {
    setBusy(true);
    try {
      const r = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (!r.ok) throw new Error(await r.text());
      setD(next);
      setStatus(successMessage);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setStatus('Saving…');
    await persistContent(d, 'Saved. Your website is updated.');
  }

  async function upload(file: File, kind: 'photo' | 'reel' = 'photo') {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    if (kind === 'reel' && file.size > 96 * 1000 * 1000) {
      setStatus(
        `Video eka ${sizeMb} MB (limit eka 96 MB). 1080p MP4 walata export karala aye upload karanna.`,
      );
      return;
    }
    setBusy(true);
    setStatus(
      kind === 'reel'
        ? `Uploading reel "${file.name}" (${sizeMb} MB)… Please wait.`
        : `Uploading photo (${sizeMb} MB)…`,
    );
    try {
      const data = new FormData();
      data.append('file', file);
      const r = await fetch('/api/upload', { method: 'POST', body: data });
      if (!r.ok) throw new Error(await r.text());
      const uploaded = (await r.json()) as { url: string };
      const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Untitled';

      if (kind === 'reel') {
        const next: Content = {
          ...d,
          reels: [
            {
              url: uploaded.url,
              title,
              category: 'Portraits',
              caption: '',
              createdAt: new Date().toISOString(),
            },
            ...(d.reels || []),
          ],
        };
        setStatus('Publishing reel…');
        await persistContent(next, 'Reel uploaded and published to your website.');
        return;
      } else {
        const next: Content = {
          ...d,
          gallery: [...d.gallery, { url: uploaded.url, title, category: 'Portraits' }],
        };
        setD(next);
        setStatus('Photo uploaded. Add a title and click Save changes.');
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function removeReel(url: string, title: string) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete reel "${title}" permanently?`)) {
      return;
    }
    const key = url.split('/').pop();
    if (!key) return;
    setBusy(true);
    setStatus('Deleting reel…');
    try {
      const r = await fetch('/api/media/' + encodeURIComponent(key), { method: 'DELETE' });
      if (!r.ok && r.status !== 404) throw new Error(await r.text());
      const next: Content = {
        ...d,
        reels: (d.reels || []).filter((x) => x.url !== url),
      };
      await persistContent(next, 'Reel permanently deleted and website updated.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  function moveReel(index: number, direction: -1 | 1) {
    const reels = [...(d.reels || [])];
    const target = index + direction;
    if (target < 0 || target >= reels.length) return;
    const [item] = reels.splice(index, 1);
    reels.splice(target, 0, item);
    setD({ ...d, reels });
    setStatus('Reels order updated. Click Save changes to publish.');
  }

  async function copyAdminLink() {
    try {
      await navigator.clipboard.writeText(adminUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus(`Admin link: ${adminUrl}`);
    }
  }

  return (
    <main className="admin">
      <div className="admin-top">
        <a className="brand" href="/">
          ◎ NIMZARA <small>STUDIO MANAGEMENT</small>
        </a>
        <div className="admin-top-links">
          <a href="#reels-manager">Reels manager ↓</a>
          <a href="/#reels">View reels ↗</a>
          <a href="/">View website ↗</a>
          <a href="/signout-with-chatgpt?return_to=/" target="_top">
            Logout ↗
          </a>
        </div>
      </div>

      <div className="eyebrow">YOUR CREATIVE SPACE</div>
      <h1>
        Studio <em>dashboard.</em>
      </h1>
      <p>
        Upload and manage Reels, edit studio details, packages, and gallery photographs. Changes
        appear across all devices once saved.
      </p>

      <div className="admin-notice admin-link-bar">
        <div>
          <strong>Admin Panel Link:</strong> <code>{adminUrl}</code>
        </div>
        <button type="button" className="outline admin-copy-btn" onClick={copyAdminLink}>
          {copied ? 'COPIED ✓' : 'COPY LINK'}
        </button>
      </div>

      {status && (
        <p className="admin-status" role="status">
          {status}
        </p>
      )}

      <fieldset disabled={!ready || busy}>
        <section className="editor" id="reels-manager">
          <div className="editor-head">
            <div>
              <h2>Reels videos ({(d.reels || []).length})</h2>
              <p>
                MP4, MOV (iPhone), M4V, or WebM · Any duration (0:30, 0:33, 1:00+) · Maximum 96 MB
                per video. Newly uploaded reels publish automatically.
              </p>
            </div>
          </div>

          <label className="upload">
            + Upload Reel Video (MP4 / MOV / WebM · up to 96 MB)
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/3gpp,.mp4,.mov,.m4v,.webm,.3gp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void upload(file, 'reel');
              }}
            />
          </label>

          {(d.reels || []).length === 0 ? (
            <p className="admin-empty">
              No reels uploaded yet. Choose a video above to publish your first reel.
            </p>
          ) : (
            (d.reels || []).map((v, i) => (
              <div className="edit-photo edit-reel" key={v.url}>
                <video
                  src={v.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="admin-reel-preview"
                />
                <div className="admin-reel-fields">
                  <label>
                    Title
                    <input
                      value={v.title}
                      onChange={(e) =>
                        setD({
                          ...d,
                          reels: (d.reels || []).map((x, j) =>
                            i === j ? { ...x, title: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Category
                    <select
                      value={v.category || 'Portraits'}
                      onChange={(e) =>
                        setD({
                          ...d,
                          reels: (d.reels || []).map((x, j) =>
                            i === j ? { ...x, category: e.target.value } : x,
                          ),
                        })
                      }
                    >
                      {REEL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Caption (optional)
                    <input
                      value={v.caption || ''}
                      placeholder="Short story or event note"
                      onChange={(e) =>
                        setD({
                          ...d,
                          reels: (d.reels || []).map((x, j) =>
                            i === j ? { ...x, caption: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                </div>
                <div className="admin-reel-actions">
                  <button
                    type="button"
                    className="move-btn"
                    disabled={i === 0}
                    onClick={() => moveReel(i, -1)}
                    aria-label="Move reel up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="move-btn"
                    disabled={i === (d.reels || []).length - 1}
                    onClick={() => moveReel(i, 1)}
                    aria-label="Move reel down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="remove"
                    onClick={() => void removeReel(v.url, v.title)}
                  >
                    Delete reel
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="editor">
          <h2>Gallery ({d.gallery.length})</h2>
          <label className="upload">
            + Upload photograph
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void upload(file, 'photo');
              }}
            />
          </label>
          <p>
            JPG, PNG or WebP · Maximum 8 MB. Upload only photographs you have permission to publish.
          </p>
          {d.gallery.map((g, i) => (
            <div className="edit-photo" key={g.url + i}>
              <img src={g.url} alt={g.title} />
              <label>
                Title
                <input
                  value={g.title}
                  onChange={(e) =>
                    setD({
                      ...d,
                      gallery: d.gallery.map((v, j) =>
                        i === j ? { ...v, title: e.target.value } : v,
                      ),
                    })
                  }
                />
              </label>
              <label>
                Collection
                <select
                  value={g.category}
                  onChange={(e) =>
                    setD({
                      ...d,
                      gallery: d.gallery.map((v, j) =>
                        i === j ? { ...v, category: e.target.value } : v,
                      ),
                    })
                  }
                >
                  {PHOTO_CATEGORIES.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="remove"
                onClick={() => setD({ ...d, gallery: d.gallery.filter((_, j) => j !== i) })}
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        <section className="editor newyear-admin">
          <h2>New Year 2027 popup</h2>
          <p>Show or remove the New Year greeting popup on your public website.</p>
          <label className="newyear-toggle">
            <input type="checkbox" checked={d.newYearPopupEnabled}
              onChange={(e) => setD({ ...d, newYearPopupEnabled: e.target.checked })} />
            Show New Year 2027 popup
          </label>
          <button type="button" disabled={busy || !ready || !d.newYearPopupEnabled}
            onClick={async () => {
              if (!window.confirm('Remove the New Year greeting from the website? You can enable it again later.')) return;
              await persistContent({ ...d, newYearPopupEnabled: false }, 'New Year popup removed from the website.');
            }}>Delete popup</button>
          <small>Use Delete popup to hide it immediately, or change the toggle and click SAVE CHANGES. You can enable it again later.</small>
        </section>
        <section className="editor">
          <h2>Studio details</h2>
          {(['name', 'tagline', 'phone', 'intro', 'about'] as const).map((k) => (
            <label key={k}>
              {k}
              <input value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} />
            </label>
          ))}
        </section>

        <section className="editor">
          <h2>Photography packages</h2>
          {d.packages.map((p, i) => (
            <div className="edit-package" key={i}>
              {(['name', 'price', 'photos', 'extra'] as const).map((k) => (
                <label key={k}>
                  {k}
                  <input
                    type={k === 'price' || k === 'photos' ? 'number' : 'text'}
                    min="0"
                    value={p[k]}
                    onChange={(e) =>
                      setD({
                        ...d,
                        packages: d.packages.map((v, j) =>
                          j === i
                            ? {
                                ...v,
                                [k]:
                                  k === 'price' || k === 'photos'
                                    ? Number(e.target.value)
                                    : e.target.value,
                              }
                            : v,
                        ),
                      })
                    }
                  />
                </label>
              ))}
            </div>
          ))}
        </section>

        <button type="button" className="gold" onClick={save}>
          {busy ? 'WORKING…' : 'SAVE CHANGES ↗'}
        </button>
      </fieldset>
    </main>
  );
}
