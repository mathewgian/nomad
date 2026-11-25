import { minLength } from "zod";
import { Transaction, DaySummary, Date } from "../server/model/nomad";

// TASK T2: TideMonth, one budget's month of tides as an immutable value. The
// representation is yours to choose: an array of transactions, a Map from day to
// transactions, or something else. The tests use only the public methods below, so
// they cannot tell which you chose. See README.md T2.

/**
 * TODO (TASK T2): Describe what a TideMonth is: its abstract value, and why
 * nothing a caller does can change it.
 */
export class BudgetMonth {
	// TODO (TASK T2): your representation, as private fields
	private readonly transactions: Transaction[];

	/**
	 * TODO (TASK T2): Write the constructor's contract.
	 *
	 * @param {Transaction[]} transactions
	 */
	public constructor(transactions: Transaction[]) {
		// void transactions; // stub
		this.transactions = transactions.map((t: Transaction) => new Transaction(
			t.transactionName,
			{ ...t.transactionDate },
			t.transactionCategory,
			t.transactionAmount,));
	}

	/**
	 * TODO (TASK T2): Write this method's contract.
	 *
	 * @returns {number[]}
	 */
	public days(): number[] {
		// return [];
		const extractDays = this.transactions
			.map((t: Transaction) => t.transactionDate.day);
		const sortedExtractDays = extractDays.toSorted((a: number, b: number) => a - b);

		const uniqueDays: number[] = [];

		for (const first of sortedExtractDays) {
			if (uniqueDays.includes(first) === false) {
				uniqueDays.push(first);
			}
		}
		return uniqueDays;
	}

	/**
	 * TODO (TASK T2): Write this method's contract.
	 *
	 * @param {number} day
	 * @returns {DaySummary | undefined}
	 */
	public summaryOn(day: number): DaySummary | undefined {
		// void day;
		// return undefined;
		const extractDayReadings = this.transactions.filter((t: Transaction) => t.transactionDate.day === day);
		if (extractDayReadings.length === 0) {
			return undefined;
		}
		return {
			day: day,
		};
	}

	/**
	 * TODO (TASK T2): Write this method's contract.
	 *
	 * @param {TideMonth} other
	 * @returns {boolean}
	 */
	public equals(other: BudgetMonth): boolean {
		const compare = (a: Transaction, b: Transaction): number =>
			a.transactionDate.day - b.transactionDate.day || a.transactionDate.month - b.transactionDate.month || a.transactionDate.year - b.transactionDate.year || a.transactionAmount - b.transactionAmount || a.transactionCategory.localeCompare(b.transactionCategory);

		const left = this.transactions.toSorted(compare);
		const right = other.transactions.toSorted(compare);

		return (
			left.length === right.length &&
			left.every(
				(transaction, i) =>
					transaction.transactionDate.day === right[i].transactionDate.day &&
					transaction.transactionDate.month === right[i].transactionDate.month &&
					transaction.transactionDate.day === right[i].transactionDate.day &&
					transaction.transactionAmount === right[i].transactionAmount &&
					transaction.transactionCategory === right[i].transactionCategory,
			)
		);
	}
}