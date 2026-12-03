import type { PropsWithChildren } from 'react';

import { useFormatForDisplay } from '@tanstack/react-hotkeys';

import { Popover } from '#/components/Popover';
import { hotkeys } from '#/constants/app-hotkeys';

import type { PopoverPropsDef } from '../Popover/Popover.types';

export const HotkeyPopover = ({
  children,
  hotkey,
  ...rest
}: PropsWithChildren<
  { hotkey: keyof typeof hotkeys } & Omit<
    PopoverPropsDef,
    'description' | 'Trigger'
  >
>) => {
  const formatHotkey = useFormatForDisplay();
  const formattedSaveHotkey = formatHotkey(hotkeys[hotkey]);

  return (
    <Popover
      description={`Hotkey: ${formattedSaveHotkey}`}
      isTriggerButton
      Trigger={children}
      {...rest}
    />
  );
};
