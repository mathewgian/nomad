import Chart from "chart.js/auto";
import { type FetchLike, type BudgetSummary, getBudget, getTransactions, getBudgets } from "./client/api";
import { requireElement } from "./dom";
import { budgetOptions, chartTitle, displayChart } from "./view/nomad";
import { empty } from "@ubccpsc/210-toolkit";
import { callback } from "chart.js/helpers";
import { NomadApi } from "./client/nomadApi";
import { BudgetChart } from "./ui/budgetChart";
import { Transaction, Category } from "./server/model/nomad";

// TASK T2: the Dashboard class. Everything the page does lives here: the
// elements of the page contract, the chart, the fetch function, and the day
// being shown are its fields, and starting up, showing a day, moving through
// the month, and playing it are its methods. src/app.ts creates one and calls
// start(). See README.md T2 and T3.
//
// The fields, the constructor, and the wiring in start() are provided: the
// page's elements are found and the controls connected. Yours are showDay
// (T2), moveDay (T2), togglePlay (T3), and the error path in start().
//
// src/app.ts and the tests call only the constructor, start, and showDay.
// Everything else, fields and methods alike, is for the dashboard's own use,
// so do not reach into it from your tests.
//

/**
 * The tide dashboard: the page's controls, its chart, and the service it
 * talks to, bundled with the operations that keep the page up to date.
 *
 * INVARIANT: every element the page contract in README.md names exists, and
 * the chart draws on the page's canvas. The constructor establishes this, and
 * those fields are private and readonly, so nothing outside can undo it. Two
 * fields do change: the day shown, always from 1 to LAST_DAY, and
 * stopPlaying, which is set only while the month is playing.
 */
export class Dashboard {
	private readonly budget: HTMLSelectElement;
	private readonly addTransactionButton: HTMLButtonElement;
	// Button_1. addTransactionButton defined as field in Dashboard
	private readonly addTransactionDialog: HTMLDialogElement;
	private readonly transactionForm: HTMLFormElement;
	private readonly turnList: HTMLElement;
	private readonly message: HTMLElement;
	private readonly chart: BudgetChart;
	private readonly api: NomadApi;
	private budgetTransactions: Transaction[] = [];
	private readonly totalIncome: HTMLElement;
	private readonly totalExpenses: HTMLElement;
	private readonly totalSavings: HTMLElement;
	private readonly cashBalance: HTMLElement;

	/**
	 * Finds every element of the page contract and creates an empty chart.
	 * Nothing is requested until start is called.
	 *
	 * @param {Document} document the page, which must contain the elements README.md names
	 * @param {FetchLike} fetchLike the function to send requests with: the browser's fetch,
	 *   or a fake in tests
	 * @throws {Error} "the page has no element matching <selector>" when the
	 *   page is missing one of them
	 */
	public constructor(document: Document, api: NomadApi) {
		this.budget = requireElement<HTMLSelectElement>(document, "#budget");
		this.addTransactionButton = requireElement<HTMLButtonElement>(document, "#add-transaction-button");
		// Button_2. addTransactionButton connected to #previous-day so that it connects to id="add-transaction-button" in index.html
		this.addTransactionDialog = requireElement<HTMLDialogElement>(document, "#add-transaction-dialog");
		this.transactionForm = requireElement<HTMLFormElement>(document, "#transaction-form");
		this.turnList = requireElement<HTMLElement>(document, "#turns");
		this.message = requireElement<HTMLElement>(document, "#message");
		this.chart = new BudgetChart(requireElement<HTMLCanvasElement>(document, "#tides"));
		this.api = api;
		this.totalIncome = requireElement<HTMLElement>(document, "#total-income");
		this.totalExpenses = requireElement<HTMLElement>(document, "#total-expenses");
		this.totalSavings = requireElement<HTMLElement>(document, "#total-savings");
		this.cashBalance = requireElement<HTMLElement>(document, "#cash-balance");
	}

	/**
	 * Fills the budget picker from the service, connects the controls, and
	 * shows the first budget's day. A service error goes in the message.
	 *
	 * @returns {Promise<void>} settles once the picker is filled and the first day is shown
	 */
	public async start(): Promise<void> {
		// const budgets = await getBudgets(this.fetchLike);
		const budgets = await this.api.budgets();
		// TODO (TASK T2): when the budget list can't be loaded, put its error in
		// the message and stop here, so the user sees why the page is empty.
		if (budgets.ok === false) {
			this.message.textContent = budgets.error;
			return;
		}
		fillPicker(this.budget, budgets.value);
		this.budget.addEventListener("change", async (): Promise<void> => {
			await this.showBudget();
		});

		this.addTransactionButton.addEventListener("click", () => {
			this.addTransactionDialog.showModal();
		});
		// Button_3. addTransactionButton uses addEventListener to register "click" of the button to open addTransactionDialog

		this.transactionForm.querySelector<HTMLButtonElement>("#cancel-transaction")?.addEventListener("click", () => {
			this.addTransactionDialog.close();
		});

		this.transactionForm.addEventListener("submit", async (event: SubmitEvent) => {
			event.preventDefault();

			const fields = new FormData(this.transactionForm);
			const [year, month, day] = String(fields.get("date")).split("-").map(Number);

			let transaction: Transaction;
			try {
				transaction = new Transaction(
					String(fields.get("name")).trim(),
					{ day, month, year },
					String(fields.get("category")) as Category,
					Number(fields.get("amount")),
				);
			} catch (error) {
				this.message.textContent = error instanceof Error ? error.message : String(error);
				return;
			}

			const result = await this.api.addTransaction(this.budget.value, transaction);
			if (!result.ok) {
				this.message.textContent = result.error;
				return;
			}

			this.transactionForm.reset();
			this.addTransactionDialog.close();
			await this.showBudget();
		});

		if (budgets.value.length > 0) {
			await this.showBudget();
		}
	}

	private async showBudget(): Promise<void> {
		const budget = await this.api.budget(this.budget.value);
		const transactions = await this.api.transactions(this.budget.value);

		if (budget.ok === false) {
			this.message.textContent = budget.error;
			return;
		}
		if (transactions.ok === false) {
			this.message.textContent = transactions.error;
			return;
		}

		// update budget contents
		this.message.textContent = "";
		this.budgetTransactions = transactions.value;
		this.totalIncome.textContent = String(budget.value.income);
		this.totalExpenses.textContent = String(budget.value.expenses);
		this.totalSavings.textContent = String(budget.value.savings);
		this.cashBalance.textContent = String(budget.value.cashBalance);

		// defining constants for ease of use in this.chart.show() to show values needed to be displayed in pie chart
		const title = chartTitle(budget.value.title);
		
		this.chart.show(this.budgetTransactions, budget.value, title); // Explainer_6. shows an updated list of Budget Transactions received from api.ts if result.ok is not false
	}
}

/**
 * Replaces the picker's options with one per budget, in budgetOptions' order. Provided, as
 * the worked example of building elements in README.md T2.
 *
 * @param {HTMLSelectElement} picker the budget picker
 * @param {BudgetSummary[]} budgets the budgets
 * @returns {void}
 */
export function fillPicker(picker: HTMLSelectElement, budgets: BudgetSummary[]): void {
	picker.replaceChildren();
	for (const option of budgetOptions(budgets)) {
		const element = picker.ownerDocument.createElement("option");
		element.value = option.value;
		element.textContent = option.label;
		picker.appendChild(element);
	}
}
