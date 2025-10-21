"use client";

import * as React from "react";
import { cn } from "../../../utils/cn";
import "./styles.css";
import type {
    PivotTableProps, Primitive, CellRenderCtx, PivotTheme
} from "./types";
import { buildPivot } from "./engine";
import { formatDefault } from "./format";

/**
 * PivotTable — composant principal Nocta
 */
export function PivotTable<T extends object = any>(props: PivotTableProps<T>) {
    const {
        data,
        rows,
        columns,
        values,
        filters,
        sorts,
        showRowTotals = true,
        showColumnTotals = true,
        showGrandTotals = true,
        emptyPlaceholder = "—",
        theme,
        className,
        renderValueCell,
        renderHeaderCell,
        getCellClassName,
        getHeaderClassName,
        tableLabel = "Pivot Table",
    } = props;

    const t: Required<PivotTheme> = {
        density: theme?.density ?? "comfortable",
        zebra: theme?.zebra ?? true,
        stickyHeader: theme?.stickyHeader ?? true,
        stickyFirstColumn: theme?.stickyFirstColumn ?? true,
        bordered: theme?.bordered ?? true,
    };

    const result = React.useMemo(() => buildPivot(
        data as any[],
        rows as string[],
        columns as string[],
        values,
        filters,
        sorts,
        showRowTotals,
        showColumnTotals,
        showGrandTotals
    ), [data, rows, columns, values, filters, sorts, showRowTotals, showColumnTotals, showGrandTotals]);

    // helpers
    const fmt = (v: Primitive, idx: number) =>
        (values[idx].formatter ? values[idx].formatter!(v) : formatDefault(v));

    const headerCell = (label: string, lvl: number, axis: "row" | "column") =>
        renderHeaderCell ? renderHeaderCell(label, lvl, axis) : label;

    return (
        <div className={cn(
            "nocta-pivot",
            t.zebra && "zebra",
            className
        )} aria-label={tableLabel} role="region">
            <table>
                <thead>
                {/* Ligne d'entête pour les colonnes */}
                {Math.max(1, result.colLevels.length) > 0 && (
                    <>
                        {/* première cellule vide à gauche occupant la profondeur des rows */}
                        <tr>
                            <th
                                className={cn(
                                    t.stickyHeader && "sticky top-0 z-10",
                                    t.bordered && "border"
                                )}
                                style={{ minWidth: rows.length ? 140 : 40 }}
                                colSpan={Math.max(1, rows.length)}
                            >
                                {/* coin supérieur gauche */}
                            </th>

                            {/* pour chaque niveau d'en-tête de colonnes, on fusionne sur la même ligne */}
                            {result.colLevels.length === 0 ? (
                                <th className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>
                                    {headerCell("Values", 0, "column")}
                                </th>
                            ) : (
                                result.colLevels[0].map((kv, i) => (
                                    <th key={`c0-${i}`} className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>
                                        {headerCell(kv, 0, "column")}
                                    </th>
                                ))
                            )}

                            {showRowTotals && (
                                <th className={cn("total", t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>
                                    {headerCell("Row Total", 0, "column")}
                                </th>
                            )}
                        </tr>

                        {/* niveaux suivants d'entête colonnes (si plus d’un niveau) */}
                        {result.colLevels.slice(1).map((level, li) => (
                            <tr key={`col-level-${li + 1}`}>
                                <th
                                    className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}
                                    colSpan={Math.max(1, rows.length)}
                                />
                                {level.map((kv, i) => (
                                    <th key={`c${li + 1}-${i}`} className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>
                                        {headerCell(kv, li + 1, "column")}
                                    </th>
                                ))}
                                {showRowTotals && <th className={cn("total", t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")} />}
                            </tr>
                        ))}
                    </>
                )}

                {/* entête des champs rows */}
                {rows.length > 0 && (
                    <tr>
                        {rows.map((r, i) => (
                            <th
                                key={`rhead-${String(r)}-${i}`}
                                className={cn(
                                    t.stickyHeader && "sticky top-0 z-10",
                                    t.stickyFirstColumn && "first-col-sticky",
                                    t.bordered && "border",
                                    getHeaderClassName?.("row", i)
                                )}
                                style={{ left: i * 160, minWidth: 160 }}
                            >
                                {headerCell(String(r), i, "row")}
                            </th>
                        ))}
                        {/* en-tête valeurs */}
                        {result.colKeyPaths.length > 0 ? (
                            result.colKeyPaths.map((cpath, ci) => (
                                <th key={`valhead-${ci}`} className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>
                                    {cpath[cpath.length - 1] ?? "—"}
                                </th>
                            ))
                        ) : (
                            <th className={cn(t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>Values</th>
                        )}
                        {showRowTotals && (
                            <th className={cn("total", t.stickyHeader && "sticky top-0 z-10", t.bordered && "border")}>Total</th>
                        )}
                    </tr>
                )}
                </thead>

                <tbody>
                {result.rowKeyPaths.length === 0 ? (
                    <tr><td colSpan={rows.length + Math.max(1, result.colKeyPaths.length) + (showRowTotals ? 1 : 0)} style={{ textAlign: "center", padding: "2rem" }}>No data</td></tr>
                ) : (
                    result.rowKeyPaths.map((rpath, ri) => (
                        <tr key={`row-${ri}`}>
                            {/* cellules d'entête de ligne (hiérarchie) */}
                            {rows.map((_, lvl) => {
                                const label = rpath[lvl] ?? "";
                                return (
                                    <th
                                        key={`rlabel-${ri}-${lvl}`}
                                        className={cn(
                                            t.stickyFirstColumn && "first-col-sticky",
                                            t.bordered && "border",
                                            getHeaderClassName?.("row", lvl)
                                        )}
                                        style={{ left: lvl * 160, minWidth: 160, background: "var(--pt-bg)" }}
                                    >
                                        {headerCell(label, lvl, "row")}
                                    </th>
                                );
                            })}

                            {/* cellules de valeurs */}
                            {result.colKeyPaths.length === 0 ? (
                                <td className={cn(t.bordered && "border")}>
                                    {renderValueCells(result.valuesMatrix[ri][0], rpath, [])}
                                </td>
                            ) : (
                                result.colKeyPaths.map((cpath, ci) => {
                                    const vals = result.valuesMatrix[ri][ci];
                                    const ctxBase = { rowKeyPath: rpath, colKeyPath: cpath };
                                    const clsExtra = getCellClassName?.({ ...ctxBase, valueIndex: 0 });
                                    return (
                                        <td key={`cell-${ri}-${ci}`} className={cn("text-right", t.bordered && "border", clsExtra)}>
                                            {renderValueCells(vals, rpath, cpath)}
                                        </td>
                                    );
                                })
                            )}

                            {/* total ligne */}
                            {props.showRowTotals && result.rowTotals && (
                                <td className={cn("total text-right", t.bordered && "border")}>
                                    {result.rowTotals[ri].map((v, vi) => (
                                        <div key={vi}>{fmt(v, vi)}</div>
                                    ))}
                                </td>
                            )}
                        </tr>
                    ))
                )}

                {/* Totaux de colonnes */}
                {props.showColumnTotals && result.colTotals && (
                    <tr>
                        <th
                            className={cn("total", t.bordered && "border", t.stickyFirstColumn && "first-col-sticky")}
                            colSpan={Math.max(1, rows.length)}
                            style={{ left: 0 }}
                        >
                            Column Totals
                        </th>
                        {result.colTotals.map((arr, ci) => (
                            <td key={`ct-${ci}`} className={cn("total text-right", t.bordered && "border")}>
                                {arr.map((v, vi) => <div key={vi}>{fmt(v, vi)}</div>)}
                            </td>
                        ))}
                        {props.showRowTotals && <td className={cn("total", t.bordered && "border")}>
                            {/* coin totals x totals (souvent vide ou grand total) */}
                            {props.showGrandTotals && result.grandTotals && result.grandTotals.map((v, vi) => (
                                <div key={vi}>{fmt(v, vi)}</div>
                            ))}
                        </td>}
                    </tr>
                )}
                </tbody>
            </table>
        </div>
    );

    function renderValueCells(vals: Primitive[], rpath: string[], cpath: string[]) {
        if (vals.length === 0) return emptyPlaceholder;
        return vals.map((v, vi) => {
            const ctx: CellRenderCtx = {
                rowKeyPath: rpath,
                colKeyPath: cpath,
                valueIndex: vi,
            };
            if (renderValueCell) return <div key={vi}>{renderValueCell(v, ctx)}</div>;
            return <div key={vi}>{fmt(v, vi)}</div>;
        });
    }
}