import type { ReactNode } from 'react';
import type { RenderOptions } from 'vitest-browser-react';

import { QueryClient } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render } from 'vitest-browser-react';

import { AllProviders } from '#/routes/__root';

const testQueryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      retry: false,
    },
    queries: {
      retry: false,
    },
  },
});

export const renderWithProviders = (
  ui: ReactNode,
  options: Omit<RenderOptions, 'wrapper'> & {
    context?: {
      theme?: 'dark';
      user?: {
        email: string;
        emailVerified: boolean;
        id: string;
        impersonatedBy: string | null | undefined;
        name: string;
        role: string | null | undefined;
      };
    };
    queryClient?: QueryClient;
  } = {},
) => {
  const { context, queryClient = testQueryClient, ...rest } = options;

  const rootRoute = createRootRoute({
    component: () => {
      return <AllProviders queryClient={queryClient}>{ui}</AllProviders>;
    },
    errorComponent: () => {
      return <>The test failed with an error.</>;
    },
    loader: () => {
      return {
        theme: 'dark',
        user: {
          email: 'MOCK_USER@EMAIL.COM',
          emailVerified: true,
          id: '1234657890',
          impersonatedBy: undefined,
          name: 'MOCK USER',
          role: 'user',
        },
        ...context,
      };
    },
  });

  const indexRoute = createRoute({
    getParentRoute: () => {
      return rootRoute;
    },
    path: '/',
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/'] }),
    routeTree: rootRoute.addChildren([indexRoute]),
  });

  return render(ui, {
    wrapper: () => {
      return <RouterProvider router={router} />;
    },
    ...rest,
  });
};
