import type { ButtonHTMLAttributes } from 'react';
import type { RenderOptions } from 'vitest-browser-react';

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';

import type { ButtonPropsDef } from '../Button.types';

import { renderWithProviders } from '../../../__tests__/render-with-providers';
import { LoadingSpinner } from '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner';
import { Button } from '../Button';
import { buttonSizes, buttonVariants } from '../Button.constants';

vi.mock(
  '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner',
  { spy: true },
);

const mockIconTestId = 'MOCK_ICON';

let props: ButtonPropsDef = {
  text: '[MOCK TEXT]',
};

const renderButton = (options?: Omit<RenderOptions, 'wrapper'>) => {
  return renderWithProviders(<Button {...props} />, options);
};

describe(`The ${Button.name} component`, () => {
  beforeEach(() => {
    props = {
      text: '[MOCK TEXT]',
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('when text is', () => {
    describe('not provided', () => {
      beforeEach(() => {
        props = {
          ...props,
          text: undefined,
        };
      });

      test(`should render a button without text`, async () => {
        const { getByRole } = await renderButton();

        const button = getByRole('button');

        expect(button).toBeInTheDocument();
        expect(button).not.toHaveTextContent();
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

        const button = getByRole('button');

        expect(button).toHaveTextContent(props.text);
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

      const button = getByRole('button');

      expect(button).toHaveAttribute('disabled', '');
    });
  });

  describe('when processing is', () => {
    describe('true', () => {
      // ? extracted out to avoid spreading props below which will cause TS conflicts
      const processing = true;
      beforeEach(() => {
        props = {
          ...props,
          processing: true,
        };
      });

      test('should disable the button', async () => {
        const { getByRole } = await renderButton();

        const button = getByRole('button');

        expect(button).toHaveAttribute('disabled', '');
      });

      describe('when an icon is provided', () => {
        beforeEach(() => {
          props = {
            ...props,
            icon: <div data-testid={mockIconTestId} />,
          };
        });

        test('should not load the icon', async () => {
          const { getByTestId } = await renderButton();

          const Icon = getByTestId(mockIconTestId);

          expect(Icon).not.toBeInTheDocument();
        });
      });

      test('should render the LoadingSpinner', async () => {
        await renderButton();

        expect(LoadingSpinner).toHaveBeenCalledTimes(1);
      });

      describe('when an icon is not provided', () => {
        beforeEach(() => {
          props = {
            ...props,
            icon: undefined,
          };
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

              const LoadingSpinnerWrapper =
                LoadingSpinner.element().parentElement;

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

              const LoadingSpinnerWrapper =
                LoadingSpinner.element().parentElement;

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

              const LoadingSpinnerWrapper =
                LoadingSpinner.element().parentElement;

              expect(LoadingSpinnerWrapper?.previousSibling?.textContent).toBe(
                props.text,
              );
            });
          });
        });
      });
    });

    describe('false', () => {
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

      describe('when an icon is provided', () => {
        beforeEach(() => {
          props = {
            ...props,
            icon: <div data-testid={mockIconTestId} />,
          };
        });

        describe('when iconPosition is', () => {
          describe('left', () => {
            beforeEach(() => {
              props = {
                ...props,
                iconPosition: 'left',
              };
            });

            test('should load the icon before the text', async () => {
              const { getByTestId } = await renderButton();

              const Icon = getByTestId(mockIconTestId);

              expect(Icon).toBeInTheDocument();

              const IconWrapper = Icon.element();

              expect(IconWrapper?.nextSibling?.textContent).toBe(props.text);
            });
          });

          describe('right', () => {
            beforeEach(() => {
              props = {
                ...props,
                iconPosition: 'right',
              };
            });

            test('should load the icon after the text', async () => {
              const { getByTestId } = await renderButton();

              const Icon = getByTestId(mockIconTestId);

              expect(Icon).toBeInTheDocument();

              const IconWrapper = Icon.element();

              expect(IconWrapper?.previousSibling?.textContent).toBe(
                props.text,
              );
            });
          });
        });
      });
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
