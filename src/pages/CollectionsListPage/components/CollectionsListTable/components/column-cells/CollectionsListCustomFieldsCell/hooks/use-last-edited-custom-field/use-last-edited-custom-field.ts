import { createAtom, useAtom } from '@tanstack/react-store';

import type { CustomFieldFormSchemaDef } from '#/api/routes/custom-fields/custom-fields.types';

const lastEditedCustomFieldIndex = createAtom<number | undefined>(undefined);
const lastEditedCustomFieldData = createAtom<
  CustomFieldFormSchemaDef | undefined
>(undefined);

export const useLastEditedCustomField = () => {
  const [index, setIndex] = useAtom(lastEditedCustomFieldIndex);
  const [data, setData] = useAtom(lastEditedCustomFieldData);

  return {
    data,
    index,
    setData,
    setIndex,
  };
};
