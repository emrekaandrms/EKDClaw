// tools/scraper.tool.js
// Basic web scraping utility

/**
 * Fetch and parse HTML from a URL
 * @param {string} url - URL to fetch
 * @returns {Promise<{html: string, status: number}>}
 */
export async function fetchPage(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; EKDClaw/1.0)'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const html = await response.text();
  return { html, status: response.status };
}

/**
 * Extract text content from HTML string
 * @param {string} html - Raw HTML
 * @returns {string} - Plain text
 */
export function htmlToText(html) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract content between two markers
 * @param {string} text - Full text
 * @param {string} start - Start marker
 * @param {string} end - End marker
 * @returns {string|null}
 */
export function extractBetween(text, start, end) {
  const idx = text.indexOf(start);
  if (idx === -1) return null;
  const startIdx = idx + start.length;
  const endIdx = text.indexOf(end, startIdx);
  if (endIdx === -1) return null;
  return text.slice(startIdx, endIdx).trim();
}

export default { fetchPage, htmlToText, extractBetween };
