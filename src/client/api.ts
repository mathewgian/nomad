import type { Result } from "@ubccpsc/210-toolkit/core";
import { Category, Transaction, Date } from "../server/model/nomad";
import { request } from "node:http";

/**
 *
 * The API client: one typed function per endpoint of the tide service. Each
 * one builds the URL, sends the request through the `fetch` it is given,
 * turns a failure status into a Result error carrying the server's message,
 * and checks the shape of a successful body before returning it as a typed
 * value. Nothing untyped escapes this file.
 *
 * The fetch function is a parameter so the real page can pass the browser's
 * `fetch` and tests can pass a fake (see ../testSupport.ts).
 *
 * URLs are RELATIVE ("budgets/tofino"), never absolute ("/budgets/tofino").
 * The page may be served under a path prefix, as it is in the PrairieLearn
 * workspace, and a relative URL keeps working there.
 */

/** The shape of `fetch`: the browser's own function has this type. */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** One entry of GET /budgets. */
export type BudgetSummary = {
	id: string;
	title: string;
};

/** The body of GET /budgets/:id. */
export type BudgetDetails = {
	id: string;
	title: string;
};

const CATEGORIES: Category[] = ["Income", "Restaurants", "Groceries", "Transportation", "Healthcare", "Education", "Household Expenses", "Personal Expenses", "Retail", "Entertainment & Recreation", "Travel", "Foreign Currency Transactions", "Savings", "TFSA", "FHSA", "RRSP"];

// --- shape checking ----------------------------------------------------------
// A JSON body is `unknown` until it is checked. These helpers check it.

/**
 * The fields of a JSON object.
 *
 * @param {unknown} value a parsed JSON value
 * @returns {Record<string, unknown> | undefined} a shallow copy of its fields, or undefined if value
 *   is null, an array, or not an object
 */
function fieldsOf(value: unknown): Record<string, unknown> | undefined {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return undefined;
	}
	return Object.fromEntries(Object.entries(value));
}

/**
 * One field that must be a string.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<string, string>} the string, or "expected a string for <name>"
 */
function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
	const value = fields[name];
	if (typeof value !== "string") {
		return { ok: false, error: "expected a string for " + name };
	}
	return { ok: true, value: value };
}

/**
 * One field that must be a finite number.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<number, string>} the number, or "expected a number for <name>"
 */
function numberField(fields: Record<string, unknown>, name: string): Result<number, string> {
	const value = fields[name];
	if (typeof value !== "number" || Number.isFinite(value) === false) {
		return { ok: false, error: "expected a number for " + name };
	}
	return { ok: true, value: value };
}

/**
 * `value` as a Date, if it is one.
 *
 * @param {unknown} value the value to check
 * @returns {Date | undefined} the phase, or undefined
 */
function dateOf(value: unknown): Date | undefined {
	if (typeof value !== "object" || value === null) {
		return undefined;
	};
	const fields = value as Record<string, unknown>;
	// const day = fields.day;
	// const month = fields.month;
	// const year = fields.year;
	const { day, month, year } = fields;
	if (typeof day !== "number" || typeof month !== "number" || typeof year !== "number" || day < 1 || day > 31 || month < 1 || month > 12 || year < 0) {
		return undefined;
	}
	return { day, month, year };
}

/**
 * `value` as a Category, if it is one.
 *
 * @param {unknown} value the value to check
 * @returns {Category | undefined} the phase, or undefined
 */
function categoryOf(value: unknown): Category | undefined {
	return CATEGORIES.find((category: Category): boolean => category === value);
}

/**
 * Checks that a value is a BudgetSummary.
 *
 * @param {unknown} value one entry of the GET /budgets body
 * @returns {Result<BudgetSummary, string>} the summary, or "expected a budget object" or the
 *   first bad field's error
 */
function toBudgetSummary(value: unknown): Result<BudgetSummary, string> {
	const fields = fieldsOf(value);
	if (fields === undefined) {
		return { ok: false, error: "expected a budget object" };
	}
	const id = stringField(fields, "id");
	const title = stringField(fields, "title");
	if (id.ok === false) {
		return id;
	}
	if (title.ok === false) {
		return title;
	}
	return { ok: true, value: { id: id.value, title: title.value } };
}

/**
 * Checks that a value is a BudgetDetails.
 *
 * @param {unknown} value the GET /budgets/:id body
 * @returns {Result<BudgetDetails, string>} the details, or "expected a budget object" or the
 *   error for meanLevel or maxHeight
 */
function toBudgetDetails(value: unknown): Result<BudgetDetails, string> {
	const summary = toBudgetSummary(value);
	const fields = fieldsOf(value);
	if (summary.ok === false || fields === undefined) {
		return { ok: false, error: "expected a budget object" };
	}
	return {
		ok: true,
		value: {
			id: summary.value.id,
			title: summary.value.title,
		},
	};
}

/**
 * Checks that a value is a Transaction. Only the types are checked, not the ranges.
 *
 * @param {unknown} value one transaction from a response body
 * @returns {Result<Transaction, string>} the transaction, or "expected a transaction object", the first
 *   bad number's error, or "expected a moon phase for phase"
 */
export function toTransaction(value: unknown): Result<Transaction, string> {
	const fields = fieldsOf(value);
	if (fields === undefined) {
		return { ok: false, error: "expected a transaction object" };
	}
	const name = stringField(fields, "name");
	const date = dateOf(fields.date);
	const category = categoryOf(fields.category);
	const amount = numberField(fields, "amount");
	if (name.ok === false) {
		return name;
	}
	if (date === undefined) {
		return { ok: false, error: "expected a date for date" };
	}
	if (category === undefined) {
		return { ok: false, error: "expected a category for category" };
	}
	if (amount.ok === false) {
		return amount;
	}
	return { ok: true, value: new Transaction(name.value, date, category, amount.value) };
}

/**
 * Checks every element of a JSON array with `toItem`, stopping at the first bad one.
 *
 * @param {unknown} value a parsed JSON value
 * @param {(item: unknown) => Result<T, string>} toItem the check for one element
 * @returns {Result<T[], string>} the checked elements, in order, or "expected a list" or the first
 *   bad element's error
 */
function toList<T>(value: unknown, toItem: (item: unknown) => Result<T, string>): Result<T[], string> {
	if (Array.isArray(value) === false) {
		return { ok: false, error: "expected a list" };
	}
	const items: T[] = [];
	for (const element of value as unknown[]) {
		const item = toItem(element);
		if (item.ok === false) {
			return item;
		}
		items.push(item.value);
	}
	return { ok: true, value: items };
}

// --- talking to the service --------------------------------------------------

/**
 * A response's body, parsed as JSON.
 *
 * @param {Response} response the response
 * @returns {Promise<unknown>} the parsed body, or undefined if it is not JSON; never rejects
 */
async function bodyOf(response: Response): Promise<unknown> {
	try {
		return await response.json();
	} catch {
		return undefined;
	}
}

/**
 * The error message a failure response carries.
 *
 * @param {number} status the response's status code
 * @param {unknown} body the parsed body
 * @returns {string} the body's `error` string, or "the tide service answered with status <status>"
 */
function failureMessage(status: number, body: unknown): string {
	const fields = fieldsOf(body);
	if (fields !== undefined && typeof fields.error === "string") {
		return fields.error;
	}
	return "the tide service answered with status " + status;
}

/**
 * GETs a relative URL. A network failure, such as the service not running, is an error, not an
 * exception.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} url a relative URL, such as "budgets/tofino"
 * @returns {Promise<Result<unknown, string>>} the parsed body; or the server's error message for a
 *   failure status, or "could not reach the tide service: <reason>"; never rejects
 */
async function getJson(fetchLike: FetchLike, url: string): Promise<Result<unknown, string>> {
	try {
		const response = await fetchLike(url);
		const body = await bodyOf(response);
		if (response.ok === false) {
			return { ok: false, error: failureMessage(response.status, body) };
		}
		return { ok: true, value: body };
	} catch (error) {
		return { ok: false, error: "could not reach the tide service: " + String(error) };
	}
}

/* GENAI DISCLOSURE: Start Code Generated by [GPT Luna 6] on [24 November 2026] */

export async function postJson(
	fetchLike: FetchLike,
	url: string,
	requestBody: unknown,
): Promise<Result<unknown, string>> {
	try {
		const response = await fetchLike(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(requestBody),
		});
		const body = await bodyOf(response);

		if (!response.ok) {
			return { ok: false, error: failureMessage(response.status, body) };
		}
		return { ok: true, value: body };
	} catch (error) {
		return { ok: false, error: "could not reach the budget service: " + String(error) };
	}
}

/* GENAI DISCLOSURE: End Code Generated by [GPT Luna 6] on [24 November 2026] */

// --- the endpoints -----------------------------------------------------------

/**
 * GET /budgets: every budget, in manifest order.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @returns {Promise<Result<BudgetSummary[], string>>} the budgets; otherwise getJson's error, or a
 *   shape error if the body is malformed
 */
export async function getBudgets(fetchLike: FetchLike): Promise<Result<BudgetSummary[], string>> {
	const body = await getJson(fetchLike, "budgets");
	if (body.ok === false) {
		return body;
	}
	return toList(body.value, toBudgetSummary);
}

/**
 * GET /budgets/:id: one budget's manifest entry.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} id the budget id
 * @returns {Promise<Result<BudgetDetails, string>>} the budget; otherwise getJson's error, such as
 *   the 404's message for an unknown id, or a shape error
 */
export async function getBudget(fetchLike: FetchLike, id: string): Promise<Result<BudgetDetails, string>> {
	const body = await getJson(fetchLike, "budgets/" + encodeURIComponent(id));
	if (body.ok === false) {
		return body;
	}
	return toBudgetDetails(body.value);
}

/**
 * GET /budgets/:id/transactions, optionally for one day.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} id the budget id
 * @param {number} [day] the day; every transaction when undefined
 * @returns {Promise<Result<Transaction[], string>>} the transactions in chronological order; otherwise
 *   getJson's error, such as the 404 or 400 message, or a shape error
 */
export async function getTransactions(
	fetchLike: FetchLike,
	id: string,
	day?: number,
): Promise<Result<Transaction[], string>> {
	const query = day === undefined ? "" : "?day=" + encodeURIComponent(String(day));
	const body = await getJson(fetchLike, "budgets/" + encodeURIComponent(id) + "/transactions" + query);
	if (body.ok === false) {
		return body;
	}
	return toList(body.value, toTransaction);
	// 5. sends the fetched transactions JSON body by id and day from nomadApi.ts and sends it to dashboard.ts showBudget()
}

/* GENAI DISCLOSURE: Start Code Generated by [GPT Luna 6] on [24 November 2026] */

export async function addTransaction(
	fetchLike: FetchLike,
	id: string,
	transaction: Transaction,
): Promise<Result<Transaction, string>> {
	const body = await postJson(
		fetchLike,
		"budgets/" + encodeURIComponent(id) + "/transactions",
		{
			name: transaction.transactionName,
			date: transaction.transactionDate,
			category: transaction.transactionCategory,
			amount: transaction.transactionAmount,
		}
	);

	if (body.ok === false) return body;
	return toTransaction(body.value);
}

/* GENAI DISCLOSURE: End Code Generated by [GPT Luna 6] on [24 November 2026] */