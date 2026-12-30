declare namespace NodeJS {
  interface ProcessEnv {
    /** Clé opcional de la API de NVD (aumenta el rate limit de 5 a 50 req/30s). */
    readonly NVD_API_KEY?: string;
    /** Clé de https://www.abuseipdb.com/api/2/check (requerida para /api/ip). */
    readonly ABUSEIPDB_API_KEY?: string;
  }
}
