export type SocialPlatformId =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'google-scholar'
  | 'huggingface'
  | 'kaggle'
  | 'orcid'
  | 'arxiv'
  | 'medium'
  | 'substack'
  | 'devto'
  | 'stackoverflow'
  | 'leetcode'
  | 'codeforces'
  | 'discord'
  | 'telegram'
  | 'whatsapp'
  | 'reddit'
  | 'threads'
  | 'bluesky'
  | 'facebook'
  | 'dribbble'
  | 'behance'
  | 'website';

export interface SocialPlatformOption {
  readonly id: SocialPlatformId;
  readonly label: string;
  readonly placeholderUrl: string;
}

export const SOCIAL_PLATFORMS: readonly SocialPlatformOption[] = [
  { id: 'instagram', label: 'Instagram', placeholderUrl: 'https://instagram.com/username' },
  { id: 'x', label: 'X (Twitter)', placeholderUrl: 'https://x.com/username' },
  { id: 'youtube', label: 'YouTube', placeholderUrl: 'https://youtube.com/@handle' },
  { id: 'github', label: 'GitHub', placeholderUrl: 'https://github.com/username' },
  { id: 'linkedin', label: 'LinkedIn', placeholderUrl: 'https://linkedin.com/in/username' },
  { id: 'google-scholar', label: 'Google Scholar', placeholderUrl: 'https://scholar.google.com/citations?user=...' },
  { id: 'huggingface', label: 'Hugging Face', placeholderUrl: 'https://huggingface.co/username' },
  { id: 'kaggle', label: 'Kaggle', placeholderUrl: 'https://kaggle.com/username' },
  { id: 'orcid', label: 'ORCID', placeholderUrl: 'https://orcid.org/0000-0000-0000-0000' },
  { id: 'arxiv', label: 'arXiv', placeholderUrl: 'https://arxiv.org/a/...' },
  { id: 'medium', label: 'Medium', placeholderUrl: 'https://medium.com/@username' },
  { id: 'substack', label: 'Substack', placeholderUrl: 'https://username.substack.com' },
  { id: 'devto', label: 'Dev.to', placeholderUrl: 'https://dev.to/username' },
  { id: 'stackoverflow', label: 'Stack Overflow', placeholderUrl: 'https://stackoverflow.com/users/...' },
  { id: 'leetcode', label: 'LeetCode', placeholderUrl: 'https://leetcode.com/u/username' },
  { id: 'codeforces', label: 'Codeforces', placeholderUrl: 'https://codeforces.com/profile/username' },
  { id: 'discord', label: 'Discord', placeholderUrl: 'https://discord.com/users/...' },
  { id: 'telegram', label: 'Telegram', placeholderUrl: 'https://t.me/username' },
  { id: 'whatsapp', label: 'WhatsApp', placeholderUrl: 'https://wa.me/...' },
  { id: 'reddit', label: 'Reddit', placeholderUrl: 'https://reddit.com/user/username' },
  { id: 'threads', label: 'Threads', placeholderUrl: 'https://threads.net/@username' },
  { id: 'bluesky', label: 'Bluesky', placeholderUrl: 'https://bsky.app/profile/...' },
  { id: 'facebook', label: 'Facebook', placeholderUrl: 'https://facebook.com/username' },
  { id: 'dribbble', label: 'Dribbble', placeholderUrl: 'https://dribbble.com/username' },
  { id: 'behance', label: 'Behance', placeholderUrl: 'https://behance.net/username' },
  { id: 'website', label: 'Website / Other', placeholderUrl: 'https://example.com' },
];

const PLATFORM_IDS = new Set<string>(SOCIAL_PLATFORMS.map((p) => p.id));

const DOMAIN_HINTS: readonly [RegExp, SocialPlatformId][] = [
  [/instagram\.com/i, 'instagram'],
  [/(^|\.)(x|twitter)\.com/i, 'x'],
  [/(youtube\.com|youtu\.be)/i, 'youtube'],
  [/github\.com/i, 'github'],
  [/linkedin\.com/i, 'linkedin'],
  [/scholar\.google\./i, 'google-scholar'],
  [/huggingface\.co/i, 'huggingface'],
  [/kaggle\.com/i, 'kaggle'],
  [/orcid\.org/i, 'orcid'],
  [/arxiv\.org/i, 'arxiv'],
  [/medium\.com/i, 'medium'],
  [/substack\.com/i, 'substack'],
  [/dev\.to/i, 'devto'],
  [/stackoverflow\.com/i, 'stackoverflow'],
  [/leetcode\.com/i, 'leetcode'],
  [/codeforces\.com/i, 'codeforces'],
  [/(discord\.com|discord\.gg)/i, 'discord'],
  [/(t\.me|telegram\.me)/i, 'telegram'],
  [/(wa\.me|whatsapp\.com)/i, 'whatsapp'],
  [/reddit\.com/i, 'reddit'],
  [/threads\.net/i, 'threads'],
  [/bsky\.app/i, 'bluesky'],
  [/(facebook\.com|fb\.com)/i, 'facebook'],
  [/dribbble\.com/i, 'dribbble'],
  [/behance\.net/i, 'behance'],
];

const LABEL_HINTS: readonly [RegExp, SocialPlatformId][] = [
  [/instagram/i, 'instagram'],
  [/^(x|twitter|x\s*\(twitter\))$/i, 'x'],
  [/youtube/i, 'youtube'],
  [/github/i, 'github'],
  [/linkedin/i, 'linkedin'],
  [/scholar/i, 'google-scholar'],
  [/hugging\s*face/i, 'huggingface'],
  [/kaggle/i, 'kaggle'],
  [/orcid/i, 'orcid'],
  [/arxiv/i, 'arxiv'],
  [/medium/i, 'medium'],
  [/substack/i, 'substack'],
  [/dev\.?to/i, 'devto'],
  [/stack\s*overflow/i, 'stackoverflow'],
  [/leetcode/i, 'leetcode'],
  [/codeforces/i, 'codeforces'],
  [/discord/i, 'discord'],
  [/telegram/i, 'telegram'],
  [/whatsapp/i, 'whatsapp'],
  [/reddit/i, 'reddit'],
  [/threads/i, 'threads'],
  [/bluesky/i, 'bluesky'],
  [/facebook/i, 'facebook'],
  [/dribbble/i, 'dribbble'],
  [/behance/i, 'behance'],
];

export function resolveSocialPlatform(
  platform?: string | null,
  label?: string | null,
  url?: string | null,
): SocialPlatformId {
  const normalized = (platform ?? '').trim().toLowerCase();
  if (normalized && normalized !== 'website' && PLATFORM_IDS.has(normalized)) {
    return normalized as SocialPlatformId;
  }

  const trimmedUrl = (url ?? '').trim();
  if (trimmedUrl) {
    for (const [pattern, id] of DOMAIN_HINTS) {
      if (pattern.test(trimmedUrl)) return id;
    }
  }

  const trimmedLabel = (label ?? '').trim();
  if (trimmedLabel) {
    for (const [pattern, id] of LABEL_HINTS) {
      if (pattern.test(trimmedLabel)) return id;
    }
  }

  return 'website';
}

export function getSocialPlatformOption(id: SocialPlatformId): SocialPlatformOption {
  return (
    SOCIAL_PLATFORMS.find((p) => p.id === id) ??
    SOCIAL_PLATFORMS[SOCIAL_PLATFORMS.length - 1]
  );
}
