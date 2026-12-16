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
      detail: 'Published codebases',
    },
    {
      label: 'Stars (Displayed Repos)',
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
    <div className="grid grid-cols-1 divide-y divide-border rounded-sm border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 px-5 py-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            {item.label}
          </span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">
            {item.value}
          </span>
          <span className="font-body text-xs text-text-secondary">
            {item.detail}
          </span>
        </div>
      ))}
    </div>
  );
}
