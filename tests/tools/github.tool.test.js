// tests/tools/github.tool.test.js
import { jest } from '@jest/globals';

global.fetch = jest.fn();

describe('github.tool', () => {
  beforeEach(() => {
    jest.resetModules();
    global.fetch.mockReset();
  });

  describe('getTrending()', () => {
    test('should fetch trending repos', async () => {
      const mockRepos = {
        items: [
          {
            name: 'test-repo',
            full_name: 'user/test-repo',
            description: 'A test repo',
            html_url: 'https://github.com/user/test-repo',
            stargazers_count: 100,
            language: 'JavaScript',
            owner: { login: 'user', html_url: 'https://github.com/user' }
          }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockRepos)
      });

      const { getTrending } = await import('../../tools/github.tool.js');
      const repos = await getTrending();

      expect(Array.isArray(repos)).toBe(true);
      expect(repos[0].name).toBe('test-repo');
      expect(repos[0].stars).toBe(100);
      expect(repos[0].language).toBe('JavaScript');
    });

    test('should filter by language', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: [] })
      });

      const { getTrending } = await import('../../tools/github.tool.js');
      await getTrending('Python');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('language%3APython'),
        expect.any(Object)
      );
    });

    test('should throw on API error', async () => {
      global.fetch.mockResolvedValue({
        ok: false,
        status: 403
      });

      const { getTrending } = await import('../../tools/github.tool.js');

      await expect(getTrending())
        .rejects.toThrow('GitHub API error: 403');
    });

    test('should respect limit parameter', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ items: [] })
      });

      const { getTrending } = await import('../../tools/github.tool.js');
      await getTrending(null, 5);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('per_page=5'),
        expect.any(Object)
      );
    });
  });

  describe('getRepo()', () => {
    test('should fetch single repo details', async () => {
      const mockRepo = {
        name: 'single-repo',
        full_name: 'user/single-repo',
        description: 'A single repo',
        stargazers_count: 50
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockRepo)
      });

      const { getRepo } = await import('../../tools/github.tool.js');
      const repo = await getRepo('user', 'single-repo');

      expect(repo.name).toBe('single-repo');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/repos/user/single-repo'),
        expect.any(Object)
      );
    });
  });
});