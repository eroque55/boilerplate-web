export const queryKeys = {
  user: {
    me: ['user', 'me'] as const,
  },
} as const;

type ExtractQueryKey<T> = T extends (...args: never[]) => infer R ? R : T;

export type TQueryKey = {
  [K in keyof typeof queryKeys]: {
    [P in keyof (typeof queryKeys)[K]]: ExtractQueryKey<
      (typeof queryKeys)[K][P]
    >;
  }[keyof (typeof queryKeys)[K]];
}[keyof typeof queryKeys];
