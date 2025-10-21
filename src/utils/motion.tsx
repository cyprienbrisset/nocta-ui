"use client";

/**
 * Motion utilities for Nocta-UI
 * ---------------------------------------------------------------------
 * Provides type-safe motion components that interoperate cleanly
 * with React, Radix primitives, and Framer Motion — avoiding
 * DragEvent type collisions.
 */

import * as React from "react";
import { motion, type ForwardRefComponent, type HTMLMotionProps } from "framer-motion";

/* -------------------------------------------------------------------------- */
/* 🔒 1. Types                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Utility type that strips DOM drag/animation handlers that conflict with
 * Framer Motion’s pointer-based event model.
 */
export type RemoveReactDragEvents<T> = Omit<
    T,
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onDragEnter"
    | "onDragLeave"
    | "onDragOver"
    | "onDrop"
    | "onAnimationStart"
    | "onAnimationEnd"
    | "onAnimationIteration"
    | "onAnimationCancel"
>;

/**
 * Base motion prop type safe for a given intrinsic element.
 */
const intrinsicMotion = {
    div: motion.div,
    section: motion.section,
    span: motion.span,
    ul: motion.ul,
    li: motion.li,
    header: motion.header,
    footer: motion.footer,
    main: motion.main,
    nav: motion.nav,
} as const;

type SupportedMotionTag = keyof typeof intrinsicMotion;
type MotionComponentMap = typeof intrinsicMotion;

export type MotionSafeProps<Tag extends SupportedMotionTag> = RemoveReactDragEvents<
    HTMLMotionProps<Tag>
> & { children?: React.ReactNode };

type MotionElement<Tag extends SupportedMotionTag> = Tag extends keyof HTMLElementTagNameMap
    ? HTMLElementTagNameMap[Tag]
    : HTMLElement;
type MotionForwardRef<Tag extends SupportedMotionTag> = ForwardRefComponent<
    MotionElement<Tag>,
    MotionSafeProps<Tag>
>;

/* -------------------------------------------------------------------------- */
/* 🧩 2. Factory: createSafeMotion                                             */
/* -------------------------------------------------------------------------- */

/**
 * Creates a type-safe motion component for the given intrinsic element.
 *
 * @example
 * export const SafeMotionDiv = createSafeMotion("div");
 * export const SafeMotionSection = createSafeMotion("section");
 */
export function createSafeMotion<Tag extends SupportedMotionTag>(tag: Tag) {
    type Props = MotionSafeProps<Tag>;
    type Element = MotionElement<Tag>;

    const MotionComponent = intrinsicMotion[tag] as MotionForwardRef<Tag>;

    const Comp = React.forwardRef<Element, Props>((props, ref) => (
        <MotionComponent ref={ref} {...props} />
    ));

    Comp.displayName = `SafeMotion${String(tag)[0]?.toUpperCase() ?? ""}${String(tag).slice(1)}`;
    return Comp;
}

/* -------------------------------------------------------------------------- */
/* 💡 3. Pre-built motion components                                          */
/* -------------------------------------------------------------------------- */

export const SafeMotionDiv = createSafeMotion("div");
export const SafeMotionSection = createSafeMotion("section");
export const SafeMotionSpan = createSafeMotion("span");
export const SafeMotionUl = createSafeMotion("ul");
export const SafeMotionLi = createSafeMotion("li");
export const SafeMotionHeader = createSafeMotion("header");
export const SafeMotionFooter = createSafeMotion("footer");
export const SafeMotionMain = createSafeMotion("main");
export const SafeMotionNav = createSafeMotion("nav");

/* -------------------------------------------------------------------------- */
/* 🧰 4. Helper to sanitize arbitrary prop objects                            */
/* -------------------------------------------------------------------------- */

/**
 * Sanitizes a prop object (from Radix primitives for example)
 * by removing DOM drag/animation handlers that break Framer Motion types.
 */
export function safeMotionProps<P extends Record<string, unknown>>(props: P): RemoveReactDragEvents<P> {
    const {
        onDrag,
        onDragStart,
        onDragEnd,
        onDragEnter,
        onDragLeave,
        onDragOver,
        onDrop,
        onAnimationStart,
        onAnimationEnd,
        onAnimationIteration,
        onAnimationCancel,
        ...rest
    } = props;
    return rest;
}
