import { useState, useEffect } from 'react';
import { usePlants } from './usePlants';
import { useAuth } from './useAuth';

export const useFirstPlantModal = () => {
  const [showModal, setShowModal] = useState(false);
  const [hasShownModal, setHasShownModal] = useState(false);
  const { plants, loading } = usePlants();
  const { user } = useAuth();

  useEffect(() => {
    // Only check if user is authenticated and plants are loaded
    if (!user || loading || hasShownModal) return;

    // Check if this is their first plant (exactly 1 plant)
    if (plants.length === 1) {
      // Check if we've already shown the modal for this user
      const modalShownKey = `upgrade-modal-shown-${user.id}`;
      const hasShown = localStorage.getItem(modalShownKey);
      
      if (!hasShown) {
        setShowModal(true);
        setHasShownModal(true);
        localStorage.setItem(modalShownKey, 'true');
      }
    }
  }, [plants.length, loading, user, hasShownModal]);

  const closeModal = () => {
    setShowModal(false);
  };

  const handleContinueFree = () => {
    setShowModal(false);
    // Maybe track this event for analytics
  };

  const handleUpgrade = (planName: string) => {
    setShowModal(false);
    // Navigate to pricing page or start checkout process
    window.location.href = '/pricing';
  };

  return {
    showModal,
    closeModal,
    handleContinueFree,
    handleUpgrade
  };
};