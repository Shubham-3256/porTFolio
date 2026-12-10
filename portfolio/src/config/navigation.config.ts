export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export const NAVIGATION_CONFIG: readonly NavItem[] = [
  { id: 'about', label: 'About', href: '/#about' },
  { id: 'projects', label: 'Projects', href: '/#projects' },
  { id: 'research', label: 'Research', href: '/#research' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
];
