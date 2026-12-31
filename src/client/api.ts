import type { Result } from "@ubccpsc/210-toolkit/core";
import { Category, Transaction, Date } from "../server/model/nomad";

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

export type BudgetDetails = {
	id: string;
	title: string;
	income: number;
	expenses: number;
	savings: number;
	cashBalance: number;
}

// --- shape checking ----------------------------------------------------------
// A JSON body is `unknown` until it is checked. These helpers check it.

/**
 * The fields of a JSON object.
 *
 * @param {unknown} raw a parsed JSON value
 * @returns {Result<Record<string, unknown>, string>} a shallow copy of its fields, or undefined if value
 *   is null, an array, or not an object
 */
export function fieldsOf(raw: unknown): Result<Record<string, unknown>, string> {
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
		return { ok: false, error: "response body is not an object or is null" };
	}
	const fields: {[key: string]: unknown} = raw as {[key: string]: unknown};
	return { ok: true, value: fields };
}

/**
 * One field that must be a string.
 *
 * @param {Record<string, unknown>} fields an object's fields
 * @param {string} name the field to read
 * @returns {Result<string, string>} the string, or "expected a string for <name>"
 */
export function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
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
 * @returns {Result<string, string>} the number, or "expected a number for <name>"
 */
export function numberField(fields: Record<string, unknown>, name: string): Result<number, string> {
	const value = fields[name];
	if (typeof value !== "number" || Number.isFinite(value) === false) {
		return { ok: false, error: "expected a number for " + name };
	}
	return { ok: true, value: value };
}

/**
 * `raw` as a Date, if it is one.
 *
 * @param {unknown} raw the value to check
 * @returns {Result<Date, string>} the phase, or undefined
 */
export function rawToDate(raw: unknown): Result<Date, string> {
	const fields = fieldsOf(raw);
	if (fields.ok === false) {
		return fields;
	}

	const day = numberField(fields.value, "day");
	if (day.ok === false) {
		return day;
	}

	const month = numberField(fields.value, "month");
	if (month.ok === false) {
		return month;
	}

	const year = numberField(fields.value, "year");
	if (year.ok === false) {
		return year;
	}

	if (day.value <= 0 || day.value > 31 || month.value <= 0 || month.value > 12 || year.value < 0) {
		return { ok: false, error: "day, month, and year are all numbers but represent an invalid transaction date" };
	}
	return { 
		ok: true,
		value: { 
			day: day.value,
			month: month.value,
			year: year.value
		}
	};
}

/**
 * `raw` as a Category, if it is one.
 *
 * @param {unknown} raw the value to check
 * @returns {Category | undefined} the phase, or undefined
 */
export function rawToCategory(raw: unknown): Result<Category, string> {
	const fields = fieldsOf(raw);
	if (fields.ok === false) {
		return fields;
	}

	const category = stringField(fields.value, "category");
	if (category.ok === false) {
		return category;
	}

	const known: string[] = ["Income", "Restaurants", "Groceries", "Transportation", "Healthcare", "Education", "Household Expenses", "Personal Expenses", "Retail", "Entertainment & Recreation", "Travel", "Foreign Currency Transactions", "Savings", "TFSA", "FHSA", "RRSP"];
	if (known.includes(category.value) === false) {
		return { ok: false, error: "category extracted was not found in known Transaction categories" };
	}

	return { ok: true, value: category.value as Category }
}

/**
 * Checks that a value is a BudgetSummary.
 *
 * @param {unknown} raw one entry of the GET /budgets body
 * @returns {Result<BudgetSummary, string>} the summary, or "expected a budget object" or the
 *   first bad field's error
 */
export function rawToBudgetSummary(raw: unknown): Result<BudgetSummary, string> {
	const fields = fieldsOf(raw);
	if (fields.ok === false) {
		return fields;
	}

	const id = stringField(fields.value, "id");
	if (id.ok === false) {
		return id;
	}

	const title = stringField(fields.value, "title");
	if (title.ok === false) {
		return title;
	}

	// const income = numberField(fields.value, "income");
	// if (income.ok === false) {
	// 	return income;
	// }

	// const expenses = numberField(fields.value, "expenses");
	// if (expenses.ok === false) {
	// 	return expenses;
	// }

	// const savings = numberField(fields.value, "savings");
	// if (savings.ok === false) {
	// 	return savings;
	// }

	// const cashBalance = numberField(fields.value, "cashBalance");
	// if (cashBalance.ok === false) {
	// 	return cashBalance;
	// }

	return { 
		ok: true, 
		value: { 
			id: id.value, 
			title: title.value,
			// income: income.value,
			// expenses: expenses.value,
			// savings: savings.value,
			// cashBalance: cashBalance.value,
		} 
	};
}

/**
 * Checks that a value is a BudgetSummary.
 *
 * @param {unknown} raw one entry of the GET /budgets body
 * @returns {Result<BudgetSummary, string>} the summary, or "expected a budget object" or the
 *   first bad field's error
 */
export function rawToBudgetDetails(raw: unknown): Result<BudgetDetails, string> {
	const summary = rawToBudgetSummary(raw);
	const fields = fieldsOf(raw);
	if (summary.ok === false) {
		return summary;
	}
	if (fields.ok === false) {
		return fields;
	}

	const income = numberField(fields.value, "income");
	if (income.ok === false) {
		return income;
	}

	const expenses = numberField(fields.value, "expenses");
	if (expenses.ok === false) {
		return expenses;
	}

	const savings = numberField(fields.value, "savings");
	if (savings.ok === false) {
		return savings;
	}

	const cashBalance = numberField(fields.value, "cashBalance");
	if (cashBalance.ok === false) {
		return cashBalance;
	}

	return { 
		ok: true, 
		value: { 
			id: summary.value.id, 
			title: summary.value.title,
			income: income.value,
			expenses: expenses.value,
			savings: savings.value,
			cashBalance: cashBalance.value,
		} 
	};
}

/**
 * Checks that a value is a Transaction. Only the types are checked, not the ranges.
 *
 * @param {unknown} raw one transaction from a response body
 * @returns {Result<Transaction, string>} the transaction, or "expected a transaction object", the first
 *   bad number's error, or "expected a moon phase for phase"
 */
export function rawToTransaction(raw: unknown): Result<Transaction, string> {
	const fields = fieldsOf(raw);
	if (fields.ok === false) {
		return fields;
	}

	const name = stringField(fields.value, "name");
	if (name.ok === false) {
		return name;
	}

	const date = rawToDate(fields.value.date); // rawToDate() expects a date object with day, month, and year, so fields.value.date is the right argument.
	if (date.ok === false) {
		return date;
	}

	const category = rawToCategory(fields.value); // rawToCategory() expects an object with a category field. Passing fields.value.category gave it just the string "Income", which it rejected as not being an object. Passing fields.value lets it read the category field from the whole transaction.
	if (category.ok === false) {
		return category;
	}

	const amount = numberField(fields.value, "amount");
	if (amount.ok === false) {
		return amount;
	}

	return { 
		ok: true, 
		value: new Transaction(name.value, date.value, category.value, amount.value) 
	};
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
		return { ok: false, error: "response body is not a list" }
	};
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
	if (fields.ok && typeof fields.value.error === "string") {
		return fields.value.error;
	}
	return "the Budget service answered with status " + status;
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
		return { ok: false, error: body.error }
	}

	return toList(body.value, rawToBudgetSummary);
}

/**
 * GET /budgets/:id: one budget's manifest entry.
 *
 * @param {FetchLike} fetchLike the function to send the request with
 * @param {string} id the budget id
 * @returns {Promise<Result<BudgetSummary, string>>} the budget; otherwise getJson's error, such as
 *   the 404's message for an unknown id, or a shape error
 */
export async function getBudget(fetchLike: FetchLike, id: string): Promise<Result<BudgetDetails, string>> {
	const body = await getJson(fetchLike, "budgets/" + encodeURIComponent(id));
	if (body.ok === false) {
		return body;
	}
	return rawToBudgetDetails(body.value);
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
		return { ok: false, error: body.error }
	}
	return toList(body.value, rawToTransaction);
	// Explainer_5. sends the fetched transactions JSON body by id and day from nomadApi.ts and sends it to dashboard.ts showBudget(), in getBudget() it uses rawToBudgetSummary to instantiate a BudgetSummary and sends it to dashboard.ts
}

export async function addTransaction(
	fetchLike: FetchLike,
	id: string,
	transaction: Transaction,
): Promise<Result<Transaction, string>> {
	const body = await postJson(
		fetchLike,
		"budgets/" + encodeURIComponent(id) + "/transactions",
		{
			name: transaction.getName(),
			date: transaction.getDate(),
			category: transaction.getCategory(),
			amount: transaction.getAmount(),
		}
	);

	if (body.ok === false) {
		return { ok: false, error: body.error }
	}
	return rawToTransaction(body.value);
}
