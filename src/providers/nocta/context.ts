import { createContext } from "react";
import type { TweakCNThemeJSON, NoctaI18nDict } from "./types";

export interface NoctaContextValue {
    theme: TweakCNThemeJSON | null;
    mode: "light" | "dark";
    lang: string;
    t: (key: string) => string;
    setLang: (lang: string) => Promise<void>;
    setMode: (m: "light" | "dark") => void;
    setTheme: (name: string) => Promise<void>;
    loading: boolean;
}

export const NoctaContext = createContext<NoctaContextValue>({
    theme: null,
    mode: "light",
    lang: "en",
    t: (k) => k,
    setLang: async () => {},
    setMode: () => {},
    setTheme: async () => {},
    loading: false,
});