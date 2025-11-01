export const VERSION = {
  number: '1.0',
  status: 'beta' as 'stable' | 'beta' | 'alpha',
  build: 1,
  full: 'v1.0 Beta 1'
} as const;

export function getVersionDisplay(): string {
  const statusLabel = VERSION.status === 'stable' 
    ? '' 
    : ` ${VERSION.status.charAt(0).toUpperCase() + VERSION.status.slice(1)} ${VERSION.build}`;
  
  return `v${VERSION.number}${statusLabel}`;
}

export function getVersionBadgeColor(): { bg: string; text: string; border: string } {
  switch (VERSION.status) {
    case 'stable':
      return {
        bg: 'bg-success-100 dark:bg-success-900/30',
        text: 'text-success-700 dark:text-success-400',
        border: 'border-success-300 dark:border-success-700'
      };
    case 'beta':
      return {
        bg: 'bg-warning-100 dark:bg-warning-900/30',
        text: 'text-warning-700 dark:text-warning-400',
        border: 'border-warning-300 dark:border-warning-700'
      };
    case 'alpha':
      return {
        bg: 'bg-error-100 dark:bg-error-900/30',
        text: 'text-error-700 dark:text-error-400',
        border: 'border-error-300 dark:border-error-700'
      };
  }
}
