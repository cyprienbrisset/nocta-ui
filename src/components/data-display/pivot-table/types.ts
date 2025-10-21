export type Primitive = string | number | boolean | Date | null | undefined;

export type AggregatorFn = (items: any[], field: string) => Primitive;

export interface PivotValueDef {
    field: string;
    caption?: string;
    aggregator?: AggregatorFn;       // default: sum for numbers, count otherwise
    formatter?: (value: Primitive) => string;
}

export type Comparator = (a: Primitive, b: Primitive) => number;

export interface PivotFilter<T extends object = any> {
    field: keyof T;
    include?: Primitive[];      // valeurs autorisées
    exclude?: Primitive[];      // valeurs exclues
    predicate?: (value: any, row: T) => boolean; // sur-mesure
}

export type SortDirection = "asc" | "desc" | "none";

export interface PivotSort {
    field: string;
    dir: SortDirection;
    comparator?: Comparator;
    axis?: "rows" | "columns";  // où appliquer le tri (par défaut sur les deux)
}

export interface PivotTheme {
    density?: "compact" | "comfortable";
    zebra?: boolean;
    stickyHeader?: boolean;
    stickyFirstColumn?: boolean;
    bordered?: boolean;
}

export interface CellRenderCtx {
    rowKeyPath: string[];   // hiérarchie ligne
    colKeyPath: string[];   // hiérarchie colonne
    valueIndex: number;     // index dans values[]
    isTotalRow?: boolean;
    isTotalColumn?: boolean;
    isGrandTotal?: boolean;
}

export interface PivotTableProps<T extends object = any> {
    data: T[];
    rows: (keyof T)[];
    columns: (keyof T)[];
    values: PivotValueDef[];
    filters?: PivotFilter<T>[];
    sorts?: PivotSort[];
    showRowTotals?: boolean;
    showColumnTotals?: boolean;
    showGrandTotals?: boolean;
    emptyPlaceholder?: string;           // ex: "—"
    theme?: PivotTheme;
    className?: string;

    // Rendu custom
    renderValueCell?: (
        value: Primitive,
        ctx: CellRenderCtx
    ) => React.ReactNode;
    renderHeaderCell?: (label: string, level: number, axis: "row" | "column") => React.ReactNode;

    // Hooks styling
    getCellClassName?: (ctx: CellRenderCtx) => string | undefined;
    getHeaderClassName?: (axis: "row" | "column", level: number) => string | undefined;

    // Accessibilité
    tableLabel?: string;
}