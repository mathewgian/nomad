import { Result } from "@ubccpsc/210-toolkit/core";

export type Date = {
    day: number;
    month: number;
    year: number;
}

export type Category = "Income" | "Restaurants" | "Groceries" | "Transportation" | "Healthcare" | "Education" | "Household Expenses" | "Personal Expenses" | "Retail" | "Entertainment & Recreation" | "Travel" | "Foreign Currency Transactions" | "Savings" | "TFSA" | "FHSA" | "RRSP";

export type Bucket = "income" | "expenses" | "savings";

const categoryBucket = new Map<Category, Bucket>([
    ["Income", "income"],
    ["Restaurants", "expenses"],
    ["Groceries", "expenses"],
    ["Transportation", "expenses"],
    ["Healthcare", "expenses"],
    ["Education", "expenses"],
    ["Household Expenses", "expenses"],
    ["Personal Expenses", "expenses"],
    ["Retail", "expenses"],
    ["Entertainment & Recreation", "expenses"],
    ["Travel", "expenses"],
    ["Foreign Currency Transactions", "expenses"],
    ["Savings", "savings"],
    ["TFSA", "savings"],
    ["FHSA", "savings"],
    ["RRSP", "savings"],
]);

/**
 * A valid transaction that can be added to the budget
 * 
 * Class invariants:
 * - 0 < amount
 * - 0 < date.day <= 31
 * - 0 < day.month <= 12
 * - 0 < day.year
 * 
 */
export class Transaction {
    private name: string;
    private date: Date;
    private category: Category;
    private amount: number;

    public constructor(name: string, date: Date, category: Category, amount: number) {
        if (0 > amount || 0 >= date.day || date.day > 31 || 0 >= date.month || date.month > 12 || 0 > date.year) {
            throw new Error("invalid transaction");
        }
        this.name = name;
        this.date = date;
        this.category = category;
        this.amount = amount;
    }

    public getName(): string {
        return this.name;
    }

    public getDate(): Date {
        return this.date;
    }

    public getCategory(): Category {
        return this.category;
    }

    public getAmount(): number {
        return this.amount;
    }
}

/**
 * Explainer_1. A valid budget containing three fields that stores three Transaction arrays: income, expenses, and savings
 *
 */
export class Budget {
    private income: Transaction[] = [];
    private expenses: Transaction[] = [];
    private savings: Transaction[] = [];

    public addTransaction(transaction: Transaction): void {
        const bucket = categoryBucket.get(transaction.getCategory());
        // transaction category is the key, get returns the value of the key
        if (bucket === undefined) {
            throw new Error("invalid transaction category");
        }
        if (bucket === "income") {
            this.income.push(transaction);
        } else if (bucket === "expenses") {
            this.expenses.push(transaction);
        } else {
            this.savings.push(transaction);
        }
    }

    public sumTransactions(transactions: Transaction[]): number { // sumIncome, sumExpenses, sumSavings can call this, and amend sumTransactions to use Category as a parameter
        return transactions.reduce((sum: number, transaction: Transaction) => sum + transaction.getAmount(), 0);
    }

    public sumIncome(): number {
        return this.sumTransactions(this.income);
    }

    public sumExpenses(): number {
        return this.sumTransactions(this.expenses);
    }

    public sumSavings(): number {
        return this.sumTransactions(this.savings);
    }

    public cashBalance(): number {
        return this.sumIncome()
            - this.sumExpenses()
            - this.sumSavings();
    }

    public filterYear(transactions: Transaction[], fromYear: Date, toYear: Date): Transaction[] {
        if (fromYear.year > toYear.year) {
            throw new Error("fromYear needs to be before toYear");
        } else {
            return transactions
                .filter((transaction: Transaction) => transaction.getDate().year >= fromYear.year && transaction.getDate().year <= toYear.year)

        }
    }

    public filterCategory(transactions: Transaction[], category: Category): Transaction[] {
        if (transactions.filter((transaction: Transaction) => transaction.getCategory() === category).length === 0) {
            throw new Error("no items");
        } else {
            return transactions
                .filter((transaction: Transaction) => transaction.getCategory() === category)
        }
    }

    public get incomeList(): Transaction[] {
        return this.income;
    }

    public get expensesList(): Transaction[] {
        return this.expenses;
    }

    public get savingsList(): Transaction[] {
        return this.savings;
    }
}

/**
 * Comparator for toSorted: earlier readings first, by year then month then day.
 *
 * @param {Transaction} a a reading
 * @param {Transaction} b another reading
 * @returns {number} negative if a is earlier, positive if later, 0 for the same day and hour
 */
function compareChronologically(a: Transaction, b: Transaction): number {
	if (a.getDate() !== b.getDate()) {
		return (
            a.getDate().year - b.getDate().year || 
            a.getDate().month - b.getDate().month);
	}
	return a.getDate().day - b.getDate().day;
}

/**
 * The transactions in chronological order (by day, then hour), as a new array.
 *
 * @param {Transaction[]} readings the readings to sort; not modified
 * @returns {Transaction[]} the sorted copy; readings with the same day and hour keep their order
 */
export function chronological(transactions: Transaction[]): Transaction[] {
	return transactions.toSorted(compareChronologically);
}

// Phase 3:

export type DaySummary = {
    day: number
};