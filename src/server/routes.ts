import type { Result } from "@ubccpsc/210-toolkit/core";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import { findEntry, type BudgetEntry, type BudgetService, persistFile } from "./service";
import { readJsonFile, writeJsonFile } from "./persistence";
import { parseTransaction } from "./validate";

// routes and handlers are here

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<BudgetService>[] = [
	// { method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/budgets", handler: listBudgets },
	{ method: "GET", pattern: "/budgets/:id", handler: getBudget },
	{ method: "GET", pattern: "/budgets/:id/transactions", handler: getTransactions },
	{ method: "POST", pattern: "/budgets/:id/transactions", handler: postTransaction },
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
// export function getHealth(_request: HttpRequest, service: BudgetService): HttpResponse {
// 	return respond(200, { ok: true, service: service.name });
// }

/**
 * Parses a required query parameter as a finite number. Checks no range.
 *
 * @param {string | undefined} text the raw value, such as `request.query.minHeight`; undefined if absent
 * @param {string} name the parameter's name, used only in the error message
 * @returns {Result<number, string>} the number, or "<name> is required" or
 *   "<name> must be a number, got '<text>'"
 */
function numberParam(text: string | undefined, name: string): Result<number, string> {
	if (text === undefined || text === "") {
		return { ok: false, error: name + " is required" };
	}
	const value = Number(text);
	if (!Number.isFinite(value)) {
		return { ok: false, error: name + " must be a number, got '" + text + "'" };
	}
	return { ok: true, value: value };
}

/**
 * Parses a required query parameter as a whole number. Checks no range.
 *
 * @param {string | undefined} text the raw value, such as `request.query.minHours`; undefined if absent
 * @param {string} name the parameter's name, used only in the error message
 * @returns {Result<number, string>} the number, numberParam's error, or
 *   "<name> must be a whole number, got '<text>'"
 */
function wholeNumberParam(text: string | undefined, name: string): Result<number, string> {
	const parsed = numberParam(text, name);
	if (!parsed.ok) {
		return parsed;
	}
	if (!Number.isInteger(parsed.value)) {
		return { ok: false, error: name + " must be a whole number, got '" + text + "'" };
	}
	return parsed;
}

/**
 * The 404 for an id no file has.
 *
 * @param {string} id the requested id
 * @returns {HttpResponse} 404 with "no file with id '<id>'"
 */
function unknownBudget(id: string): HttpResponse {
	return fail(404, "no file with id '" + id + "'");
}

/**
 * GET /budgets: every Budgets' id and title
 *
 * @param {HttpRequest} _request unused
 * @param {BudgetService} service the service
 * @returns {HttpResponse} 200 with { id, title } per station, in manifest order
 */
export function listBudgets(_request: HttpRequest, service: BudgetService): HttpResponse {
	const summaries = service.entries.map((entry: BudgetEntry) => ({
		id: entry.info.id,
		title: entry.info.title
	}));
	return respond(200, summaries);
}

/**
 * GET /budgets/:id: one Budget's manifest entry.
 *
 * @param {HttpRequest} request `params.id` is the station id
 * @param {TideService} service the service
 * @returns {HttpResponse} 200 with { id, title, region, meanLevel, maxHeight }; 404 for an unknown id
 */
export function getBudget(request: HttpRequest, service: BudgetService): HttpResponse {
	const entry = findEntry(service, request.params.id);
	if (entry === undefined) {
		return unknownBudget(request.params.id);
	}
	return respond(200, entry.info);
}

/**
 * GET /budgets/:id/budgets: a Budget's transactions
 *
 * @param {HttpRequest} request `params.id` is the file id
 * @param {BudgetService} service the service
 * @returns {HttpResponse} 200 with the readings in chronological order, possibly none; 404 for an
 *   unknown id
 */
export function getTransactions(request: HttpRequest, service: BudgetService): HttpResponse {
	const entry = findEntry(service, request.params.id);
	if (entry === undefined) {
		return unknownBudget(request.params.id);
	}
	const all = [...entry.budget.incomeList, ...entry.budget.savingsList, ...entry.budget.expensesList];
	return respond(200, all);
}

/**
 * POST /files/:id/budgets: records the body as a new budget.
 *
 * @param {HttpRequest} request `params.id` is the station id; `body` is the reading as parsed JSON
 * @param {BudgetService} service the service
 * @returns {HttpResponse} 201 with the reading; 404 for an unknown id; 400 with parseTransaction's
 *   message for a malformed body; 409 with the model's message for a reading that is not strictly
 *   later than the latest. A failure leaves the station unchanged.
 */
export async function postTransaction(request: HttpRequest, service: BudgetService): Promise<HttpResponse> {
	const entry = findEntry(service, request.params.id);
	if (entry === undefined) {
		return unknownBudget(request.params.id);
	}
	const parsed = parseTransaction(request.body);
	try {
		parsed;
		if (!parsed.ok) {
			return fail(400, parsed.error);
		}
	} catch (error) {
		return fail(400, error instanceof Error ? error.message : String(error));
	}
	// try {
	// 	parsed;
	// } catch (error) {
	// 	const message = error instanceof Error ? error.message : String(error);
	// 	return fail(400, message);
	// }
	const recorded = entry.budget.addTransaction(parsed.value);
	// if (!recorded.ok) {
	// 	return fail(409, recorded.error);
	// }
	try {
		recorded;
	} catch (error) {
		return fail(409, error instanceof Error ? error.message : String(error));
	}

	const saved = await writeJsonFile(persistFile(service, entry.info.id), entry.budget);
	if (saved.ok === false) {
		return fail(500, saved.error);
	}
	return respond(201, parsed.value);
}