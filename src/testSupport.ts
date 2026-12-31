import { readFile } from "node:fs/promises";
import type { Result } from "@ubccpsc/210-toolkit/core";
import { FetchLike, BudgetSummary, BudgetDetails } from "./client/api";
import type { NomadApi } from "./client/nomadApi";
import { Budget, Transaction } from "./server/model/nomad";
import { startTestClient } from "./server/framework/testClient";
import type { BudgetSeed } from "./server/service";

/**
 * NOTE: You will not need to modify this file. It is for tests only; nothing
 * here runs in the browser.
 *
 * Three things the tests need:
 *
 * - FakeNomadApi, a NomadApi that answers from memory, for testing the
 *   dashboard without HTTP. It records every call and can be told to fail.
 * - a `fetch` that answers like the real service without a network, for
 *   testing HttpNomadApi. The fake runs the Nomad service in-process on
 *   stations the test supplies and records every URL it is asked for.
 * - the page's HTML, so a test can put it into a document.
 */

export type FakeService = {
	/** Hand this to `wire` in place of the browser's fetch. */
	fetch: FetchLike;
	/** Every relative URL the page has requested, oldest first. */
	requests: string[];
	/**
	 * Releases the fake service's temporary files. Call it in afterEach.
	 *
	 * @returns {Promise<void>} resolves once they are removed
	 */
	stop: () => Promise<void>;
};

/**
 * Starts the Nomad service in-process on `budgets` and wraps it as a fetch function. Only GET is
 * supported, which is all the dashboard uses.
 *
 * @param {BudgetSeed[]} budgets the budgets to serve
 * @returns {Promise<FakeService>} the fake fetch, its request log, and `stop`
 */
export async function startFakeService(budgets: BudgetSeed[]): Promise<FakeService> {
	const client = await startTestClient(budgets);
	const requests: string[] = [];
	/**
	 * Answers one request from the in-process service, after recording its URL.
	 *
	 * @param {string} url a relative URL, such as "budgets/tofino"
	 * @param {RequestInit} [init] the request options; any method but GET is a 405
	 * @returns {Promise<Response>} the service's answer as a JSON response
	 */
	const fetchLike: FetchLike = async (url: string, init?: RequestInit): Promise<Response> => {
		requests.push(url);
		if (init?.method !== undefined && init.method !== "GET") {
			return jsonResponse(405, { error: "the fake service only answers GET" });
		}
		const response = await client.get(url.startsWith("/") ? url : "/" + url);
		return jsonResponse(response.status, response.body);
	};
	return { fetch: fetchLike, requests: requests, stop: client.stop };
}

/**
 * A JSON response, as fetch returns one.
 *
 * @param {number} status the status code
 * @param {unknown} body the body; undefined is sent as null
 * @returns {Response} the response
 */
function jsonResponse(status: number, body: unknown): Response {
	return new Response(JSON.stringify(body ?? null), {
		status: status,
		headers: { "Content-Type": "application/json" },
	});
}

/**
 * The page's HTML with its script tags removed, ready to be assigned to
 * `document.body.innerHTML`. The script is removed because a test wires the
 * page itself, by calling `wire` with a fake fetch.
 *
 * @returns {Promise<string>} the HTML of public/index.html without its <script> elements
 * @throws {Error} "could not find public/index.html from <directory>" if the file is missing
 */
export async function pageHtml(): Promise<string> {
	const html = await readFile("public/index.html", "utf8")
		.catch((): Promise<string> => readFile("workspace/public/index.html", "utf8"))
		.catch((): never => {
			throw new Error("could not find public/index.html from " + process.cwd());
		});
	return html.replace(/<script[\s\S]*?<\/script>/g, "");
}

/**
 * A NomadApi that answers from memory, from the budgets it is given. It never touches the
 * network, so dashboard tests are fast and need no service. It records every call, and it can be
 * told to fail.
 */
export class FakeNomadApi implements NomadApi {
	/** Every call so far, oldest first: "budgets", "budget alpha", "transactions alpha", "transactions alpha 2". */
	public readonly calls: string[] = [];
	/** When set, every call fails with this error message. */
	public failure: string | undefined = undefined;
	private readonly seeds: BudgetSeed[];

	/**
	 * Keeps the budgets to answer from.
	 *
	 * @param {BudgetSeed[]} seeds the budgets, built with `budget` and `transaction`
	 */
	public constructor(seeds: BudgetSeed[]) {
		this.seeds = seeds;
	}

	/**
	 * Lists the budgets in summary form.
	 *
	 * @returns {Promise<Result<BudgetSummary[], string>>} one summary per seed, in seed order, or
	 *   the failure
	 */
	public budgets(): Promise<Result<BudgetSummary[], string>> {
		this.calls.push("budgets");
		if (this.failure !== undefined) {
			return Promise.resolve({ ok: false, error: this.failure });
		}

		const summaries = this.seeds.map(
			(seed: BudgetSeed): BudgetSummary => ({
				id: seed.info.id,
				title: seed.info.title,
			}),
		);

		return Promise.resolve({ 
			ok: true, 
			value: summaries 
		});
	}

	/**
	 * Describes one budget in detailed form.
	 *
	 * @param {string} id the budget id
	 * @returns {Promise<Result<BudgetSummary, string>>} the budget, or "no budget with id '<id>'",
	 *   or the failure
	 */
	public budget(id: string): Promise<Result<BudgetDetails, string>> {
		this.calls.push("budget " + id);
		const seed = this.find(id);

		if (typeof seed === "string") {
			return Promise.resolve({ ok: false, error: seed });
		}

		const budget = new Budget();
		for (const transaction of seed.transactions) {
			budget.addTransaction(transaction);
		}

		return Promise.resolve({ 
			ok: true, 
			value: { 
				...seed.info,
				income: budget.sumIncome(),
				expenses: budget.sumExpenses(),
				savings: budget.sumSavings(),
				cashBalance: budget.cashBalance()
			} 
		});
	}

	/**
	 * Lists a budget's transactions: one day's, or the whole month's.
	 *
	 * @param {string} id the budget id
	 * @param {number} [day] the day; the whole month when undefined
	 * @returns {Promise<Result<Transaction[], string>>} the transactions in chronological order, or
	 *   "no budget with id '<id>'", or the failure
	 */
	public transactions(id: string, day?: number): Promise<Result<Transaction[], string>> {
		this.calls.push(day === undefined ? "transactions " + id : "transactions " + id + " " + day);
		const seed = this.find(id);
		if (typeof seed === "string") {
			return Promise.resolve({ ok: false, error: seed });
		}
		const transactions = seed.transactions
			.filter((transaction: Transaction): boolean => day === undefined || transaction.getDate().day === day)
			.map((t: Transaction) => new Transaction(
			t.getName(),
			{ ...t.getDate() },
			t.getCategory(),
			t.getAmount(),))
			.sort((a: Transaction, b: Transaction): number => (a.getDate().day !== b.getDate().day ? a.getDate().month - b.getDate().month : a.getDate().year - b.getDate().year));
		return Promise.resolve({ ok: true, value: transactions });
	}

	public addTransaction(id: string, transaction: Transaction): Promise<Result<Transaction, string>> {
		this.calls.push("addTransaction " + id);
		const seed = this.find(id);

		if (typeof seed === "string") {
			return Promise.resolve({
				ok: false,
				error: seed
			});
		}

		const saved = new Transaction(
			transaction.getName(),
			{ ...transaction.getDate() },
			transaction.getCategory(),
			transaction.getAmount(),
		);
		seed.transactions.push(saved);
		return Promise.resolve({
			ok: true,
			value: saved
		});
	}

	/**
	 * The seed with this id, or the error message to answer with.
	 *
	 * @param {string} id the budget id
	 * @returns {BudgetSeed | string} the seed, the failure, or "no budget with id '<id>'"
	 */
	private find(id: string): BudgetSeed | string {
		if (this.failure !== undefined) {
			return this.failure;
		}
		const seed = this.seeds.find((candidate: BudgetSeed): boolean => candidate.info.id === id);
		return seed ?? "no budget with id '" + id + "'";
	}
}