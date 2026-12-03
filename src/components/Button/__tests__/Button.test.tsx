import { describe, test, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { Button } from '../Button';

describe(`The ${Button.name} component`, () => {
  describe('when disabled', () => {
    test('should disable the button', async () => {
      const { getByRole } = await render(<Button name="test" />);

      expect(getByRole('button')).toHaveAttribute('disabled', true);
    });
  });
});
