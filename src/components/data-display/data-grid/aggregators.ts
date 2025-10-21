import { AggregatorName } from "./types";

export const aggregators: Record<AggregatorName, (arr: any[], field: string) => number | null> = {
    sum: (arr, field) =>
        arr.reduce((s, r) => (typeof r[field] === "number" ? s + r[field] : s), 0),
    avg: (arr, field) => {
        const nums = arr.map((r) => r[field]).filter((x) => typeof x === "number");
        return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
    },
    min: (arr, field) => {
        const nums = arr.map((r) => r[field]).filter((x) => typeof x === "number");
        return nums.length ? Math.min(...nums) : null;
    },
    max: (arr, field) => {
        const nums = arr.map((r) => r[field]).filter((x) => typeof x === "number");
        return nums.length ? Math.max(...nums) : null;
    },
    count: (arr) => arr.length,
};