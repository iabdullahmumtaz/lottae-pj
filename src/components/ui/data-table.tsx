"use client";

import { Table, type TableProps } from "antd";
import { cn } from "@/lib/utils";

export function DataTable<T extends object>(
  props: TableProps<T> & { className?: string; panel?: boolean }
) {
  const { className, pagination, scroll, panel = true, ...rest } = props;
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
        pagination={
          pagination === false
            ? false
            : {
                pageSize: 8,
                showSizeChanger: true,
                pageSizeOptions: ["5", "8", "10", "20"],
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total}`,
                ...(typeof pagination === "object" ? pagination : {}),
              }
        }
      />
    </div>
  );
}
