// src/index.ts
"use client";

/**
 * 🌙 Nocta-UI — Design System
 * --------------------------------------------------------------
 * Point d'entrée principal de la librairie Nocta-UI.
 * Réexporte toutes les primitives, composants enrichis et utilitaires.
 */

export * from "./components/primitives";
export * from "./components/core";       // Button, Input, Card, etc.
export * from "./components/form";       // Checkbox, Switch, Select, etc.
export * from "./components/feedback";   // Dialog, Tooltip, Toast, AlertDialog, etc.
export * from "./components/navigation"; // Tabs, DropdownMenu, etc.
export * from "./components/data-display"; // Tabs, DropdownMenu, etc.
export * from "./providers";             // NoctaProvider, ThemeProvider, etc.
export * from "./utils";                 // cn(), motion utils, etc.


// Export par défaut optionnel (souvent pour un setup minimal)
export const version = "1.0.0";