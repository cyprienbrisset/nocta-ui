"use client";

import * as React from "react";
import { cn } from "../../../utils/cn";

export interface PivotFieldOption {
    key: string;
    label: string;
    description?: string;
}

export interface PivotFieldAssignments {
    rows: string[];
    columns: string[];
    values: string[];
}

export interface FieldListProps {
    fields: PivotFieldOption[];
    assignments: PivotFieldAssignments;
    onChange?: (next: PivotFieldAssignments) => void;
    disableValuesToggle?: boolean;
    className?: string;
}

export function FieldList({
    fields,
    assignments,
    onChange,
    disableValuesToggle = false,
    className,
}: FieldListProps) {
    const handleToggle = React.useCallback(
        (bucket: keyof PivotFieldAssignments, field: string) => {
            onChange?.(
                toggleField(assignments, bucket, field)
            );
        },
        [assignments, onChange]
    );

    if (!fields.length) {
        return (
            <div className={cn("rounded-md border border-dashed p-4 text-sm text-muted-foreground", className)}>
                No fields available.
            </div>
        );
    }

    return (
        <div className={cn("space-y-3", className)}>
            {fields.map((field) => (
                <div
                    key={field.key}
                    className="flex flex-col rounded-md border bg-card/40 p-3 text-sm"
                >
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <div className="font-medium text-foreground">{field.label}</div>
                            {field.description && (
                                <p className="text-xs text-muted-foreground">{field.description}</p>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <ToggleButton
                                label="Rows"
                                active={assignments.rows.includes(field.key)}
                                onClick={() => handleToggle("rows", field.key)}
                            />
                            <ToggleButton
                                label="Columns"
                                active={assignments.columns.includes(field.key)}
                                onClick={() => handleToggle("columns", field.key)}
                            />
                            {!disableValuesToggle && (
                                <ToggleButton
                                    label="Values"
                                    active={assignments.values.includes(field.key)}
                                    onClick={() => handleToggle("values", field.key)}
                                />
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

interface ToggleButtonProps {
    label: string;
    active: boolean;
    onClick: () => void;
}

function ToggleButton({ label, active, onClick }: ToggleButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "inline-flex items-center rounded border px-2 py-1 text-xs font-medium transition-colors",
                active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-accent/40"
            )}
            aria-pressed={active}
        >
            {label}
        </button>
    );
}

function toggleField(
    assignments: PivotFieldAssignments,
    bucket: keyof PivotFieldAssignments,
    field: string
): PivotFieldAssignments {
    const current = new Set(assignments[bucket]);
    if (current.has(field)) {
        current.delete(field);
    } else {
        current.add(field);
    }
    return {
        rows: bucket === "rows" ? [...current] : [...assignments.rows],
        columns: bucket === "columns" ? [...current] : [...assignments.columns],
        values: bucket === "values" ? [...current] : [...assignments.values],
    };
}
