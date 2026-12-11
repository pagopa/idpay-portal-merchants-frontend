import useScopedTranslation from './useScopedTranslation';

const parseBooleanFlag = (value: unknown, fallback: boolean, key: string): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    if (value === key) {
      return fallback;
    }

    return value.toLowerCase() === 'true';
  }

  return fallback;
};

export const useInitiativeFeatureFlags = (): { showRevokedStatus: boolean } => {
  const { t } = useScopedTranslation({ fileName: 'config' });

  const showRevokedStatus = parseBooleanFlag(
    t('features.showRevokedStatus', { defaultValue: false as any }),
    false,
    'features.showRevokedStatus'
  );

  return { showRevokedStatus };
};

export default useInitiativeFeatureFlags;

