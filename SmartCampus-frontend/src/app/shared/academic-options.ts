export const ACCESS_TOKEN_KEY = 'access_token';
export const USER_STORAGE_KEY = 'user';

export const SEMESTERS: readonly string[] = [
  'Semestre 1',
  'Semestre 2',
  'Semestre 3',
  'Semestre 4',
  'Semestre 5',
  'Semestre 6',
];

export const NIVEAUX: readonly string[] = [
  '1ère année',
  '2ème année',
  '3ème année',
];

export const SESSION_TYPES: readonly { value: string; label: string }[] = [
  { value: 'NORMAL', label: 'Session Normale' },
  { value: 'RATTRAPAGE', label: 'Session Rattrapage' },
];

export function generateAcademicYears(yearsBack = 3, yearsForward = 2): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let i = -yearsBack; i <= yearsForward; i++) {
    const start = currentYear + i;
    years.push(`${start}-${start + 1}`);
  }
  return years;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
