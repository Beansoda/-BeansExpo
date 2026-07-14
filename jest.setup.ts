import type { ReactNode } from 'react';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  })),
  Redirect: ({ href }: { href: string }) => href,
  Stack: Object.assign(
    ({ children }: { children: ReactNode }) => children,
    { Screen: () => null },
  ),
}));
