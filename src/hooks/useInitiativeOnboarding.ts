import { useState, useCallback } from 'react';
import { putMerchantOnboardingRequest } from '../services/merchantService';
import { MIXPANEL_EVENTS, trackAnalyticsEvent } from '../services/analyticsService';
import { useAlert } from './useAlert';
import useScopedTranslation from './useScopedTranslation';

export type InitiativeForOnboarding = {
  initiativeId: string;
  initiativeName: string;
  description?: string;
};

export type UseInitiativeOnboardingResult = {
  modalOpen: boolean;
  selectedInitiative: InitiativeForOnboarding | null;
  isOnboardingLoading: boolean;
  openOnboardingModal: (initiative: InitiativeForOnboarding) => void;
  closeOnboardingModal: () => void;
  confirmOnboarding: () => Promise<void>;
};

export const useInitiativeOnboarding = (
  onSuccess?: (initiativeId: string) => void
): UseInitiativeOnboardingResult => {
  const {t} = useScopedTranslation();
  const {setAlert} = useAlert();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedInitiative, setSelectedInitiative] = useState<InitiativeForOnboarding | null>(
    null
  );
  const [isOnboardingLoading, setIsOnboardingLoading] = useState(false);

  const openOnboardingModal = useCallback((initiative: InitiativeForOnboarding) => {
    setSelectedInitiative(initiative);
    setModalOpen(true);
  }, []);

  const closeOnboardingModal = useCallback(() => {
    setModalOpen(false);
    setTimeout(() => setSelectedInitiative(null), 300);
  }, []);

  const confirmOnboarding = useCallback(async () => {
    if (!selectedInitiative) {
      return;
    }

    setIsOnboardingLoading(true);
    try {
      await putMerchantOnboardingRequest(selectedInitiative.initiativeId);
      trackAnalyticsEvent(MIXPANEL_EVENTS.BONUS_ACCEPTANCE_SUCCESS);
      closeOnboardingModal();
      setAlert({
        isOpen: true,
        severity: 'success',
        title: t('pages.initiativesList.onboarding.successTitle', {initiativeName: selectedInitiative.initiativeName})
      });
      onSuccess?.(selectedInitiative.initiativeId);
    } catch {
      trackAnalyticsEvent(MIXPANEL_EVENTS.BONUS_ACCEPTANCE_DENIED);
      closeOnboardingModal();
      setAlert({
        isOpen: true,
        severity: 'error',
        title: t('pages.initiativesList.onboarding.errorTitle'),
      });
    } finally {
      setIsOnboardingLoading(false);
    }
  }, [selectedInitiative, closeOnboardingModal, onSuccess]);

  return {
    modalOpen,
    selectedInitiative,
    isOnboardingLoading,
    openOnboardingModal,
    closeOnboardingModal,
    confirmOnboarding,
  };
};

export default useInitiativeOnboarding;
