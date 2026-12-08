"use client";

import { Table, type TableProps } from "antd";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type PaginationConfig = Exclude<TableProps["pagination"], boolean | undefined>;

const DEFAULT_PAGINATION: PaginationConfig = {
  pageSize: 8,
  showSizeChanger: true,
  pageSizeOptions: ["5", "8", "10", "20"],
  showTotal: (total: number, range: [number, number]) =>
    `${range[0]}-${range[1]} of ${total}`,
};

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

function samePagination(
  a: TableProps["pagination"],
  b: TableProps["pagination"]
) {
  if (a === b) return true;
  if (a === false || b === false) return a === b;
  if (!a || !b || a === true || b === true) return a === b;
  return (
    a.pageSize === b.pageSize &&
    a.current === b.current &&
    a.showSizeChanger === b.showSizeChanger &&
    a.simple === b.simple &&
    a.disabled === b.disabled
  );
}

function useStablePagination(pagination: TableProps["pagination"]) {
  const ref = useRef<TableProps["pagination"]>(DEFAULT_PAGINATION);

  if (pagination === false) {
    ref.current = false;
    return false as const;
  }

  if (pagination == null || pagination === true) {
    ref.current = DEFAULT_PAGINATION;
    return DEFAULT_PAGINATION;
  }

  const merged: PaginationConfig = { ...DEFAULT_PAGINATION, ...pagination };
  if (samePagination(ref.current, merged)) {
    return ref.current;
  }
  ref.current = merged;
  return merged;
}

export function DataTable<T extends object>(
  props: TableProps<T> & { className?: string; panel?: boolean }
) {
  const { className, pagination, scroll, panel = true, ...rest } = props;
  const mergedPagination = useStablePagination(pagination);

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
        scroll={scroll ?? { x: 720 }}
        pagination={mergedPagination}
      />
    </div>
  );
}
