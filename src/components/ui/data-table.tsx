"use client";

import { Table, type TablePaginationConfig, type TableProps } from "antd";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type PaginationConfig = TablePaginationConfig;

const DEFAULT_PAGINATION: PaginationConfig = {
  pageSize: 8,
  showSizeChanger: true,
  pageSizeOptions: ["5", "8", "10", "20"],
  showTotal: (total: number, range: [number, number]) =>
    `${range[0]}-${range[1]} of ${total}`,
};

const DEFAULT_SCROLL = { x: 720 };

/** Stable pagination objects — never pass inline `{ pageSize: n }` to Ant Design Table. */
export const PAGINATION_5: PaginationConfig = { pageSize: 5 };
export const PAGINATION_8: PaginationConfig = {
  ...DEFAULT_PAGINATION,
  pageSize: 8,
};
export const PAGINATION_10: PaginationConfig = {
  ...DEFAULT_PAGINATION,
  pageSize: 10,
};

export const EMPTY_LOCALE = {
  emptyText: "No data",
} as const;

function samePaginationConfig(a: PaginationConfig, b: PaginationConfig) {
  return (
    a.pageSize === b.pageSize &&
    a.current === b.current &&
    a.showSizeChanger === b.showSizeChanger &&
    a.simple === b.simple &&
    a.disabled === b.disabled
  );
}

function useStablePagination(
  pagination: TableProps["pagination"]
): false | PaginationConfig {
  const ref = useRef<false | PaginationConfig>(DEFAULT_PAGINATION);

  if (pagination === false) {
    ref.current = false;
    return false;
  }

  if (pagination == null) {
    ref.current = DEFAULT_PAGINATION;
    return DEFAULT_PAGINATION;
  }

  const merged: PaginationConfig = { ...DEFAULT_PAGINATION, ...pagination };
  const prev = ref.current;
  if (prev !== false && samePaginationConfig(prev, merged)) {
    return prev;
  }
  ref.current = merged;
  return merged;
}

export function DataTable<T extends object>(
  props: TableProps<T> & { className?: string; panel?: boolean }
) {
  const { className, pagination, scroll, panel = true, ...rest } = props;
  const mergedPagination = useStablePagination(pagination);
  const stableScroll = scroll ?? DEFAULT_SCROLL;

  return (
    <div
      className={cn(
        panel && "lottae-panel",
        "lottae-table-wrap overflow-hidden",
        className
      )}
    >
      <Table<T>
        {...rest}
        scroll={stableScroll}
        pagination={mergedPagination}
      />
    </div>
  );
}
