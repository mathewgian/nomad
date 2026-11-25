import { Route } from "./framework/router";
import { 
	listBudgets,
	getBudget,
	getTransactions,
	postTransaction,
 } from "./handlers";
 import { BudgetService } from "./service";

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