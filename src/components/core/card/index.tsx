"use client";
import * as React from "react";
import { cn } from "../../../utils/cn";

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("rounded-xl border bg-card text-card-foreground shadow-sm p-4", className)} {...props} />
);
Card.displayName = "Card";