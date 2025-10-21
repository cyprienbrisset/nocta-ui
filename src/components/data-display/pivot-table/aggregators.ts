import type { AggregatorFn, Primitive } from "./types";

const isNumber = (x: any) => typeof x === "number" && Number.isFinite(x);

export const sum: AggregatorFn = (items, field) => {
    let s = 0;
    for (const it of items) {
        const v = (it as any)[field];
        if (isNumber(v)) s += v;
    }
    return s;
};

export const avg: AggregatorFn = (items, field) => {
    let s = 0, n = 0;
    for (const it of items) {
        const v = (it as any)[field];
        if (isNumber(v)) { s += v; n++; }
    }
    return n ? s / n : null;
};

export const min: AggregatorFn = (items, field) => {
    let m: number | null = null;
    for (const it of items) {
        const v = (it as any)[field];
        if (isNumber(v)) m = m === null ? v : Math.min(m, v);
    }
    return m;
};

export const max: AggregatorFn = (items, field) => {
    let m: number | null = null;
    for (const it of items) {
        const v = (it as any)[field];
        if (isNumber(v)) m = m === null ? v : Math.max(m, v);
    }
    return m;
};

export const count: AggregatorFn = (items) => items.length;

export const distinctCount: AggregatorFn = (items, field) => {
    const set = new Set<any>();
    for (const it of items) set.add((it as any)[field]);
    return set.size;
};

/**
 * Choix par défaut : sum si numeric majoritaire, sinon count
 */
export function defaultAggregator(items: any[], field: string): Primitive {
    let numeric = 0, total = 0;
    for (const it of items) {
        const v = (it as any)[field];
        total++;
        if (isNumber(v)) numeric++;
    }
    if (total && numeric / total > 0.5) {
        return sum(items, field);
    }
    return count(items, field);
}