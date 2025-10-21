export async function fetchFromS3<T = any>(
    baseUrl: string,
    filePath: string,
    options?: RequestInit
): Promise<T | null> {
    try {
        const normalizedBase = baseUrl.replace(/\/+$/, "");
        const normalizedPath = filePath.replace(/^\/+/, "");
        const url = `${normalizedBase}/${normalizedPath}`;
        const res = await fetch(url, options);
        if (!res.ok) throw new Error(`Failed to fetch ${url}`);
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            return (await res.json()) as T;
        }
        throw new Error(`Unexpected content type for ${url}: ${contentType ?? "unknown"}`);
    } catch (err) {
        console.error("S3 fetch error:", err);
        return null;
    }
}
