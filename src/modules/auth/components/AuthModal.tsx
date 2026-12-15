import React, { useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthModalStore } from '../store/useAuthModalStore';
import { AuthCard } from './AuthCard';
import { AuthShell } from './AuthShell';

export const AuthModal: React.FC = () => {
  const isOpen = useAuthModalStore((state) => state.isOpen);
  const mode = useAuthModalStore((state) => state.mode);
  const redirectUrl = useAuthModalStore((state) => state.redirectUrl);
  const onSuccessCallback = useAuthModalStore((state) => state.onSuccessCallback);
  const closeModal = useAuthModalStore((state) => state.closeModal);
  const navigate = useNavigate();
  const pointerDownOnBackdrop = useRef(false);

  const isForcedPasswordChange = mode === 'forced_change_password';

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isForcedPasswordChange) {
        closeModal();
      }
    },
    [closeModal, isForcedPasswordChange]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const handleSuccess = () => {
    if (onSuccessCallback) {
      onSuccessCallback();
    } else if (redirectUrl) {
      navigate(redirectUrl, { replace: true });
    }
    closeModal();
  };

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    pointerDownOnBackdrop.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (pointerDownOnBackdrop.current && e.target === e.currentTarget && !isForcedPasswordChange) {
      closeModal();
    }
    pointerDownOnBackdrop.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 overflow-y-auto"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <AuthShell isModal={true} onClose={isForcedPasswordChange ? undefined : closeModal}>
        <AuthCard
          initialMode={mode}
          onSuccess={handleSuccess}
          onClose={closeModal}
          redirectUrl={redirectUrl}
          isModal={true}
        />
      </AuthShell>
    </div>
  );
};
