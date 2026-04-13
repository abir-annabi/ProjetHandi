export const API_AUTH_URL = process.env.NEXT_PUBLIC_API_AUTH_URL ?? "http://localhost:4000";

export const construireUrlApi = (chemin: string) => `${API_AUTH_URL}${chemin}`;
