/* eslint-disable @typescript-eslint/consistent-type-definitions -- module augmentation only merges into an interface, never into a type */
import { TQueryKey } from '@/constants/queryKeys';
import '@tanstack/react-query';

declare module '@tanstack/react-query' {
  interface Register {
    queryKey: TQueryKey;
    mutationMeta: {
      invalidateQueries?: TQueryKey;
      suppressErrorModal?: boolean;
    };
  }
}
