import type { Result } from "@ubccpsc/210-toolkit/core";
import type { Transaction } from "../server/model/nomad";
import { getTransactions, getBudget, getBudgets, FetchLike, BudgetSummary, addTransaction as postBudgetTransaction, postJson, rawToTransaction } from "./api";

/**
 * Everything the dashboard asks of the service. The dashboard depends on this contract, not
 * on HTTP: the page passes it an HttpNomadApi, and tests pass a FakeNomadApi.
 */
export interface NomadApi {
	/**
	 * Lists every budget.
	 *
	 * @returns {Promise<Result<BudgetSummary[], string>>} the budgets, in manifest order, or why
	 *   they could not be listed
	 */
	budgets(): Promise<Result<BudgetSummary[], string>>;

	/**
	 * Describes one budget.
	 *
	 * @param {string} id the budget id
	 * @returns {Promise<Result<BudgetSummary, string>>} the budget, or why it could not be found
	 */
	budget(id: string): Promise<Result<BudgetSummary, string>>;

	/**
	 * Lists a budget's transactions: one day's, or the whole month's.
	 *
	 * @param {string} id the budget id
	 * @param {number} [day] the day; the whole month when undefined
	 * @returns {Promise<Result<Transaction[], string>>} the transactions in chronological order, or why
	 *   they could not be listed
	 */
	transactions(id: string, day?: number): Promise<Result<Transaction[], string>>;

	addTransaction(id: string, transaction: Transaction): Promise<Result<Transaction, string>>;
}

// TASK T1: HttpNomadApi. The NomadApi interface above is provided and must not
// change: the dashboard, FakeNomadApi, and the autograder all depend on it.
// Each method of HttpNomadApi passes its work to the matching function in ./api
// (getBudgets, getBudget, getTransactions). See README.md T1.

/**
 * TODO (TASK T1): Describe what an HttpNomadApi is.
 */
export class HttpNomadApi implements NomadApi {
	// TODO (TASK T1): a private field for the fetch function
	private fetchLike: FetchLike;

	/**
	 * TODO (TASK T1): Write the constructor's contract.
	 *
	 * @param {FetchLike} fetchLike
	 */
	public constructor(fetchLike: FetchLike) {
		// void fetchLike; // stub
		this.fetchLike = fetchLike;
	}

	/**
	 * TODO (TASK T1): Write this method's contract.
	 *
	 * @returns {Promise<Result<BudgetSummary[], string>>}
	 */
	public budgets(): Promise<Result<BudgetSummary[], string>> {
		// return Promise.resolve({ ok: false, error: "not implemented" }); // stub
		return getBudgets(this.fetchLike);
	}

	/**
	 * TODO (TASK T1): Write this method's contract.
	 *
	 * @param {string} id
	 * @returns {Promise<Result<BudgetSummary, string>>}
	 */
	public budget(id: string): Promise<Result<BudgetSummary, string>> {
		void id;
		// return Promise.resolve({ ok: false, error: "not implemented" }); // stub
		return getBudget(this.fetchLike, id);
	}

	/**
	 * TODO (TASK T1): Write this method's contract.
	 *
	 * @param {string} id
	 * @param {number} [day]
	 * @returns {Promise<Result<Transaction[], string>>}
	 */
	public transactions(id: string, day?: number): Promise<Result<Transaction[], string>> {
		// void id;
		// void day;
		// return Promise.resolve({ ok: false, error: "not implemented" }); // stub
		return getTransactions(this.fetchLike, id, day);
		// Explainer_4. code that fetches the server.ts send transactions JSON body by id and day (if available) to send to getTransactions() in api.ts
	}

	public addTransaction(id: string, transaction: Transaction): Promise<Result<Transaction, string>> {
		return postBudgetTransaction(this.fetchLike, id, transaction);
	}
}