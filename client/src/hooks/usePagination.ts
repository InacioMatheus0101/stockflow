import { useState } from "react";

export interface PaginationState {
  page: number;
  size: number;
}

export const usePagination = (initialSize: number = 10) => {
  const [pagination, setPagination] = useState<PaginationState>({
    page: 0,
    size: initialSize,
  });

  const setPage = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const setSize = (size: number) => {
    setPagination((prev) => ({ ...prev, page: 0, size }));
  };

  const reset = () => {
    setPagination({ page: 0, size: initialSize });
  };

  return {
    page: pagination.page,
    size: pagination.size,
    setPage,
    setSize,
    reset,
  };
};
