import { wire } from "./app";
import { HttpNomadApi } from "./client/nomadApi";

/**
 * The browser entry point: the one place the real page meets the real `fetch`, wrapped in an
 * HttpNomadApi. `pnpm tsx src/start.ts` bundles this file and everything it imports into
 * public/app.js, which public/index.html loads. Tests never run this; they call `wire`
 * themselves with a FakeNomadApi.
 */
wire(document, new HttpNomadApi((url: string, init?: RequestInit): Promise<Response> => fetch(url, init))).catch(
	(error: unknown): void => {
		document.body.textContent = "The dashboard could not start: " + String(error);
	},
);