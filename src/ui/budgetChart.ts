import type { BudgetDetails } from "../client/api";
import type { Transaction } from "../server/model/nomad";
import { displayChart } from "../view/nomad";
import { requireElement } from "../dom";
import Chart from "chart.js/auto";

// TASK T3: TideChart. Move the chart out of Dashboard and into this class, so
// this becomes the only file that imports chart.js. The dashboard hands it a
// day's transactions; how they are drawn is TideChart's business. See README.md T3.
//
// The constructor creates the chart, once. show() redraws that same chart the
// way Dashboard.showDay does today: assign its data and options from tideCurve,
// then call update(). Do not create a second Chart on the canvas: Chart.js
// refuses to reuse a canvas that already has one, and the tests look at the
// chart the constructor made.

/**
 * TODO (TASK T3): Describe what a TideChart is.
 */
export class BudgetChart {
	// TODO (TASK T3): the Chart.js chart, as a private field
	private chart: Chart<"pie", number[], string>;

	/**
	 * TODO (TASK T3): Write the constructor's contract.
	 *
	 * @param {HTMLCanvasElement} canvas
	 */
	public constructor(canvas: HTMLCanvasElement) {
		// void canvas;
		this.chart = new Chart(canvas, displayChart([], ""));
	}

	/**
	 * TODO (TASK T3): Write this method's contract.
	 *
	 * @param {Transaction[]} transactions
	 * @param {BudgetDetails} budget
	 * @param {string} title
	 * @returns {void}
	 */
	public show(transactions: Transaction[], budget: BudgetDetails, title: string): void {
		// void transactions;
		// void budget;
		// void title;
		// new Chart(
		// 	requireElement<HTMLCanvasElement>(document, "#tides"),
		const curve = displayChart(transactions, title);
		// );
		this.chart.data = curve.data;
		this.chart.options = curve.options ?? {};
		this.chart.update();
	}
}