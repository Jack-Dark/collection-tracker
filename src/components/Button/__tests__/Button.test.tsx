import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { RenderOptions } from 'vitest-browser-react';

import { QueryClient } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { AllProviders } from '#/routes/__root';

import type { ButtonPropsDef } from '../Button.types';

import { LoadingSpinner } from '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner';
import { Button } from '../Button';
import { buttonSizes, buttonVariants } from '../Button.constants';

vi.mock(
  '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner',
  { spy: true },
);

let props: ButtonPropsDef = {
  text: '[MOCK TEXT]',
};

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

const renderButton = (options?: Omit<RenderOptions, 'wrapper'>) => {
  return renderWithProviders(<Button {...props} />, options);
};

describe(`The ${Button.name} component`, () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  describe('when text is', () => {
    describe('undefined', () => {
      beforeEach(() => {
        props = {
          ...props,
          text: undefined,
        };
      });
      const expectedType = 'button';
      test(`should have the "${expectedType}" text`, async () => {
        const { getByRole } = await renderButton();

        expect(getByRole('button')).toBeInTheDocument();
        expect(getByRole('button')).not.toHaveTextContent();
      });
    });

    describe(`provided`, () => {
      beforeEach(() => {
        props = {
          text: '[MOCK TEXT]',
        };
      });

      test(`should render the text`, async () => {
        const { getByRole } = await renderButton();

        expect(getByRole('button')).toHaveTextContent(props.text);
      });
    });
  });

  describe('when disabled is true', () => {
    beforeEach(() => {
      props = {
        ...props,
        disabled: true,
      };
    });
    test('should disable the button', async () => {
      const { getByRole } = await renderButton();

      expect(getByRole('button')).toHaveAttribute('disabled', '');
    });
  });

  describe('when processing is true', () => {
    const processing = true;

    beforeEach(() => {
      props = {
        ...props,
        processing,
      };
    });

    test('should disable the button', async () => {
      const { getByRole } = await renderButton();

      expect(getByRole('button')).toHaveAttribute('disabled', '');
    });

    test('should render the LoadingSpinner', async () => {
      await renderButton();
      expect(LoadingSpinner).toHaveBeenCalledTimes(1);
    });

    describe('when iconPosition is', () => {
      describe('not provided', () => {
        beforeEach(() => {
          props = {
            iconPosition: undefined,
            processing,
            text: '[MOCK TEXT]',
          };
        });

        test('should load the LoadingSpinner icon before the text', async () => {
          const { getByRole } = await renderButton();

          const LoadingSpinner = getByRole('status');

          expect(LoadingSpinner).toBeInTheDocument();

          const LoadingSpinnerWrapper = LoadingSpinner.element().parentElement;

          expect(LoadingSpinnerWrapper?.nextSibling?.textContent).toBe(
            props.text,
          );
        });
      });

      describe('left', () => {
        beforeEach(() => {
          props = {
            iconPosition: 'left',
            processing,
            text: '[MOCK TEXT]',
          };
        });

        test('should load the LoadingSpinner icon before the text', async () => {
          const { getByRole } = await renderButton();

          const LoadingSpinner = getByRole('status');

          expect(LoadingSpinner).toBeInTheDocument();

          const LoadingSpinnerWrapper = LoadingSpinner.element().parentElement;

          expect(LoadingSpinnerWrapper?.nextSibling?.textContent).toBe(
            props.text,
          );
        });
      });
      describe('right', () => {
        beforeEach(() => {
          props = {
            iconPosition: 'right',
            processing,
            text: '[MOCK TEXT]',
          };
        });

        test('should load the LoadingSpinner icon after the text', async () => {
          const { getByRole } = await renderButton();

          const LoadingSpinner = getByRole('status');

          expect(LoadingSpinner).toBeInTheDocument();

          const LoadingSpinnerWrapper = LoadingSpinner.element().parentElement;

          expect(LoadingSpinnerWrapper?.previousSibling?.textContent).toBe(
            props.text,
          );
        });
      });
    });
  });
  describe('when processing is false', () => {
    beforeEach(() => {
      props = {
        ...props,
        processing: false,
      };
    });

    test('should not render the LoadingSpinner', async () => {
      await renderButton();
      expect(LoadingSpinner).not.toHaveBeenCalled();
    });
  });

  describe('when the size is', () => {
    describe('undefined', () => {
      beforeEach(() => {
        props = {
          ...props,
          size: undefined,
        };
      });
      const expectedClassName = 'btn-sm md:btn-md';
      test(`should apply the "${expectedClassName}" class name`, async () => {
        const { getByRole } = await renderButton();

        expect(getByRole('button')).toHaveClass(expectedClassName);
      });
    });

    buttonSizes.map((size) => {
      describe(`"${size}"`, () => {
        beforeEach(() => {
          props = {
            ...props,
            size,
          };
        });

        const expectedClassName = `btn-${size}`;
        test(`should apply the "${expectedClassName}" class name`, async () => {
          const { getByRole } = await renderButton();

          expect(getByRole('button')).toHaveClass(expectedClassName);
        });
      });
    });
  });

  describe('when the type is', () => {
    describe('undefined', () => {
      beforeEach(() => {
        props = {
          ...props,
          type: undefined,
        };
      });
      const expectedType = 'button';
      test(`should have the "${expectedType}" type`, async () => {
        const { getByRole } = await renderButton();

        expect(getByRole('button')).toHaveAttribute('type', expectedType);
      });
    });

    const buttonTypes: ButtonHTMLAttributes<unknown>['type'][] = [
      'button',
      'submit',
      'reset',
    ];
    buttonTypes.map((type) => {
      describe(`"${type}"`, () => {
        beforeEach(() => {
          props = {
            ...props,
            type,
          };
        });

        test(`should have the "${type}" type`, async () => {
          const { getByRole } = await renderButton();

          expect(getByRole('button')).toHaveAttribute('type', type);
        });
      });
    });
  });

  describe('when the variant is', () => {
    describe('undefined', () => {
      beforeEach(() => {
        props = {
          ...props,
          variant: undefined,
        };
      });
      const expectedClassName = 'btn-primary';
      test(`should apply the "${expectedClassName}" class name`, async () => {
        const { getByRole } = await renderButton();

        expect(getByRole('button')).toHaveClass(expectedClassName);
      });
    });

    buttonVariants.map((variant) => {
      describe(`"${variant}"`, () => {
        beforeEach(() => {
          props = {
            ...props,
            variant,
          };
        });

        const expectedClassName = `btn-${variant.toLowerCase()}`;
        test(`should apply the "${expectedClassName}" class name`, async () => {
          const { getByRole } = await renderButton();

          expect(getByRole('button')).toHaveClass(expectedClassName);
        });
      });
    });
  });
});
