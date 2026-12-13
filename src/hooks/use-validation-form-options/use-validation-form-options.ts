import type {
  FormValidationTriggerOption,
  StandardSchemaV1,
} from '@tanstack/react-form';

import { formOptions } from '@tanstack/react-form';
import { useMemo } from 'react';

/**
 * Creates form options that will render validation errors after the first submission attempt and update errors on change.
 *
 * @example
 * const validationFormOptions = useValidationFormOptions({
 *   defaultValues: YOUR_DEFAULT_VALUES,
 *   schema: YOUR_SCHEMA,
 * });
 *
 * const form = useForm({
 *   ...validationFormOptions,
 *   formId: 'YOUR_FORM_UUID',
 *   onSubmit: async ({ value }) => {
 *     // ...
 *   },
 * });
 */
export const useValidationFormOptions = <
  TData extends Record<any, any>,
>(props: {
  defaultValues: TData;
  schema: StandardSchemaV1<TData>;
  validationTriggers?: FormValidationTriggerOption<TData, TData, 'form'>[];
}) => {
  const {
    defaultValues,
    schema,
    validationTriggers = [
      {
        trigger: 'change',
        when: ({ formApi }) => {
          // After the first submission attempt, validate every change.
          return formApi.state.submissionAttempts > 0;
        },
      },
    ],
  } = props;

  const formObject = useMemo(() => {
    return formOptions({
      defaultValues,
      validators: [
        {
          run: schema,
          triggers: validationTriggers,
        },
      ],
    });
  }, [defaultValues, validationTriggers]);

  return formObject;
};
