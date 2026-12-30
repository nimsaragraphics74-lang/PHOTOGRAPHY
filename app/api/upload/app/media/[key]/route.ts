import { env } from 'cloudflare:workers';

export async function HEAD(
  _: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const head = await env.BUCKET?.head(key);
  if (!head) {
    return new Response(null, { status: 404 });
  }
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': head.httpMetadata?.contentType || 'application/octet-stream',
      'Content-Length': String(head.size),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!env.BUCKET) {
    return new Response('Storage unavailable', { status: 503 });
  }

  const rangeHeader = req.headers.get('range');
  if (rangeHeader) {
    const head = await env.BUCKET.head(key);
    if (!head) {
      return new Response('Not found', { status: 404 });
    }

    const size = head.size;
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match) {
      return new Response('Invalid range', {
        status: 416,
        headers: { 'Content-Range': `bytes */${size}` },
      });
    }

    const [, startStr, endStr] = match;
    let start = startStr ? Number(startStr) : 0;
    let end = endStr ? Number(endStr) : size - 1;

    if (!startStr && endStr) {
      const suffix = Number(endStr);
      start = Math.max(0, size - suffix);
      end = size - 1;
    }

    if (
      Number.isNaN(start) ||
      Number.isNaN(end) ||
      start < 0 ||
      start >= size ||
      end < start
    ) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${size}` },
      });
    }

    end = Math.min(end, size - 1);
    const length = end - start + 1;
    const obj = await env.BUCKET.get(key, { range: { offset: start, length } });
    if (!obj) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(obj.body, {
      status: 206,
      headers: {
        'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': String(length),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }

  const obj = await env.BUCKET.get(key);
  if (!obj) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(obj.body, {
    status: 200,
    headers: {
      'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
      'Content-Length': String(obj.size),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
