"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchFromS3 } from "../utils/s3-fetch";

export interface I18nDict {
    [key: string]: string | I18nDict;
}

interface I18nContextValue {
    t: (key: string) => string;
    locale: string;
    setLocale: (locale: string) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const useNoctaI18n = () => {
    const ctx = useContext(I18nContext);
    if (!ctx) throw new Error("useNoctaI18n must be used within NoctaI18nProvider");
    return ctx;
};

interface NoctaI18nProviderProps {
    baseUrl: string;
    path?: string;
    defaultLocale?: string;
    fallback?: I18nDict;
    children: React.ReactNode;
}

export const NoctaI18nProvider = ({
    baseUrl,
    path,
    defaultLocale = "en",
    fallback = {},
    children,
}: NoctaI18nProviderProps) => {
    const [dict, setDict] = useState<I18nDict>(fallback);
    const [locale, setLocaleState] = useState(defaultLocale);

    useEffect(() => {
        setLocaleState(defaultLocale);
    }, [defaultLocale]);

    useEffect(() => {
        if (path) return;
        setDict(fallback);
    }, [fallback, path]);

    useEffect(() => {
        if (!path) return;

        let cancelled = false;

        const target = path.includes("{locale}") || path.includes("[locale]")
            ? path.replace(/\{locale\}|\[locale\]/g, locale)
            : `${path.replace(/\/$/, "")}/${locale}.json`;

        fetchFromS3<I18nDict>(baseUrl, target).then((data) => {
            if (!cancelled && data) {
                setDict(data);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [baseUrl, path, locale]);

    const setLocale = useCallback((nextLocale: string) => {
        setLocaleState((current) => (current === nextLocale ? current : nextLocale));
    }, []);

    const dictionaries = useMemo(() => [dict, fallback], [dict, fallback]);

    const t = useCallback(
        (key: string): string => {
            const parts = key.split(".");

            for (const source of dictionaries) {
                let current: unknown = source;
                let valid = true;

                for (const part of parts) {
                    if (typeof current === "object" && current !== null && part in (current as Record<string, unknown>)) {
                        current = (current as Record<string, unknown>)[part];
                    } else {
                        valid = false;
                        break;
                    }
                }

                if (valid && typeof current === "string") {
                    return current;
                }
            }

            return key;
        },
        [dictionaries]
    );

    return (
        <I18nContext.Provider value={{ t, locale, setLocale }}>
            {children}
        </I18nContext.Provider>
    );
};
