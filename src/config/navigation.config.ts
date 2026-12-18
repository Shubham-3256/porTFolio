export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export const HOME_SECTIONS = {
  about: { id: 'about', label: 'Background', href: '/#about' },
  disciplines: { id: 'skills', label: 'Expertise', href: '/#skills' },
  'open-source': { id: 'open-source', label: 'Open Source', href: '/#open-source' },
  contact: { id: 'contact', label: 'Contact', href: '/#contact' },
} as const satisfies Record<string, NavItem>;

type HomeSection = keyof typeof HOME_SECTIONS;
export const HOME_SECTION_KEYS = ['about', 'disciplines', 'open-source', 'contact'] as const;
export const NAVIGATION_CONFIG: readonly NavItem[] = HOME_SECTION_KEYS.map((key) => HOME_SECTIONS[key]);

export function normalizeSectionOrder(values: readonly string[]): HomeSection[] {
  const active = values.filter((value): value is HomeSection =>
    HOME_SECTION_KEYS.some((key) => key === value),
  );
  return Array.from(new Set([...active, ...HOME_SECTION_KEYS]));
}
