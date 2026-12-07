import type { ButtonHTMLAttributes } from 'react';

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import type { ButtonPropsDef } from '../Button.types';

import { LoadingSpinner } from '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner';
import { Button } from '../Button';
import { buttonSizes, buttonVariants } from '../Button.constants';

vi.mock(
  '../../FullPageLoadingSpinner/components/LoadingSpinner/LoadingSpinner',
  {
    spy: true,
  },
);

let props: ButtonPropsDef = {
  text: 'TEST BUTTON',
};

const renderButton = () => {
  return render(<Button {...props} />);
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
          text: 'TEST_CONTENT',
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
    beforeEach(() => {
      props = {
        ...props,
        processing: true,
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
