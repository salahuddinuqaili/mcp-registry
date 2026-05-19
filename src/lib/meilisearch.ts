import { MeiliSearch } from "meilisearch";

const host = process.env.MEILISEARCH_URL ?? "http://localhost:7700";
const apiKey = process.env.MEILISEARCH_KEY ?? "";

export const searchClient = new MeiliSearch({ host, apiKey });

export const SERVERS_INDEX = "servers";
