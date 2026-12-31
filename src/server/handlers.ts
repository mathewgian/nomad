import type { Result } from "@ubccpsc/210-toolkit/core";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import { findEntry, type BudgetEntry, type BudgetService, persistFile } from "./service";
import { readJsonFile, writeJsonFile } from "./persistence";
import { parseTransaction } from "./validate";

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
// export function getHealth(_request: HttpRequest, service: BudgetService): HttpResponse {
// 	return respond(200, { ok: true, service: service.name });
// }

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
		title: entry.info.title, // both id and title can be condensed as ...entry.info because it copies entry.info's (BudgetInfo) own enumerable properties which grants implementation freedom to add fields to BudgetInfo without changing here as well
		// income: entry.budget.sumIncome(),
		// expenses: entry.budget.sumExpenses(),
		// savings: entry.budget.sumSavings(),
		// cashBalance: entry.budget.cashBalance()
	}));
	return respond(200, summaries);
}

/**
 * GET /budgets/:id: one Budget's manifest entry.
 *
 * @param {HttpRequest} request `params.id` is the budget id
 * @param {TideService} service the service
 * @returns {HttpResponse} 200 with { id, title, region, meanLevel, maxHeight }; 404 for an unknown id
 */
export function getBudget(request: HttpRequest, service: BudgetService): HttpResponse {
	const entry = findEntry(service, request.params.id);
	if (entry === undefined) {
		return unknownBudget(request.params.id);
	}
	return respond(200, {
		id: entry.info.id,
		title: entry.info.title, // both id and title can be condensed as ...entry.info because it copies entry.info's (BudgetInfo) own enumerable properties which grants implementation freedom to add fields to BudgetInfo without changing here as well
		income: entry.budget.sumIncome(),
		expenses: entry.budget.sumExpenses(),
		savings: entry.budget.sumSavings(),
		cashBalance: entry.budget.cashBalance()
}); // Explainer_2. the code that sends the Budget class here to calculate income, expenses, savings, and cashBalance with the given params, then to server.ts, nomadApi.ts, api.ts, and dashboard.ts to output to user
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
	const all = [
		...entry.budget.incomeList, 
		...entry.budget.savingsList, 
		...entry.budget.expensesList
	]; // Explainer_2. the code that sends the Budget class fields to server.ts as a plain list of transactions, eventually going through server.ts, nomadApi.ts, api.ts, and dashboard.ts to output to user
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
	if (parsed.ok === false) {
		return fail(400, parsed.error);
	}
	
	try {
		entry.budget.addTransaction(parsed.value);
	} catch (error) {
		return fail(409, error instanceof Error ? error.message : String(error));
	}

	const saved = await writeJsonFile(persistFile(service, entry.info.id), entry.budget);
	if (saved.ok === false) {
		return fail(500, saved.error);
	}
	return respond(201, parsed.value);
}