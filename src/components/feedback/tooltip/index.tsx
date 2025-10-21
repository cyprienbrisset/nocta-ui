"use client";
import { TooltipRoot, TooltipTrigger, TooltipContent as TooltipPrimitiveContent } from "../../primitives/tooltip";
import { cn } from "../../../utils/cn";

export const Tooltip = TooltipRoot;
export const TooltipTriggerStyled = TooltipTrigger;
export const TooltipContent = ({
                                   className,
                                   sideOffset = 6,
                                   ...props
                               }: React.ComponentPropsWithoutRef<typeof TooltipPrimitiveContent>) => (
    <TooltipPrimitiveContent
        sideOffset={sideOffset}
        className={cn("z-50 rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white shadow-md", className)}
        {...props}
    />
);