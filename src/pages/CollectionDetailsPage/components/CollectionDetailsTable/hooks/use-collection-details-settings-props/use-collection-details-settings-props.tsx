import type { PropsWithChildren } from 'react';

import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { useParams, useRouter, useSearch } from '@tanstack/react-router';
import formatDate, { masks } from 'dateformat';
import { json2csv } from 'json-2-csv';
import { useMemo } from 'react';

import type { MenuItemDef } from '#/components/MoreMenu/MoreMenu.types';
import type { TableSettingsMenuPropsDef } from '#/components/Table/components/TableSettingsMenu/TableSettingsMenu.types';

import { createCloudinaryUrl } from '#/api/routes/cloudinary/cloudinary-url';
import { downloadCollectionDetailsByIdServerFn } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.serverFn';
import { useSpinner } from '#/components/FullPageLoadingSpinner/useSpinner';

import { EnableAutoPopulateCustomFieldValuesLabel } from './components/EnableAutoPopulateCustomFieldValuesLabel';
import { FormatLabelWithIcon } from './components/FormatLabelWithIcon';
import { IgnoreSortArticlesLabel } from './components/IgnoreSortArticlesLabel';
import { useEnableAutoPopulateCustomFieldValues } from './hooks/use-enable-auto-populate-custom-field-values';
import { useIgnoreSortArticles } from './hooks/use-ignore-sort-articles';

export const useCollectionDetailsSettingsProps = () => {
  const { ignoreSortArticles, setIgnoreSortArticles } = useIgnoreSortArticles();

  const MemoizedIgnoreSortArticlesLabel = useMemo(() => {
    return IgnoreSortArticlesLabel;
  }, []);

  const MemoizedEnableAutoPopulateCustomFieldValuesLabel = useMemo(() => {
    return EnableAutoPopulateCustomFieldValuesLabel;
  }, []);

  const {
    enableAutoPopulateCustomFieldValues,
    setEnableAutoPopulateCustomFieldValues,
  } = useEnableAutoPopulateCustomFieldValues();

  const router = useRouter();

  const downloadDataCsv = useGetDownloadCollectionDataCsv();

  const items = [
    {
      active: ignoreSortArticles,
      closeOnClick: false,
      key: 'ignore-sort-articles',
      Label: MemoizedIgnoreSortArticlesLabel,
      onClick: () => {
        setIgnoreSortArticles(!ignoreSortArticles);
      },
    },
    {
      active: enableAutoPopulateCustomFieldValues,
      closeOnClick: false,
      key: 'auto-populate',
      Label: MemoizedEnableAutoPopulateCustomFieldValuesLabel,
      onClick: async () => {
        setEnableAutoPopulateCustomFieldValues(
          !enableAutoPopulateCustomFieldValues,
        );
        router.invalidate();
      },
    },
    {
      key: 'download-data',
      Label: (
        <FormatLabelWithIcon Icon={<DownloadIcon />}>
          <p>Download collection to CSV</p>
        </FormatLabelWithIcon>
      ),
      onClick: downloadDataCsv,
    },
    {
      disabled: true,
      key: 'upload-data',
      Label: (
        // TODO - FUTURE FEATURE: ADD UPLOAD DATA SUPPORT
        <FormatLabelWithIcon Icon={<UploadIcon />}>
          <p>Upload CSV to collection</p>
          <p>(coming soon)</p>
        </FormatLabelWithIcon>
      ),
    },
  ] satisfies MenuItemDef[];

  return {
    items,
  } satisfies TableSettingsMenuPropsDef;
};

export const FormatLabelWithStatusIcon = (
  props: PropsWithChildren<{ active?: boolean }>,
) => {
  const { active, children } = props;

  return (
    <FormatLabelWithIcon Icon={active ? <CheckIcon /> : <CloseIcon />}>
      {children}
    </FormatLabelWithIcon>
  );
};

const downloadFile = (
  content: string,
  fileName: `${string}.${string}`,
  mimeType = 'text/plain',
) => {
  const blob = new Blob([content], { type: mimeType });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const useGetDownloadCollectionDataCsv = () => {
  const { id } = useParams({ from: '/_protected/collections/$id' });
  const search = useSearch({ from: '/_protected/collections/$id' });
  const collectionId = Number(id);

  const { onInterceptRequest } = useSpinner();

  return async () => {
    await onInterceptRequest(async () => {
      const { collection, items } = await downloadCollectionDetailsByIdServerFn(
        {
          data: {
            collectionId,
            params: {
              ...search,
              limit: 1000,
            },
          },
        },
      );

      const customFieldKeyNames: string[] = [];

      const customFields = Object.values(collection.customFields);
      const formattedItems = items.map(
        ({ customFieldValues, images, ...rest }, itemIndex) => {
          const formattedCustomFields = customFields.reduce<
            Record<string, boolean | number | string>
          >((acc, customFieldDetails) => {
            const customFieldValueDetails =
              customFieldValues[customFieldDetails.id];
            if (customFieldValueDetails) {
              const { valueBoolean, valueNumber, valueText } =
                customFieldValueDetails;
              const { name } = customFieldDetails;

              const keyName = `Custom_Field.${name}`;

              if (itemIndex === 0) {
                customFieldKeyNames.push(keyName);
              }

              return {
                ...acc,
                [keyName]: valueNumber ?? valueText ?? !!valueBoolean,
              };
            } else {
              return acc;
            }
          }, {});

          const formattedImages = images.map((publicId) => {
            return createCloudinaryUrl({ publicId });
          });

          return {
            ...rest,
            images: formattedImages,
            ...formattedCustomFields,
          };
        },
      );

      const downloadData = json2csv(formattedItems, {
        keys: [
          'id',
          'name',
          'images',
          ...customFieldKeyNames,
          'isSpecialEdition',
          'editionDetails',
          'notes',
          'createdAt',
          'collectionId',
        ],
        trimHeaderFields: true,
      });

      const downloadFileName =
        `${collection.name} - ${formatDate(Date.now(), masks.mediumDate)}.csv` satisfies `${string}.${string}`;
      await downloadFile(downloadData, downloadFileName);
    });
  };
};
