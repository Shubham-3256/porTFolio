import assert from 'node:assert/strict';
import test from 'node:test';
import { getResumeDownloadHref } from '@/lib/storage/resume';
import { normalizeSectionOrder } from '@/config/navigation.config';
import { getGitHubPortfolioData } from '@/lib/github/client';
import { disciplineUpsertSchema, featuredGitHubRepoSchema } from '@/lib/validation/schemas';

test('manual links follow repository curation and never use GitHub homepage metadata', async () => {
  const fetchImpl: typeof fetch = async (input) => Response.json(String(input).includes('/repos?') ? [
    { id: 1, name: 'source', stargazers_count: 2, homepage: 'https://ignored.example.test', html_url: 'https://github.com/fixture/source' },
    { id: 2, name: 'demo', stargazers_count: 1, homepage: 'https://ignored.example.test', html_url: 'https://github.com/fixture/demo' },
    { id: 3, name: 'hidden', stargazers_count: 3, html_url: 'https://github.com/fixture/hidden' },
  ] : { login: 'fixture', html_url: 'https://github.com/fixture' });
  const options = { username: 'fixture', token: '', fetchImpl, hiddenRepositories: ['HIDDEN'] };
  const curated = await getGitHubPortfolioData({
    ...options,
    featuredRepositories: [{ name: 'Demo', displayOrder: 0, featured: true, liveWebsiteUrl: 'https://manual.example.test' }],
  });
  assert.deepEqual(curated.repositories.map(({ name }) => name), ['demo', 'source']);
  assert.equal(curated.repositories[0].liveWebsiteUrl, 'https://manual.example.test');
  assert.equal(curated.repositories[1].liveWebsiteUrl, undefined);
  const cleared = await getGitHubPortfolioData({ ...options, featuredRepositories: [] });
  assert.deepEqual(cleared.repositories.map(({ name, liveWebsiteUrl }) => [name, liveWebsiteUrl]), [
    ['source', undefined], ['demo', undefined],
  ]);
});

test('admin validation limits discipline controls and rejects unsafe Live Site URLs', () => {
  const discipline = { title: 'Example', description: 'An example discipline', keywords: [], displayOrder: 0, published: true };
  assert.equal(disciplineUpsertSchema.safeParse({ ...discipline, slug: 'generative-ai-llms' }).success, true);
  assert.equal(disciplineUpsertSchema.safeParse({ ...discipline, slug: 'agentic-ai' }).success, false);
  assert.equal(featuredGitHubRepoSchema.safeParse({ repoName: 'demo', liveWebsiteUrl: 'javascript:void(0)' }).success, false);
  assert.equal(featuredGitHubRepoSchema.safeParse({ repoName: 'demo', liveWebsiteUrl: '' }).success, true);
});

test('legacy homepage order retains active positions and deduplicates retired sections', () => {
  assert.deepEqual(
    normalizeSectionOrder(['contact', 'research', 'contact', 'about', 'skills']),
    ['contact', 'about', 'disciplines', 'open-source'],
  );
});

test('Storage résumé downloads request an attachment while local PDFs retain their original path', () => {
  assert.equal(getResumeDownloadHref('/documents/resume.pdf'), '/documents/resume.pdf');
  const publicUrl = 'https://example.supabase.co/storage/v1/object/public/portfolio-public/resume-pdf/active.pdf';
  const href = new URL(getResumeDownloadHref(publicUrl, 'Latest CV.pdf'));
  assert.equal(href.searchParams.get('download'), 'Latest CV.pdf');
});
