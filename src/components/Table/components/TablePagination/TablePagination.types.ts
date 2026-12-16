export type TablePaginationPropsDef = {
  limit?: {
    onChange: (limit: number) => void | Promise<void>;
    value: number;
  };
  matchingRecords: number;
  page?: {
    max: number;
    onChange: (limit: number) => void | Promise<void>;
    value: number;
  };
};
