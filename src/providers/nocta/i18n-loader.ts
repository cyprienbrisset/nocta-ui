import { NoctaS3Config, NoctaI18nDict } from "./types";

export async function fetchI18n(
    lang: string,
    s3?: NoctaS3Config
): Promise<NoctaI18nDict> {
    const url = s3
        ? `${s3.endpoint}/${s3.bucket}/i18n/${lang}.json`
        : `/i18n/${lang}.json`;

    const res = await fetch(url, {
        headers: s3?.accessKeyId
            ? {
                Authorization: `Basic ${btoa(
                    `${s3.accessKeyId}:${s3.secretAccessKey}`
                )}`,
            }
            : {},
    });

    if (!res.ok) throw new Error(`Failed to load i18n ${lang}`);
    return await res.json();
}

export function translate(dict: NoctaI18nDict, key: string): string {
    const parts = key.split(".");
    let current: any = dict;
    for (const p of parts) {
        current = current?.[p];
        if (current === undefined) return key;
    }
    return typeof current === "string" ? current : key;
}