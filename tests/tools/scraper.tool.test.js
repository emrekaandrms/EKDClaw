// tests/tools/scraper.tool.test.js
import { jest } from '@jest/globals';

global.fetch = jest.fn();

describe('scraper.tool', () => {
  beforeEach(() => {
    jest.resetModules();
    global.fetch.mockReset();
  });

  describe('fetchPage()', () => {
    test('should fetch and return HTML', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        status: 200,
        text: () => Promise.resolve('<html><body>Test</body></html>')
      });

      const { fetchPage } = await import('../../tools/scraper.tool.js');
      const result = await fetchPage('https://example.com');

      expect(result.html).toContain('Test');
      expect(result.status).toBe(200);
    });

    test('should throw on HTTP error', async () => {
      global.fetch.mockResolvedValue({
        ok: false,
        status: 404,
        statusText: 'Not Found'
      });

      const { fetchPage } = await import('../../tools/scraper.tool.js');

      await expect(fetchPage('https://example.com/notfound'))
        .rejects.toThrow('HTTP 404: Not Found');
    });
  });

  describe('htmlToText()', () => {
    test('should convert HTML to plain text', async () => {
      const { htmlToText } = await import('../../tools/scraper.tool.js');

      const html = '<html><head><style>body{}</style></head><body><p>Hello</p><script>alert(1)</script></body></html>';
      const text = htmlToText(html);

      expect(text).toBe('Hello');
      expect(text).not.toContain('script');
      expect(text).not.toContain('style');
    });

    test('should collapse whitespace', async () => {
      const { htmlToText } = await import('../../tools/scraper.tool.js');

      const text = htmlToText('<p>Hello    World</p>');
      expect(text).toBe('Hello World');
    });
  });

  describe('extractBetween()', () => {
    test('should extract text between markers', async () => {
      const { extractBetween } = await import('../../tools/scraper.tool.js');

      const text = 'START hello END';
      const result = extractBetween(text, 'START', 'END');

      expect(result).toBe('hello');
    });

    test('should return null if markers not found', async () => {
      const { extractBetween } = await import('../../tools/scraper.tool.js');

      expect(extractBetween('hello', 'START', 'END')).toBeNull();
    });
  });
});
