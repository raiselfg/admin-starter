import { createFileRoute, redirect } from '@tanstack/react-router';
import {
  consumeSessionUnauthenticated,
  sessionQuery,
} from '@/features/auth/auth-api';
import { LoginPage } from '@/features/auth/components/login-page';
import { queryClient } from '@/lib/query-client';

export const Route = createFileRoute('/auth/login')({
  beforeLoad: async () => {
    if (consumeSessionUnauthenticated()) return;
    try {
      await queryClient.query(sessionQuery);
    } catch {
      return;
    }
    throw redirect({ to: '/' });
  },
  component: LoginPage,
});
