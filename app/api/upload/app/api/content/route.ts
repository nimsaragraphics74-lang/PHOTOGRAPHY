import { env } from 'cloudflare:workers';
import { getAdmin } from '../../admin-auth';
import { initial, normalizeContent } from '../../data';

export async function GET() {
  const obj = await env.BUCKET?.get('studio-content');
  const raw = obj ? await obj.json() : initial;
  return Response.json(normalizeContent(raw));
}

export async function PUT(req: Request) {
  if (!(await getAdmin())) {
    return new Response('Unauthorized', { status: 401 });
  }
  if (req.headers.get('origin') !== new URL(req.url).origin) {
    return new Response('Forbidden', { status: 403 });
  }

  const d = await req.json();
  const reels = Array.isArray(d?.reels) ? d.reels : [];

  const valid =
    d &&
    typeof d.name === 'string' &&
    typeof d.phone === 'string' &&
    Array.isArray(d.packages) &&
    Array.isArray(d.gallery) &&
    !d.gallery.some(
      (g: unknown) =>
        !g ||
        typeof g !== 'object' ||
        typeof (g as { url?: unknown }).url !== 'string' ||
        !/^\/images\/|^\/media\/|^https:\/\//.test((g as { url: string }).url),
    ) &&
    !reels.some(
      (v: unknown) =>
        !v ||
        typeof v !== 'object' ||
        typeof (v as { title?: unknown }).title !== 'string' ||
        typeof (v as { url?: unknown }).url !== 'string' ||
        !/^\/media\/[a-f0-9-]{36}$/i.test((v as { url: string }).url),
    );

  if (!valid) {
    return new Response('Invalid content', { status: 400 });
  }
  if (!env.BUCKET) {
    return new Response('Storage unavailable', { status: 503 });
  }

  const normalized = normalizeContent(d);
  await env.BUCKET.put('studio-content', JSON.stringify(normalized));
  return Response.json({ ok: true, content: normalized });
}
