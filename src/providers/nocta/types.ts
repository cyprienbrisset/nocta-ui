export interface NoctaS3Config {
    endpoint: string;
    bucket: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    region?: string;
    public?: boolean;
}

export interface TweakCNThemeJSON {
    $schema?: string;
    name?: string;
    type?: "registry:style";
    css?: Record<string, any>;
    cssVars: {
        theme: Record<string, string>;
        light: Record<string, string>;
        dark: Record<string, string>;
    };
}

export interface NoctaI18nDict {
    [key: string]: string | NoctaI18nDict;
}

export interface NoctaProviderConfig {
    s3?: NoctaS3Config;
    theme?: string; // Nom du thème (ex: catppuccin)
    mode?: "light" | "dark" | "auto";
    defaultLanguage?: string; // "en" ou "fr"
    supportedLanguages?: string[];
    autoPersist?: boolean;
}