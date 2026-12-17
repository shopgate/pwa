import { Router, Stack } from '@virtuous/conductor';

/**
 * `@virtuous/conductor` ships types for the `Router` and `Stack` classes but not for the singleton
 * instances it exports at runtime. Declared here so that TypeScript consumers can use them.
 */
declare module '@virtuous/conductor' {
  export const router: Router;
  export const stack: Stack;
}
