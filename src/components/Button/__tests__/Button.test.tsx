import { describe, test, expect, beforeEach } from 'vitest';
import { render } from 'vitest-browser-react';

import type { ButtonPropsDef } from '../Button.types';

import { Button } from '../Button';

let props: ButtonPropsDef = {};

const renderButton = () => {
  return render(<Button {...props} />);
};

describe(`The ${Button.name} component`, () => {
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
});
