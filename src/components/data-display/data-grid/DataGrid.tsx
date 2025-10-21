"use client";

import * as React from "react";
import "./styles.css";
import { cn } from "../../../utils/cn";
import type { DataGridProps, ColumnDef, Primitive } from "./types";
import { formatValue, exportToCsv } from "./utils";
import { aggregators } from "./aggregators";

export function DataGrid<T extends object = any>({
    data,
    columns,
    rowKey,
    pageSize = 10,
    enablePagination = true,
    defaultSort,
    defaultSortDir = "asc",
    toolbar = { search: true, exportCsv: true, densitySwitch: true },
    theme,
    className,
    onRowClick,
}: DataGridProps<T>) {
    const resolvedTheme = React.useMemo(
        () => ({
            density: theme?.density ?? "default",
            zebra: theme?.zebra ?? true,
            bordered: theme?.bordered ?? true,
            stickyHeader: theme?.stickyHeader ?? true,
            stickyColumns: theme?.stickyColumns ?? true,
        }),
        [theme?.density, theme?.zebra, theme?.bordered, theme?.stickyHeader, theme?.stickyColumns]
    );

    // --- state
    const [sortField, setSortField] = React.useState<keyof T | null>(defaultSort || null);
    const [sortDir, setSortDir] = React.useState<"asc" | "desc">(defaultSortDir);
    const [filter, setFilter] = React.useState("");
    const [currentPage, setCurrentPage] = React.useState(1);
    const [density, setDensity] = React.useState(resolvedTheme.density);

    React.useEffect(() => {
        setDensity(resolvedTheme.density);
    }, [resolvedTheme.density]);

    // --- search & sort
    const filteredData = React.useMemo(() => {
        if (!filter) return data;
        const q = filter.toLowerCase();
        return data.filter((r) =>
            Object.values(r).some((v) => String(v).toLowerCase().includes(q))
        );
    }, [data, filter]);

    const sortedData = React.useMemo(() => {
        if (!sortField) return filteredData;
        const sorted = [...filteredData].sort((a, b) => {
            const va = a[sortField];
            const vb = b[sortField];
            if (va == null) return 1;
            if (vb == null) return -1;
            if (va < vb) return sortDir === "asc" ? -1 : 1;
            if (va > vb) return sortDir === "asc" ? 1 : -1;
            return 0;
        });
        return sorted;
    }, [filteredData, sortField, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
    const pagedData = enablePagination
        ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
        : sortedData;

    // --- handlers
    const handleSort = (col: ColumnDef<T>) => {
        if (!col.sortable) return;
        if (sortField === col.field) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortField(col.field);
            setSortDir("asc");
        }
    };

    const handleExport = () => exportToCsv("nocta-grid.csv", sortedData);

    // --- aggregates
    const footerAggregates = React.useMemo(() => {
        return columns.map((col) => {
            if (!col.aggregate) return null;
            const fn = aggregators[col.aggregate];
            return fn ? fn(sortedData, col.field as string) : null;
        });
    }, [columns, sortedData]);

    const showToolbar = Boolean(
        toolbar && (toolbar.search || toolbar.exportCsv || toolbar.densitySwitch)
    );

    return (
        <div className="w-full">
            {showToolbar && (
                <div className="nocta-grid-toolbar">
                    {toolbar.search && (
                        <input
                            type="text"
                            placeholder="🔍 Search..."
                            value={filter}
                            onChange={(e) => {
                                setFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="border rounded px-2 py-1 text-sm"
                        />
                    )}
                    <div className="flex gap-2 items-center">
                        {toolbar.exportCsv && (
                            <button
                                onClick={handleExport}
                                className="px-2 py-1 border rounded text-sm hover:bg-accent/10"
                            >
                                ⬇️ CSV
                            </button>
                        )}
                        {toolbar.densitySwitch && (
                            <select
                                value={density}
                                onChange={(e) => setDensity(e.target.value as any)}
                                className="border rounded px-2 py-1 text-sm"
                            >
                                <option value="compact">Compact</option>
                                <option value="default">Default</option>
                                <option value="comfortable">Comfortable</option>
                            </select>
                        )}
                    </div>
                </div>
            )}

            <div
                className={cn(
                    "overflow-auto rounded-md",
                    resolvedTheme.bordered && "border",
                    className
                )}
            >
                <table
                    className={cn(
                        "nocta-grid",
                        resolvedTheme.zebra && "zebra",
                        resolvedTheme.stickyHeader && "sticky-header",
                        resolvedTheme.stickyColumns && "sticky-columns",
                        density === "compact" && "compact",
                        density === "comfortable" && "comfortable"
                    )}
                >
                    <thead>
                    <tr>
                        {columns.map((col, ci) => (
                            <th
                                key={ci}
                                className={cn(
                                    col.align === "right" && "text-right",
                                    col.align === "center" && "text-center",
                                    resolvedTheme.stickyColumns &&
                                        col.sticky && `sticky-${col.sticky}`,
                                    col.sortable && "cursor-pointer select-none"
                                )}
                                style={{
                                    width: col.width,
                                    minWidth: col.minWidth,
                                    maxWidth: col.maxWidth,
                                }}
                                onClick={() => handleSort(col)}
                            >
                                {col.headerName}
                                {sortField === col.field && (
                                    <span className="ml-1">{sortDir === "asc" ? "▲" : "▼"}</span>
                                )}
                            </th>
                        ))}
                    </tr>
                    </thead>

                    <tbody>
                    {pagedData.length === 0 ? (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="text-center text-sm text-muted py-4"
                            >
                                No data
                            </td>
                        </tr>
                    ) : (
                        pagedData.map((row, ri) => (
                            <tr
                                key={rowKey ? String(row[rowKey]) : ri}
                                onClick={() => onRowClick?.(row)}
                                className="hover:bg-accent/10 transition"
                            >
                                {columns.map((col, ci) => {
                                    const rawValue = row[col.field];
                                    const value = rawValue as unknown as Primitive;
                                    const content = col.renderCell
                                        ? col.renderCell(row, value)
                                        : col.formatter
                                            ? col.formatter(value)
                                            : formatValue(value);

                                    return (
                                        <td
                                            key={ci}
                                            className={cn(
                                                col.align === "right" && "text-right",
                                                col.align === "center" && "text-center",
                                                resolvedTheme.stickyColumns &&
                                                    col.sticky && `sticky-${col.sticky}`,
                                                col.className
                                            )}
                                            style={{
                                                width: col.width,
                                                minWidth: col.minWidth,
                                                maxWidth: col.maxWidth,
                                            }}
                                        >
                                            {content}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))
                    )}
                    </tbody>

                    {footerAggregates.some((x) => x !== null) && (
                        <tfoot>
                        <tr>
                            {columns.map((col, ci) => (
                                <td key={ci} className="font-semibold bg-accent/10 text-right">
                                    {footerAggregates[ci] != null
                                        ? formatValue(footerAggregates[ci] as Primitive)
                                        : ""}
                                </td>
                            ))}
                        </tr>
                        </tfoot>
                    )}
                </table>
            </div>

            {enablePagination && totalPages > 1 && (
                <div className="nocta-grid-footer">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-2 py-1 border rounded disabled:opacity-50"
                    >
                        ◀ Prev
                    </button>
                    <span>
            Page {currentPage} / {totalPages}
          </span>
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        className="px-2 py-1 border rounded disabled:opacity-50"
                    >
                        Next ▶
                    </button>
                </div>
            )}
        </div>
    );
}
