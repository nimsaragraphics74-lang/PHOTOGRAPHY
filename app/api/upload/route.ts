import { env } from 'cloudflare:workers';
import { getAdmin } from '../../admin-auth';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/3gpp',
]);

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  '3gp': 'video/3gpp',
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
// 3 MB walata wada loku reels epa nam meka 3 * 1024 * 1024 karanna
const MAX_VIDEO_BYTES = 96 * 1000 * 1000; // 96 MB (decimal), with room under Cloudflare's 100 MB request limit

function resolveContentType(file: File): string | null {
  const declared = (file.type || '').toLowerCase().trim();
  if (IMAGE_MIME_TYPES.has(declared) || VIDEO_MIME_TYPES.has(declared)) {
    return declared === 'video/x-m4v' ? 'video/mp4' : declared;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return EXT_TO_MIME[ext] || null;
}

export async function POST(req: Request) {
  if (!(await getAdmin())) {
    return new Response('Unauthorized', { status: 401 });
  }
  if (req.headers.get('origin') !== new URL(req.url).origin) {
    return new Response('Forbidden', { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return new Response(
      'Upload failed. Please try a smaller MP4 video.',
      { status: 413 },
    );
  }

  const entry = formData.get('file');
  if (!(entry instanceof File) || entry.size === 0) {
    return new Response('Please select a valid photo or video file.', { status: 400 });
  }

  const contentType = resolveContentType(entry);
  if (!contentType) {
    return new Response(
      'Unsupported file format. Use MP4, MOV, M4V, or WebM for reels, or JPG, PNG, WebP for photos.',
      { status: 400 },
    );
  }

  const isVideo = VIDEO_MIME_TYPES.has(contentType);
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (entry.size > maxBytes) {
    const sizeMb = (entry.size / (isVideo ? 1000 * 1000 : 1024 * 1024)).toFixed(1);
    const limitLabel = isVideo ? '96 MB' : '8 MB';
    return new Response(
      isVideo
        ? `Reel video is ${sizeMb} MB. Please upload a video under ${limitLabel}.`
        : `Photo is ${sizeMb} MB. Please upload an image under ${limitMb} MB.`,
      { status: 400 },
    );
  }

  if (!env.BUCKET) {
    return new Response('Storage unavailable', { status: 503 });
  }

  const key = crypto.randomUUID();
  const buffer = await entry.arrayBuffer();

  await env.BUCKET.put(key, buffer, {
    httpMetadata: { contentType },
  });

  return Response.json({
    url: '/media/' + key,
    contentType,
    size: entry.size,
  });
}
