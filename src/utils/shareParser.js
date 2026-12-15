const URL_PATTERN = /https?:\/\/[^\s<>"']+/i;
const TRAILING_PUNCTUATION = /[.,;!?)\]]+$/;

export function extractFirstUrl(value) {
  if (typeof value !== 'string') return '';
  const match = value.match(URL_PATTERN);
  return match ? match[0].replace(TRAILING_PUNCTUATION, '') : '';
}

export function detectPlatform(url) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'instagram.com' || host === 'instagr.am' || host.endsWith('.instagram.com')) return 'Instagram';
    if (host === 'youtube.com' || host === 'youtu.be' || host.endsWith('.youtube.com')) return 'YouTube';
    if (host === 'x.com' || host.endsWith('.x.com') || host === 'twitter.com' || host.endsWith('.twitter.com')) return 'X';
  } catch {
    // Invalid or relative URLs are treated as ordinary web links.
  }
  return 'Web';
}

function readParams(input) {
  if (input instanceof URLSearchParams) {
    return { title: input.get('title') || '', text: input.get('text') || '', url: input.get('url') || '' };
  }
  if (typeof input === 'string') {
    const query = input.startsWith('?') ? input.slice(1) : input;
    const params = new URLSearchParams(query);
    return { title: params.get('title') || '', text: params.get('text') || '', url: params.get('url') || '' };
  }
  if (input && typeof input === 'object') {
    return { title: String(input.title || ''), text: String(input.text || ''), url: String(input.url || '') };
  }
  return { title: '', text: '', url: '' };
}

export function parseShareParams(input) {
  const { title, text, url: urlParam } = readParams(input);
  const url = extractFirstUrl(urlParam) || extractFirstUrl(text) || extractFirstUrl(title);
  const titleSource = title || text;
  const cleanedTitle = titleSource
    .replace(URL_PATTERN, '')
    .replace(/\s+/g, ' ')
    .replace(/^\s*[-–—:|,]+\s*|\s*[-–—:|,]+\s*$/g, '')
    .trim();
  return { url, platform: url ? detectPlatform(url) : 'Web', title: cleanedTitle, rawText: text || title };
}
