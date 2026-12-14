import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { useAuthStore } from '../store/useAuthStore';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect');
  const user = useAuthStore((state) => state.user);
  const initialMode = user?.mustChangePassword ? 'forced_change_password' : 'login';

  return (
    <AuthCard
      key={initialMode}
      initialMode={initialMode}
      redirectUrl={redirectUrl}
      isModal={false}
    />
  );
};
