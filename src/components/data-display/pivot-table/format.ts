import type { Primitive } from "./types";

export const formatNumber = (v: Primitive, opts?: Intl.NumberFormatOptions, locale?: string) => {
    if (v == null || typeof v !== "number" || Number.isNaN(v)) return "—";
    return new Intl.NumberFormat(locale || undefined, opts).format(v);
};

export const formatDefault = (v: Primitive): string => {
    if (v == null) return "—";
    if (v instanceof Date) return v.toISOString();
    if (typeof v === "number") return String(v);
    if (typeof v === "boolean") return v ? "true" : "false";
    return String(v);
};