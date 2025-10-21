import { ReactNode } from "react";

export type Primitive = string | number | boolean | Date | null | undefined;

export type AggregatorName = "sum" | "avg" | "min" | "max" | "count";

export interface ColumnDef<T extends object = any> {
    field: keyof T;
    headerName: string;
    width?: number;
    minWidth?: number;
    maxWidth?: number;
    sortable?: boolean;
    filterable?: boolean;
    resizable?: boolean;
    reorderable?: boolean;
    sticky?: "left" | "right";
    align?: "left" | "center" | "right";
    renderCell?: (row: T, value: Primitive) => ReactNode;
    formatter?: (value: Primitive) => string;
    aggregate?: AggregatorName;
    className?: string;
}

export interface DataGridToolbar {
    search?: boolean;
    exportCsv?: boolean;
    densitySwitch?: boolean;
}

export interface DataGridTheme {
    density?: "default" | "compact" | "comfortable";
    zebra?: boolean;
    bordered?: boolean;
    stickyHeader?: boolean;
    stickyColumns?: boolean;
}

export interface DataGridProps<T extends object = any> {
    data: T[];
    columns: ColumnDef<T>[];
    rowKey?: keyof T;
    pageSize?: number;
    enablePagination?: boolean;
    defaultSort?: keyof T;
    defaultSortDir?: "asc" | "desc";
    toolbar?: DataGridToolbar;
    theme?: DataGridTheme;
    className?: string;
    onRowClick?: (row: T) => void;
}