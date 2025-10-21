import { NoctaS3Config, TweakCNThemeJSON } from "./types";

/** 🔹 Télécharge un thème JSON depuis S3 ou local */
export async function fetchTheme(
    name: string,
    s3?: NoctaS3Config
): Promise<TweakCNThemeJSON> {
    const url = s3
        ? `${s3.endpoint}/${s3.bucket}/themes/${name}.json`
        : `/themes/${name}.json`;

    const headers =
        s3?.accessKeyId && s3?.secretAccessKey
            ? { Authorization: `Basic ${btoa(`${s3.accessKeyId}:${s3.secretAccessKey}`)}` }
            : undefined;

    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Failed to load theme ${name}`);
    const json = await res.json();
    return json as TweakCNThemeJSON;
}

/** 🔹 Applique les variables CSS du thème au document root */
export function applyThemeVars(vars: unknown) {
    if (!vars || typeof vars !== "object") {
        console.warn("⚠️ Invalid theme vars:", vars);
        return;
    }

    const entries = Object.entries(vars as Record<string, string>);
    const root = document.documentElement;

    for (const [key, val] of entries) {
        root.style.setProperty(`--${key}`, val);
    }
}

/** 🔹 Injecte les styles globaux (ex: @layer base) */
export function injectBaseLayer(css: unknown) {
    if (!css || typeof css !== "object") return;

    const style = document.createElement("style");
    style.dataset.noctaBase = "true";

    const layerEntries = Object.entries(css as Record<string, any>);
    const cssText = layerEntries
        .map(([layer, rules]) =>
            Object.entries(rules as Record<string, Record<string, string>>)
                .map(
                    ([selector, props]) =>
                        `${layer} ${selector}{${Object.entries(props)
                            .map(([k, v]) => `${k}:${v}`)
                            .join(";")}}`
                )
                .join("\n")
        )
        .join("\n");

    style.innerHTML = cssText;
    document.head.appendChild(style);
}