import type { Primitive } from "./types";

export function formatValue(v: Primitive) {
    if (v == null) return "—";
    if (v instanceof Date) return v.toLocaleDateString();
    if (typeof v === "boolean") return v ? "✅" : "❌";
    return String(v);
}

export function exportToCsv(filename: string, rows: any[]) {
    const processRow = (r: any) =>
        Object.values(r)
            .map((val) => `"${String(val).replace(/"/g, '""')}"`)
            .join(",");
    const csv = rows.map(processRow).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}