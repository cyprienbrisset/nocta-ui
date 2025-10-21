import { NoctaS3Config } from "./types";

export async function fetchFromS3(
    s3: NoctaS3Config,
    key: string
): Promise<any> {
    // public → accès direct via HTTP
    if (s3.public) {
        const url = `${s3.endpoint}/${s3.bucket}/${key}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch ${key} from ${url}`);
        return await res.json();
    }

    // privé → pré-signé (simple exemple)
    const credentials = btoa(`${s3.accessKeyId}:${s3.secretAccessKey}`);
    const url = `${s3.endpoint}/${s3.bucket}/${key}`;
    const res = await fetch(url, {
        headers: { Authorization: `Basic ${credentials}` },
    });
    if (!res.ok) throw new Error(`Unauthorized or missing file ${key}`);
    return await res.json();
}