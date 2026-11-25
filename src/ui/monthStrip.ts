import type { BudgetMonth } from "../month/budgetMonth";
import type { Budget, Category } from "../server/model/nomad";
import { shadeFor } from "../view/nomad";
import { attachTooltip, dayLabel, EXTREME_TOLERANCE, categoryMark } from "./stripSupport";

// TASK T3: MonthStrip, the month at a glance. See README.md T3.
//
// The constructor and most of show() are provided: the buttons are built, labelled,
// shaded, given their moon marks and tooltips, and connected to onPick. Yours
// are the class's doc comments, the `extreme` mark in show(), and select().
// The shading calls shadeFor in ../view/tides, which is also yours in T3, so
// the strip stays pale until that is written.
//
// HINTS:
// - select(day) gives the day's button the class "chosen" and
//   aria-current="date", and takes both away from every other button. The
//   buttons are this.container's children; `button.dataset.day` says which day
//   each one is.
// - A test finds a button by its aria-label, from dayLabel(summary), and reads
//   its classes, so the class names matter: "dark", "extreme", "chosen".

/**
 * TODO (TASK T3): Describe what a MonthStrip is.
 */
export class MonthStrip {
	private readonly container: HTMLElement;
	private readonly onPick: (day: number) => Promise<void>;

	/**
	 * Keeps the strip's element and what to do when a day is clicked. Draws nothing yet.
	 *
	 * @param {HTMLElement} container the page's #month element
	 * @param {(day: number) => Promise<void>} onPick called with a day when its button is clicked
	 */
	public constructor(container: HTMLElement, onPick: (day: number) => Promise<void>) {
		this.container = container;
		this.onPick = onPick;
	}

	/**
	 * Redraws the strip for a month, replacing any days already shown: one button per day,
	 * shaded by its range, with a moon mark on the first day of each phase, and the days within
	 * EXTREME_TOLERANCE of the month's largest and smallest ranges marked.
	 *
	 * @param {TideMonth} month the budget's month
	 * @returns {void}
	 */
	public show(month: BudgetMonth): void {
		const document = this.container.ownerDocument;
		const summaries = [];
		for (const day of month.days()) {
			const summary = month.summaryOn(day);
			if (summary !== undefined) {
				summaries.push(summary);
			}
		}
		const cells: HTMLElement[] = [];
		let previousPhase: Category | undefined;
		for (const summary of summaries) {
			const cell = document.createElement("button");
			cell.type = "button";
			cell.dataset.day = String(summary.day);
			cell.textContent = String(summary.day);
			cell.setAttribute("aria-label", dayLabel(summary));
			// TODO (TASK T3): give the cell the class "extreme" when the day is one of
			// the month's largest or smallest, so the stylesheet draws its border.
			cell.addEventListener("click", async (): Promise<void> => {
				await this.onPick(summary.day);
			});
		}
		this.container.replaceChildren(...cells);
	}

	/**
	 * @param {number} day
	 * @returns {void}
	 */
	public select(day: number): void {
		// void day; // stub

		for (const button of this.container.querySelectorAll<HTMLButtonElement>("button")) {
			const isSelected = button.dataset.day === String(day);
			button.classList.toggle("chosen", isSelected);

			if (isSelected) {
				button.setAttribute("aria-current", "date");
			} else {
				button.removeAttribute("aria-current");
			}
		}
	}
}