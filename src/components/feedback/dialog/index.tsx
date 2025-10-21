"use client";
import * as React from "react";
import {
    DialogRoot,
    DialogTrigger,
    DialogPortal,
    DialogOverlay as RadixOverlay,
    DialogContent as RadixContent,
    DialogTitle as RadixTitle,
    DialogDescription as RadixDescription,
    DialogClose,
} from "../../primitives/dialog";
import { cn } from "../../../utils/cn";
import { motion, AnimatePresence } from "framer-motion";
import { safeMotionProps } from "../../../utils/motion";

export const Dialog = DialogRoot;
export const DialogTriggerStyled = DialogTrigger;

export const DialogOverlay = React.forwardRef<
    React.ElementRef<typeof RadixOverlay>,
    React.ComponentPropsWithoutRef<typeof RadixOverlay>
>(({ className, ...props }, ref) => (
    <AnimatePresence>
        <RadixOverlay asChild forceMount>
            <motion.div
                ref={ref}
                {...safeMotionProps(props)}
                className={cn("fixed inset-0 bg-black/60 backdrop-blur-sm", className)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
            />
        </RadixOverlay>
    </AnimatePresence>
));
DialogOverlay.displayName = "DialogOverlay";

export const DialogContent = React.forwardRef<
    React.ElementRef<typeof RadixContent>,
    React.ComponentPropsWithoutRef<typeof RadixContent>
>(({ className, children, ...props }, ref) => (
    <DialogPortal>
        <DialogOverlay />
        <RadixContent asChild forceMount>
            <motion.div
                ref={ref}
                {...safeMotionProps(props)}
                className={cn(
                    "fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-background p-6 shadow-xl focus:outline-none",
                    className
                )}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
            >
                {children}
                <DialogClose className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
                    ✕
                </DialogClose>
            </motion.div>
        </RadixContent>
    </DialogPortal>
));
DialogContent.displayName = "DialogContent";

export const DialogTitle = React.forwardRef<
    React.ElementRef<typeof RadixTitle>,
    React.ComponentPropsWithoutRef<typeof RadixTitle>
>(({ className, ...props }, ref) => (
    <RadixTitle
        ref={ref}
        className={cn("text-lg font-semibold leading-none tracking-tight", className)}
        {...props}
    />
));
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
    React.ElementRef<typeof RadixDescription>,
    React.ComponentPropsWithoutRef<typeof RadixDescription>
>(({ className, ...props }, ref) => (
    <RadixDescription
        ref={ref}
        className={cn("text-sm text-muted-foreground mt-2", className)}
        {...props}
    />
));
DialogDescription.displayName = "DialogDescription";