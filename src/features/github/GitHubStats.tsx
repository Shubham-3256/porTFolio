interface GitHubStatsProps {
  publicRepos: number;
  totalStars: number;
  followers: number;
}

export function GitHubStats({
  publicRepos,
  totalStars,
  followers,
}: GitHubStatsProps) {
  const stats = [
    {
      label: 'Public Repositories',
      value: publicRepos.toLocaleString(),
      detail: 'Non-fork & public codebases',
    },
    {
      label: 'Stars (Synced Repos)',
      value: totalStars.toLocaleString(),
      detail: 'Across highlighted public work',
    },
    {
      label: 'Followers',
      value: followers.toLocaleString(),
      detail: 'Open-source community',
    },
  ];

  return (
    <div className="grid grid-cols-1 divide-y divide-[var(--vi-outline-variant)] border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 px-5 py-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)]">
            {item.label}
          </span>
          <span className="font-display text-2xl font-medium tabular-nums text-[var(--vi-ink)]">
            {item.value}
          </span>
          <span className="font-body text-xs text-[var(--vi-ink-variant)]">
            {item.detail}
          </span>
        </div>
      ))}
    </div>
  );
}
