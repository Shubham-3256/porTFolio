export const ACTIVE_DISCIPLINE_SLUGS = [
  'machine-learning', 'deep-learning', 'data-science', 'generative-ai-llms',
] as const;

export function isActiveDiscipline(slug: string): slug is (typeof ACTIVE_DISCIPLINE_SLUGS)[number] {
  return ACTIVE_DISCIPLINE_SLUGS.some((active) => active === slug);
}
