"use client";

import React, { useState, useEffect, useCallback } from "react";
import { NoctaContext } from "./context";
import { fetchTheme, applyThemeVars, injectBaseLayer } from "./theme-loader";
import { fetchI18n, translate } from "./i18n-loader";
import type {
    NoctaProviderConfig,
    NoctaI18nDict,
    TweakCNThemeJSON,
} from "./types";

export function NoctaProvider({
                                  config,
                                  children,
                              }: {
    config: NoctaProviderConfig;
    children: React.ReactNode;
}) {
    const {
        s3,
        theme = "catppuccin",
        mode = "auto",
        defaultLanguage = "en",
        supportedLanguages = ["en", "fr"],
        autoPersist = true,
    } = config;

    const [themeJson, setThemeJson] = useState<TweakCNThemeJSON | null>(null);
    const [lang, setLangState] = useState(defaultLanguage);
    const [dict, setDict] = useState<NoctaI18nDict>({});
    const [activeMode, setActiveMode] = useState<"light" | "dark">("light");
    const [loading, setLoading] = useState(true);

    // --- Load theme
    const loadTheme = useCallback(
        async (name: string) => {
            setLoading(true);
            try {
                const data = await fetchTheme(name, s3);
                setThemeJson(data);

                // inject base
                injectBaseLayer(data.css);

                // mode detection
                const m =
                    mode === "auto"
                        ? window.matchMedia("(prefers-color-scheme: dark)").matches
                            ? "dark"
                            : "light"
                        : mode;

                setActiveMode(m);
                applyThemeVars({
                    ...data.cssVars.theme,
                    ...data.cssVars[m],
                });

                if (autoPersist) localStorage.setItem("nocta-theme", name);
            } catch (e) {
                console.error("Theme load error:", e);
            } finally {
                setLoading(false);
            }
        },
        [s3, mode, autoPersist]
    );

    // --- Load i18n
    const loadLanguage = useCallback(
        async (lng: string) => {
            if (!supportedLanguages.includes(lng)) return;
            setLoading(true);
            try {
                const data = await fetchI18n(lng, s3);
                setDict(data);
                setLangState(lng);
                if (autoPersist) localStorage.setItem("nocta-lang", lng);
            } catch (e) {
                console.error("i18n load error:", e);
            } finally {
                setLoading(false);
            }
        },
        [s3, supportedLanguages, autoPersist]
    );

    // --- Translator
    const t = useCallback(
        (key: string) => translate(dict, key),
        [dict]
    );

    // --- Change mode
    const handleModeChange = (m: "light" | "dark") => {
        if (!themeJson) return;
        setActiveMode(m);
        applyThemeVars({
            ...themeJson.cssVars.theme,
            ...themeJson.cssVars[m],
        });
    };

    // --- Initialize (load persisted)
    useEffect(() => {
        const persistedTheme = autoPersist ? localStorage.getItem("nocta-theme") : null;
        const persistedLang = autoPersist ? localStorage.getItem("nocta-lang") : null;
        Promise.all([
            loadTheme(persistedTheme || theme),
            loadLanguage(persistedLang || defaultLanguage),
        ]);
    }, [theme, defaultLanguage, loadTheme, loadLanguage]);

    return (
        <NoctaContext.Provider
            value={{
                theme: themeJson,
                mode: activeMode,
                lang,
                t,
                setMode: handleModeChange,
                setTheme: loadTheme,
                setLang: loadLanguage,
                loading,
            }}
        >
            {loading && (
                <div className="fixed inset-0 flex items-center justify-center bg-background/40 backdrop-blur-sm z-[9999]">
                    <span className="animate-pulse">🌙 Loading Nocta UI...</span>
                </div>
            )}
            {children}
        </NoctaContext.Provider>
    );
}