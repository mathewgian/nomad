import Chart from "chart.js/auto";
import { type FetchLike, type BudgetSummary } from "./client/api";
import { getBudget, getTransactions, getBudgets } from "./client/api";
import { requireElement } from "./dom";
import { budgetOptions, chartTitle, stepDay, displayChart } from "./view/nomad";
import { empty } from "@ubccpsc/210-toolkit";
import { callback } from "chart.js/helpers";
import { NomadApi } from "./client/nomadApi";
import { BudgetChart } from "./ui/budgetChart";
import { MonthStrip } from "./ui/monthStrip";
import { BudgetMonth } from "./month/budgetMonth";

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

/** The top of the height axis before any budget is loaded: no transaction exceeds 6 m. */
const EMPTY_CHART_MAX = 6;

/** How long each day stays on screen while the month plays, in milliseconds. */
export const PLAY_INTERVAL_MS = 500;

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
    private readonly previousButton: HTMLButtonElement;
    private readonly nextButton: HTMLButtonElement;
    private readonly playButton: HTMLButtonElement;
    private readonly turnList: HTMLElement;
    private readonly message: HTMLElement;
    private readonly chart: BudgetChart;
    // fetchLike: FetchLike;
    /** The day shown, from 1 to LAST_DAY. Only the day buttons and playing change it. */
    private day: number = 1;
    /** Stops the month playing; undefined while paused. See T3. */
    private stopPlaying: (() => void) | undefined = undefined;
    private readonly api: NomadApi
    private readonly monthStrip: MonthStrip;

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
    constructor(document: Document, api: NomadApi) {
        this.budget = requireElement<HTMLSelectElement>(document, "#budget");
        this.previousButton = requireElement<HTMLButtonElement>(document, "#previous-day");
        this.nextButton = requireElement<HTMLButtonElement>(document, "#next-day");
        this.playButton = requireElement<HTMLButtonElement>(document, "#play");
        this.turnList = requireElement<HTMLElement>(document, "#turns");
        this.message = requireElement<HTMLElement>(document, "#message");
        this.chart = new BudgetChart(
            requireElement<HTMLCanvasElement>(document, "#tides")
        );
        // this.fetchLike = fetchLike;
        this.api = api;

        this.monthStrip = new MonthStrip(
            requireElement<HTMLElement>(document, "#month"),
            async (day: number): Promise<void> => {
                this.day = day;
                await this.showDay();
            },
        );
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
            await this.showDay();
        });
        this.previousButton.addEventListener("click", async (): Promise<void> => {
            await this.moveDay(-1);
        });
        this.nextButton.addEventListener("click", async (): Promise<void> => {
            await this.moveDay(1);
        });
        this.playButton.addEventListener("click", (): void => {
            this.togglePlay();
        });
        // if (budgets.value.length > 0) {
        // 	await this.showDay();
        // }
        if (budgets.value.length > 0) {
            await this.showBudget();
        }
    }

    /**
     * Shows the chosen station's current day: redraws the chart, titled with the station, day,
     * and moon phase and with the height axis fixed at the station's maximum height, and lists the
     * day's highs and lows. A service error goes in the message and leaves the chart and the list
     * as they were.
     *
     * @returns {Promise<void>} settles once the day is shown or the error reported
     */
    async showDay(): Promise<void> {
        // const budget = await getBudget(this.fetchLike, this.budget.value); // value not id because we are in HTML
        const budget = await this.api.budget(this.budget.value);
        // const transactions = await getTransactions(this.fetchLike, this.budget.value, this.day);
        const transactions = await this.api.transactions(this.budget.value, this.day);
        if (budget.ok === false) {
            // this.message.innerHTML = budget.error;
            this.message.textContent = budget.error;
            return;
        }
        if (transactions.ok === false) {
            // this.message.innerHTML = transactions.error;
            this.message.textContent = transactions.error;
            return;
        }
        this.message.textContent = "";
        const title = chartTitle(budget.value.title, this.day, transactions.value);
        // const curve = displayChart(transactions.value, title);
        // this.chart.data = curve.data;
        // if (curve.options === undefined) {
        // 	this.chart.options = {};
        // } else {
        // 	this.chart.options = curve.options;
        // 	// this.message.textContent = "";
        // 	this.message.innerHTML = "";
        // }
        // this.chart.update();
        this.chart.show(transactions.value, budget.value, title);
        this.monthStrip.select(this.day);
    }

    /**
     * Moves the day `step` days, wrapping around the month, and shows it.
     *
     * @param {number} step 1 for the next day, -1 for the previous
     * @returns {Promise<void>} settles once the new day is shown
     */
    private async moveDay(step: number): Promise<void> {
        // return Promise.resolve(); // stub
        this.day = stepDay(this.day, step);
        await this.showDay();
    }

    /**
     * Starts the month playing, the next day every PLAY_INTERVAL_MS, or pauses it. While it plays,
     * Previous day and Next day are disabled and the button reads Pause; once paused, they are
     * enabled and it reads Play.
     *
     * @returns {void}
     */
    togglePlay(): void {
        // TODO (TASK T3): start the month playing, or pause it. See the hint above.
        if (this.stopPlaying === undefined) {
            const handle = setInterval(async (): Promise<void> => {
                await this.moveDay(1);
            }, PLAY_INTERVAL_MS);
            this.stopPlaying = (): void => {
                clearInterval(handle);
            };
        } else {
            this.stopPlaying();
            this.stopPlaying = undefined;
        }
        const playing = this.stopPlaying! == undefined;
        this.previousButton.disabled = playing;
        this.nextButton.disabled = playing;
        this.playButton.textContent = playing ? "Pause" : "Play";
    }

    private async showBudget(): Promise<void> {
        const result = await this.api.transactions(this.budget.value);
        if (result.ok === false) {
            this.message.textContent = result.error;
            return;
        }

        this.monthStrip.show(new BudgetMonth(result.value));
        await this.showDay();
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