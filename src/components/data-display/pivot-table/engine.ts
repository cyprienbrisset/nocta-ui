import type {
    PivotFilter, PivotSort, SortDirection, AggregatorFn,
    PivotValueDef, Primitive
} from "./types";
import { defaultAggregator } from "./aggregators";

type Row = Record<string, any>;

function applyFilters<T extends Row>(data: T[], filters: PivotFilter<T>[] = []): T[] {
    if (!filters.length) return data;
    return data.filter((row) =>
        filters.every((f) => {
            const val = row[f.field as string];
            if (f.predicate && !f.predicate(val, row)) return false;
            if (f.include && !f.include.includes(val)) return false;
            if (f.exclude && f.exclude.includes(val)) return false;
            return true;
        })
    );
}

function cmp(a: Primitive, b: Primitive, dir: SortDirection, custom?: (a: Primitive, b: Primitive) => number) {
    const s = custom ? custom(a, b) : (a === b ? 0 : (a! < b! ? -1 : 1));
    return dir === "desc" ? -s : s;
}

function sortAxis(keys: string[][], sorts: PivotSort[] | undefined, axis: "rows" | "columns") {
    if (!sorts?.length) return keys;
    const directives = sorts.filter(s => !s.axis || s.axis === axis);
    if (!directives.length) return keys;

    return [...keys].sort((a, b) => {
        for (const d of directives) {
            const i = a.findIndex((k) => k.startsWith(`${d.field}=`));
            const j = b.findIndex((k) => k.startsWith(`${d.field}=`));
            const av = i >= 0 ? a[i].split("=").slice(1).join("=") : "";
            const bv = j >= 0 ? b[j].split("=").slice(1).join("=") : "";
            const res = cmp(av, bv, d.dir, d.comparator);
            if (res !== 0) return res;
        }
        return 0;
    });
}

/**
 * Construit les clés hiérarchiques "field=value" pour une ligne
 */
function buildKeyPath(row: Row, fields: string[]): string[] {
    return fields.map((f) => `${f}=${String(row[f])}`);
}

export interface PivotResult {
    // axes
    rowKeyPaths: string[][];     // ex: [["Region=EU","Country=FR"], ...] triées
    colKeyPaths: string[][];

    // entêtes structurées pour rendu multi-lignes/colonnes
    rowLevels: string[][];       // labels de chaque niveau (aplaties par niveau)
    colLevels: string[][];

    // matrice [rowIndex][colIndex][valueIndex] => Primitive
    valuesMatrix: Primitive[][][];

    // Totaux
    rowTotals?: Primitive[][];      // [row][valueIndex]
    colTotals?: Primitive[][];      // [col][valueIndex]
    grandTotals?: Primitive[];      // [valueIndex]
}

export function buildPivot<T extends Row>(
    data: T[],
    rowFields: string[],
    colFields: string[],
    values: PivotValueDef[],
    filters?: PivotFilter<T>[],
    sorts?: PivotSort[],
    withRowTotals?: boolean,
    withColTotals?: boolean,
    withGrandTotals?: boolean
): PivotResult {
    const filtered = applyFilters(data, filters);

    // Indexation des items par (rowPath, colPath)
    const buckets = new Map<string, T[]>();
    const rowSet = new Set<string>();
    const colSet = new Set<string>();

    for (const row of filtered) {
        const rPath = buildKeyPath(row, rowFields);
        const cPath = buildKeyPath(row, colFields);
        const rKey = rPath.join("||");
        const cKey = cPath.join("||");
        rowSet.add(rKey);
        colSet.add(cKey);
        const k = rKey + "##" + cKey;
        const arr = buckets.get(k);
        if (arr) arr.push(row);
        else buckets.set(k, [row]);
    }

    let rowKeyPaths = [...rowSet].map(k => k ? k.split("||") : []);
    let colKeyPaths = [...colSet].map(k => k ? k.split("||") : []);

    rowKeyPaths = sortAxis(rowKeyPaths, sorts, "rows");
    colKeyPaths = sortAxis(colKeyPaths, sorts, "columns");

    // Labels par niveau
    const rowLevels: string[][] = Array.from({ length: rowFields.length }, () => []);
    const colLevels: string[][] = Array.from({ length: colFields.length }, () => []);

    rowKeyPaths.forEach((path) => path.forEach((kv, level) => {
        if (!rowLevels[level].includes(kv)) rowLevels[level].push(kv);
    }));
    colKeyPaths.forEach((path) => path.forEach((kv, level) => {
        if (!colLevels[level].includes(kv)) colLevels[level].push(kv);
    }));

    // Matrice des valeurs
    const valuesMatrix: Primitive[][][] = rowKeyPaths.map((rPath) =>
        colKeyPaths.map((cPath) => {
            const key = rPath.join("||") + "##" + cPath.join("||");
            const items = buckets.get(key) || [];
            return values.map((v) => {
                const agg: AggregatorFn | undefined = v.aggregator;
                return agg ? agg(items, v.field) : defaultAggregator(items, v.field);
            });
        })
    );

    // Totaux
    let rowTotals: Primitive[][] | undefined;
    let colTotals: Primitive[][] | undefined;
    let grandTotals: Primitive[] | undefined;

    if (withRowTotals) {
        rowTotals = valuesMatrix.map((row) =>
            values.map((_, vi) => {
                // agrège chaque colonne de la ligne pour la valeur vi
                let acc: number | null = 0;
                let n = 0;
                for (const cell of row) {
                    const v = cell[vi];
                    if (typeof v === "number" && Number.isFinite(v)) {
                        acc = (acc ?? 0) + v;
                        n++;
                    }
                }
                return n ? acc : null;
            })
        );
    }

    if (withColTotals) {
        colTotals = colKeyPaths.map((_, ci) =>
            values.map((_, vi) => {
                let acc: number | null = 0;
                let n = 0;
                for (let r = 0; r < rowKeyPaths.length; r++) {
                    const v = valuesMatrix[r][ci][vi];
                    if (typeof v === "number" && Number.isFinite(v)) {
                        acc = (acc ?? 0) + v;
                        n++;
                    }
                }
                return n ? acc : null;
            })
        );
    }

    if (withGrandTotals) {
        grandTotals = values.map((_, vi) => {
            let acc: number | null = 0;
            let n = 0;
            for (let r = 0; r < rowKeyPaths.length; r++) {
                for (let c = 0; c < colKeyPaths.length; c++) {
                    const v = valuesMatrix[r][c][vi];
                    if (typeof v === "number" && Number.isFinite(v)) {
                        acc = (acc ?? 0) + v;
                        n++;
                    }
                }
            }
            return n ? acc : null;
        });
    }

    return {
        rowKeyPaths,
        colKeyPaths,
        rowLevels,
        colLevels,
        valuesMatrix,
        rowTotals,
        colTotals,
        grandTotals,
    };
}