import type { DaySummary, Category } from "../server/model/nomad";

/**
 * NOTE: You will not need to modify this file.
 *
 * Helpers for MonthStrip that are about how the strip looks, not what it shows: the moon
 * symbols, the labels, and the tooltip.
 */

/** How close, in metres, a day's range must be to the month's largest or smallest to be marked. */
export const EXTREME_TOLERANCE = 0.05;

const CATEGORIES: Record<Category, string> = {
    "Income": "Income", 
    "Restaurants": "Restaurants", 
    "Groceries": "Groceries", 
    "Transportation": "Transportation", 
    "Healthcare": "Healthcare", 
    "Education": "Education", 
    "Household Expenses": "Household Expenses", 
    "Personal Expenses": "Personal Expenses", 
    "Retail": "Retail", 
    "Entertainment & Recreation": "Entertainment & Recreation", 
    "Travel": "Travel", 
    "Foreign Currency Transactions": "Foreign Currency Transactions", 
    "Savings": "Savings", 
    "TFSA": "TFSA", 
    "FHSA": "FHSA", 
    "RRSP": "RRSP"
};

/**
 * A day's accessible name, which tests find its button by.
 *
 * @param {DaySummary} summary the day's summary
 * @returns {string} "Day <day>, <phase> moon, range <range> m", such as
 *   "Day 17, full moon, range 4.05 m"
 */
export function dayLabel(summary: DaySummary): string {
	return "Day " + summary.day;
}

/**
 * The moon symbol shown above the first day of each phase.
 *
 * @param {Document} document the page
 * @param {Category} phase the phase
 * @returns {HTMLElement} a span holding the phase's symbol
 */
export function categoryMark(document: Document, category: Category): HTMLElement {
	const mark = document.createElement("span");
	mark.className = "category";
	mark.textContent = CATEGORIES[category];
	return mark;
}

// /**
//  * The tooltip's lines for one day.
//  *
//  * @param {DaySummary} summary the day's summary
//  * @param {boolean} nearLargest whether the day's range is within EXTREME_TOLERANCE of the month's largest
//  * @param {boolean} nearSmallest whether it is within EXTREME_TOLERANCE of the month's smallest
//  * @returns {string[]} the day, its phase, its range, its high and low, and a note for a marked day
//  */
// export function tooltipLines(summary: DaySummary, nearLargest: boolean, nearSmallest: boolean): string[] {
// 	const phase = summary.phase.replace("-", " ");
// 	const cm = Math.round(EXTREME_TOLERANCE * 100);
// 	const lines = [
// 		"Day " + summary.day,
// 		phase.charAt(0).toUpperCase() + phase.slice(1) + " moon",
// 		"Range " + summary.range.toFixed(2) + " m",
// 		"High " + summary.max.toFixed(2) + " m, low " + summary.min.toFixed(2) + " m",
// 	];
// 	if (nearLargest) {
// 		lines.push("Within " + cm + " cm of the month's largest range");
// 	}
// 	if (nearSmallest) {
// 		lines.push("Within " + cm + " cm of the month's smallest range");
// 	}
// 	return lines;
// }

/**
 * Shows a tooltip with these lines while the cell is hovered or focused. The tooltip sits in the
 * strip's parent element, above the cell, or below it if the window has no room above.
 *
 * @param {HTMLElement} cell a day's button, which will be placed in the strip
 * @param {string[]} lines the tooltip's lines; the first is bold
 * @returns {void}
 */
export function attachTooltip(cell: HTMLElement, lines: string[]): void {
	/**
	 * Fills the tooltip with the lines and places it by the cell.
	 *
	 * @returns {void}
	 */
	const show = (): void => {
		const card = cell.parentElement?.parentElement;
		if (card === null || card === undefined) {
			return;
		}
		const tip = tooltipIn(card);
		tip.replaceChildren();
		lines.forEach((line: string, i: number): void => {
			const row = cell.ownerDocument.createElement(i === 0 ? "strong" : "div");
			row.textContent = line;
			tip.appendChild(row);
		});
		tip.hidden = false;
		const box = card.getBoundingClientRect();
		const target = cell.getBoundingClientRect();
		const left = target.left - box.left + target.width / 2 - tip.offsetWidth / 2;
		tip.style.left = Math.max(8, Math.min(left, box.width - tip.offsetWidth - 8)) + "px";
		const roomAbove = target.top - tip.offsetHeight - 8 >= 0;
		tip.style.top = (roomAbove ? target.top - box.top - tip.offsetHeight - 8 : target.bottom - box.top + 8) + "px";
	};
	/**
	 * Hides the tooltip.
	 *
	 * @returns {void}
	 */
	const hide = (): void => {
		const card = cell.parentElement?.parentElement;
		if (card !== null && card !== undefined) {
			tooltipIn(card).hidden = true;
		}
	};
	cell.addEventListener("mouseenter", show);
	cell.addEventListener("focus", show);
	cell.addEventListener("mouseleave", hide);
	cell.addEventListener("blur", hide);
}

/**
 * The tooltip element in `card`, created the first time it is needed.
 *
 * @param {HTMLElement} card the strip's parent element
 * @returns {HTMLElement} the tooltip
 */
function tooltipIn(card: HTMLElement): HTMLElement {
	let tip = card.querySelector<HTMLElement>(".month-tip");
	if (tip === null) {
		tip = card.ownerDocument.createElement("div");
		tip.className = "month-tip";
		tip.setAttribute("role", "tooltip");
		tip.hidden = true;
		card.appendChild(tip);
	}
	return tip;
}