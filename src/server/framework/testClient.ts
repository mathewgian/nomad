import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Category, Transaction, Budget, Date } from "../model/nomad"
import { routes } from "../routes";
import { type BudgetSeed, startService, type BudgetService } from "../service";
import { dispatch, type HttpResponse } from "./router";

/**
 * The test client runs the service in-process on a test's stations and calls
 * handlers through `dispatch`, so tests check status codes and bodies without
 * a socket. Each client persists to its own temporary directory, so tests
 * cannot interfere with each other or with `data/`.
 */
export type TestClient = {
	/**
	 * GET `path`, which may carry a query string: "/stations/x/readings?day=3".
	 *
	 * @param {string} path the path to request
	 * @returns {Promise<HttpResponse>} the handler's response, or 404 if no route matches; rejects
	 *   if the handler throws
	 */
	get: (path: string) => Promise<HttpResponse>;
	/**
	 * POST `body` (already a value, not JSON text) to `path`.
	 *
	 * @param {string} path the path to post to
	 * @param {unknown} body the request body, passed to the handler as is
	 * @returns {Promise<HttpResponse>} the handler's response, or 404 if no route matches; rejects
	 *   if the handler throws
	 */
	post: (path: string, body: unknown) => Promise<HttpResponse>;
	/**
	 * Replaces the service with a new one on the same persist directory, as a server restart would.
	 *
	 * @returns {Promise<void>} resolves once the new service is up, each station loaded from its
	 *   persisted file if usable, otherwise reseeded
	 */
	restart: () => Promise<void>;
	/** Where this client's stations persist their readings. */
	persistDir: string;
	/**
	 * Removes the persist directory.
	 *
	 * @returns {Promise<void>} resolves once the directory is removed
	 */
	stop: () => Promise<void>;
};

/**
 * Starts a client on a fresh temporary directory. Start one in `beforeEach` and
 * `stop` it in `afterEach`, so every test gets its own service.
 *
 * @param {BudgetSeed[]} stations the stations to serve, also used to reseed on `restart`
 * @returns {Promise<TestClient>} the started client
 */
export async function startTestClient(budgets: BudgetSeed[]): Promise<TestClient> {
	const persistDir = await mkdtemp(join(tmpdir(), "lab4-"));
	let service: BudgetService = await startService(budgets, persistDir);
	return {
		get: (path: string): Promise<HttpResponse> => dispatch(routes, service, "GET", path, undefined),
		post: (path: string, body: unknown): Promise<HttpResponse> => dispatch(routes, service, "POST", path, body),
		restart: async (): Promise<void> => {
			service = await startService(budgets, persistDir);
		},
		persistDir: persistDir,
		stop: (): Promise<void> => rm(persistDir, { recursive: true, force: true }),
	};
}

/**
 * A transaction, for building test budgets. Nothing is checked.
 *
 * @param {number} name
 * @param {number} date
 * @param {number} category
 * @param {Category} amount
 * @returns {Transaction}
 */
export function transaction(name: string, date: Date, category: Category, amount: number): Transaction {
	return new Transaction(name, date, category, amount);
}

/**
 * A test budget with a made-up manifest entry. `transactions` need not be in
 * order; the service sorts them when it seeds the station.
 *
 * @param {string} id
 * @param {Transaction[]} transactions
 * @returns {BudgetSeed}
 */
export function budget(id: string, transactions: Transaction[]): BudgetSeed {
	return {
		info: { id: id, title: "Budget " + id },
		transactions: transactions,
	};
}
