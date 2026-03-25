// tools/github.tool.js
// GitHub API wrapper - fetch trending repos

const GITHUB_API = 'https://api.github.com';

/**
 * Fetch trending repositories from GitHub
 * Uses GitHub's search API to find repos created in last 7 days
 * sorted by stars
 * @param {string} language - Programming language filter (optional)
 * @param {number} limit - Max number of repos to return (default 10)
 * @returns {Promise<Array>}
 */
export async function getTrending(language = null, limit = 10) {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  const dateStr = date.toISOString().split('T')[0];

  let query = `created:>${dateStr}`;
  if (language) {
    query += ` language:${language}`;
  }

  const url = `${GITHUB_API}/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${limit}`;

  const response = await fetch(url, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'EKDClaw-AI-Orchestrator'
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  const data = await response.json();

  return data.items.map(repo => ({
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description,
    url: repo.html_url,
    stars: repo.stargazers_count,
    language: repo.language,
    author: repo.owner.login,
    authorUrl: repo.owner.html_url
  }));
}

/**
 * Get repository details
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<Object>}
 */
export async function getRepo(owner, repo) {
  const url = `${GITHUB_API}/repos/${owner}/${repo}`;

  const response = await fetch(url, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'EKDClaw-AI-Orchestrator'
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json();
}

export default { getTrending, getRepo };
