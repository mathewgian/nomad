import type { ChartConfiguration } from "chart.js";
import type { BudgetSummary } from "../client/api";
import type { Transaction } from "../server/model/nomad";
import { splineCurveMonotone } from "chart.js/helpers";
import { empty } from "@ubccpsc/210-toolkit";

// TASK T1: the view functions. Each turns data from the service into what the
// page shows, as a plain value: no DOM, no fetch. That makes them easy to
// test. See README.md T1.

/** One entry for the budget picker. */
export type BudgetOption = {
	/** The budget id, the value the page sends back to the service. */
	value: string;
	/** What the user reads. */
	label: string;
};

/**
 * TODO (TASK T1): Write this function's contract.
 *
 * @param {BudgetSummary[]} budgets
 * @returns {BudgetOption[]}
 */
export function budgetOptions(budgets: BudgetSummary[]): BudgetOption[] {
	// TODO (TASK T1): one option per budget, labelled "<title> (<region>)",
	// sorted alphabetically by title
	// return []; // stub
	const makeBudgetOption: BudgetOption[] = budgets
		.toSorted((a: BudgetSummary, b: BudgetSummary) => a.title.localeCompare(b.title))
		.map((s: BudgetSummary) => ({
			value: s.id,
			label: s.title
		}));
	return makeBudgetOption;
}

/**
 * TODO (TASK T1): Write this function's contract.
 *
 * @param {Transaction[]} transactions
 * @param {number} meanLevel
 * @param {number} maxHeight
 * @param {string} title
 * @returns {ChartConfiguration<"pie", number[], string>}
 */
export function displayChart(
	transactions: Transaction[],
	title: string,
): ChartConfiguration<"pie", number[], string> {
	const income = transactions
    .filter((t: Transaction) => t.getCategory() === "Income")
    .reduce((sum: number, t: Transaction) => sum + t.getAmount(), 0);

    const amountsByCategory = new Map<string, number>();
    for (const transaction of transactions) {
        if (transaction.getCategory() === "Income")
            continue;
        const category = transaction.getCategory();
        amountsByCategory.set(
            category, (amountsByCategory.get(category) ?? 0) + transaction.getAmount()
        );
    }

    const labels = [...amountsByCategory.keys()];
    const amounts = [...amountsByCategory.values()];
    const deductions = amounts.reduce((sum: number, amount: number) => sum + amount, 0);

    if (income > deductions) {
        labels.push("Remaining income");
        amounts.push(income - deductions);
    }

	return {
		type: "pie",
		data: {
			labels,
			datasets: [
				{
					label: "Amount",
					data: amounts
				}
			],
		},
		options: {
			plugins: 
			{ 
				legend: { display: false },
				title: { text: title, display: true } 
			},
		},
	};
}

/**
 * TODO (TASK T1): Write this function's contract.
 *
 * @param {string} budgetTitle
 * @param {number} day
 * @param {Transaction[]} transactions
 * @returns {string}
 */
export function chartTitle(budgetTitle: string): string {
	return budgetTitle;
}

/** The number of days in the month the budgets have transactions for. Provided. */
export const LAST_DAY = 30;

// /** One high or low tide: the hour it turns, and the height of the water then. Provided. */
// export type TideTurn = {
// 	kind: "high" | "low";
// 	hour: number;
// 	height: number;
// };

// /**
//  * TODO (TASK T1): Write this function's contract.
//  *
//  * @param {Transaction[]} transactions
//  * @returns {TideTurn[]}
//  */
// export function highsAndLows(transactions: Transaction[]): TideTurn[] {
// 	// TODO (TASK T1): the day's highs and lows, in time order. README.md T1
// 	// says what counts as one.
// 	void transactions;
// 	// return []; // stub
// 	const TideTurnArray = [];

// 	for (let i = 1; i < transactions.length - 1; i++) {
// 		if (transactions[i].height > transactions[i - 1].height && transactions[i].height > transactions[i + 1].height) {
// 			TideTurnArray.push({
// 				kind: "high" as const,
// 				hour: transactions[i].hour,
// 				height: transactions[i].height,
// 			});
// 		} else if (transactions[i].height < transactions[i - 1].height && transactions[i].height < transactions[i + 1].height) {
// 			TideTurnArray.push({
// 				kind: "low" as const,
// 				hour: transactions[i].hour,
// 				height: transactions[i].height,
// 			});
// 		} else if (transactions[i].height === transactions[i - 1].height) {
// 			if (transactions[i].height > transactions[i + 1].height) {
// 				TideTurnArray.push({
// 					kind: "high" as const,
// 					hour: transactions[i - 1].hour,
// 					height: transactions[i - 1].height,
// 				});
// 			} else {
// 				TideTurnArray.push({
// 					kind: "low" as const,
// 					hour: transactions[i - 1].hour,
// 					height: transactions[i - 1].height,
// 				});
// 			}
// 		}
// 	}
// 	return TideTurnArray;
// }

// /**
//  * TODO (TASK T1): Write this function's contract.
//  *
//  * @param {TideTurn} turn
//  * @returns {string}
//  */
// export function turnLabel(turn: TideTurn): string {
// 	// TODO (TASK T1): "High tide at HH:00, H.HH m" or "Low tide at HH:00, H.HH m"
// 	void turn;
// 	// return ""; // stub
// 	function countDecimals(num: number): number {
// 		if (Number.isInteger(num)) {
// 			return 0;
// 		}
// 		const DecimalPlaces = num.toString().split(".");
// 		return DecimalPlaces[1] ? DecimalPlaces[1].length : 0;
// 	}

// 	if (turn.kind === "high") {
// 		if (turn.hour < 10) {
// 			if (countDecimals(turn.height) === 1) {
// 				return "High tide at " + "0" + turn.hour + ":00, " + turn.height + "0 m";
// 			}
// 			return "High tide at " + "0" + turn.hour + ":00, " + turn.height + " m";
// 		}
// 		if (countDecimals(turn.height) === 1) {
// 			return "High tide at " + turn.hour + ":00, " + turn.height + "0 m";
// 		}
// 		return "High tide at " + turn.hour + ":00, " + turn.height + " m";
// 	}
// 	if (turn.kind === "low") {
// 		if (turn.hour < 10) {
// 			if (countDecimals(turn.height) === 1) {
// 				return "Low tide at " + "0" + turn.hour + ":00, " + turn.height + "0 m";
// 			}
// 			return "Low tide at " + "0" + turn.hour + ":00, " + turn.height + " m";
// 		}
// 		if (countDecimals(turn.height) === 1) {
// 			return "Low tide at " + turn.hour + ":00, " + turn.height + "0 m";
// 		}
// 	}
// 	return "Low tide at " + turn.hour + ":00, " + turn.height + " m";
// }

/**
 * TODO (TASK T3): Write this function's contract.
 *
 * @param {number} range
 * @param {number} smallest
 * @param {number} largest
 * @returns {number}
 */
export function shadeFor(range: number, smallest: number, largest: number): number {
	if (largest === smallest) {
		return 0.5;
	}

	const minShade = 0.1;
	const maxShade = 1.0;

	return minShade + ((range - smallest) / (largest - smallest)) * (maxShade - minShade);
}