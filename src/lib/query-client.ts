import { QueryCache, QueryClient } from '@tanstack/react-query';
import { errorMessage, isAbortError, notifyError } from '@/lib/errors';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (isAbortError(error) || query.meta?.silentError) return;
      const title = query.meta?.errorTitle;
      notifyError(
        typeof title === 'string' ? title : 'Не удалось загрузить данные',
        errorMessage(error),
      );
    },
  }),
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30_000,
    },
  },
});
