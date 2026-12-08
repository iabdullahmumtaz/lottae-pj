"use client";

import { Table, type TableProps } from "antd";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

const DEFAULT_PAGINATION = {
  pageSize: 8,
  showSizeChanger: true,
  pageSizeOptions: ["5", "8", "10", "20"],
  showTotal: (total: number, range: [number, number]) =>
    `${range[0]}-${range[1]} of ${total}`,
};

export function DataTable<T extends object>(
  props: TableProps<T> & { className?: string; panel?: boolean }
) {
  const { className, pagination, scroll, panel = true, ...rest } = props;

  const mergedPagination = useMemo(() => {
    if (pagination === false) return false;
    if (typeof pagination === "object" && pagination) {
      return { ...DEFAULT_PAGINATION, ...pagination };
    }
    return DEFAULT_PAGINATION;
  }, [pagination]);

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
