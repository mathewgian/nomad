import { Result } from "@ubccpsc/210-toolkit/core";

// Phase 1:

// export type Transaction = {
//     name: string;
//     date: Date;
//     category: Category;
//     amount: number;
// }

export type Date = {
    day: number;
    month: number;
    year: number;
}

export type Category = "Income" | "Restaurants" | "Groceries" | "Transportation" | "Healthcare" | "Education" | "Household Expenses" | "Personal Expenses" | "Retail" | "Entertainment & Recreation" | "Travel" | "Foreign Currency Transactions" | "Savings" | "TFSA" | "FHSA" | "RRSP";

// export type Budget = {
//     income: Transaction[];
//     expenses: Transaction[];
//     savings: Transaction[];
// }

// /**
//  * Creates an empty budget
//  * 
//  * @returns a new budget starting from 0 income, no expenses, and no savings
//  */
// export function makeBudget(): Budget {
//     return {
//         income: [],
//         expenses: [],
//         savings: [],
//     }
// }

// /**
//  * Makes a valid transaction that can be added to the budget
//  * 
//  * Precondition:
//  * - 0 < amount
//  * - 0 < date.day <= 31
//  * - 0 < day.month <= 12
//  * - 0 < day.year
//  * 
//  * @param {string} name name of the transaction
//  * @param {Date} date date of the transaction
//  * @param {Category} category category the transaction belongs under
//  * @param {number} amount transaction amount
//  * 
//  * @return {Result<Transaction, string>} returns a valid transaction or error
//  */
// export function makeTransaction(name: string, date: Date, category: Category, amount: number): Result<Transaction, string> {
//     if (0 < amount && 0 < date.day && date.day <= 31 && 0 < date.month && date.month <= 12 && 0 < date.year) {
//         return {
//             ok: true,
//             value: {
//                 name: name,
//                 date: date,
//                 category: category,
//                 amount: amount,
//             }
//         }
//     } else {
//         return {
//             ok: false,
//             error: "invalid transaction"
//         }
//     }
// }

// /**
//  * Sums the transaction amounts
//  * 
//  * @param {Transaction[]} transactions list of transactions to sum up
//  * 
//  * @returns {number} the total amount of that category
//  */
// export function sumTransactions(transactions: Transaction[]): number {
//     const sumTransactions: number | undefined = transactions
//         .reduce((sum: number, transaction: Transaction) => sum + transaction.amount, 0);

//     if (sumTransactions === undefined) {
//         return 0
//     } else {
//         return sumTransactions;
//     }
// }

// /**
//  * Adds a transaction to the budget
//  * 
//  * @param {Budget} budget 
//  * @param {Transaction} transaction 
//  * 
//  * @returns {void}
//  */
// export function addTransaction(budget: Budget, transaction: Transaction): void {
//     if (transaction.category === "Income") {
//         budget.income.push(transaction);
//     } else if (
//         transaction.category === "Restaurants" || transaction.category === "Groceries" ||
//         transaction.category === "Transportation" ||
//         transaction.category === "Healthcare" ||
//         transaction.category === "Education" ||
//         transaction.category === "Household Expenses" ||
//         transaction.category === "Personal Expenses" ||
//         transaction.category === "Retail" ||
//         transaction.category === "Entertainment & Recreation" ||
//         transaction.category === "Travel" ||
//         transaction.category === "Foreign Currency Transactions") {
//         budget.expenses.push(transaction);
//     } else {
//         budget.savings.push(transaction);
//     }
// }

// /**
//  * Returns cashBalance with income - expenses - savings of a budget
//  * 
//  * @param {Budget} budget budget retrieving cashBalance of
//  * 
//  * @returns {number} cashBalance
//  */
// export function cashBalance(budget: Budget): number {
//     return sumTransactions(budget.income) -
//         sumTransactions(budget.expenses) -
//         // sumTransactions(budget.expenses, "Groceries") -
//         // sumTransactions(budget.expenses, "Transportation") -
//         // sumTransactions(budget.expenses, "Healthcare") -
//         // sumTransactions(budget.expenses, "Education") -
//         // sumTransactions(budget.expenses, "Household Expenses") -
//         // sumTransactions(budget.expenses, "Personal Expenses") -
//         // sumTransactions(budget.expenses, "Retail") -
//         // sumTransactions(budget.expenses, "Entertainment & Recreation") -
//         // sumTransactions(budget.expenses, "Travel") -
//         // sumTransactions(budget.expenses, "Foreign Currency Transactions") -
//         sumTransactions(budget.savings)
//     // sumTransactions(budget.savings, "TFSA") -
//     // sumTransactions(budget.savings, "FHSA") -
//     // sumTransactions(budget.savings, "RRSP");

// }

// /**
//  * Filters transactions between fromYear and toYear
//  * 
//  * @param {Transaction[]} transactions list of transactions to be filtered
//  * @param {Date} fromYear starting year of search
//  * @param {Date} toYear ending year of search
//  * 
//  * @returns {Result<Transaction[], string>} transactions filtered by date
//  */
// export function filterYear(transactions: Transaction[], fromYear: Date, toYear: Date): Result<Transaction[], string> {
//     if (fromYear.year > toYear.year) {
//         return {
//             ok: false,
//             error: "fromYear needs to be before toYear"
//         };
//     } else {
//         return {
//             ok: true,
//             value: transactions
//                 .filter((transaction: Transaction) => transaction.date.year >= fromYear.year && transaction.date.year <= toYear.year)
//         }
//     }
// }

// /**
//  * Filters transactions by category
//  * 
//  * @param {Transaction[]} transactions list of transactions to be filtered
//  * @param {Category} category transaction category to view
//  * 
//  * @returns {Result<Transaction[], string>} transactions filtered by date
//  */
// export function filterCategory(transactions: Transaction[], category: Category): Result<Transaction[], string> {
//     if (transactions.filter((transaction: Transaction) => transaction.category === category).length === 0) {
//         return {
//             ok: false,
//             error: "no items"
//         };
//     } else {
//         return {
//             ok: true,
//             value: transactions
//                 .filter((transaction: Transaction) => transaction.category === category)
//         }
//     }
// }

// Phase 2:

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
    private amount: number = 0;

    public constructor(name: string, date: Date, category: Category, amount: number) {
        if (0 > amount || 0 >= date.day || date.day > 31 || 0 >= date.month || date.month > 12 || 0 > date.year) {
            throw new Error("invalid transaction");
        }
        this.name = name;
        this.date = date;
        this.category = category;
        this.amount = amount;
    }

    public get transactionName(): string {
        return this.name;
    }

    public get transactionDate(): Date {
        return this.date;
    }

    public get transactionCategory(): Category {
        return this.category;
    }

    public get transactionAmount(): number {
        return this.amount;
    }
}

/**
 * 1. A valid budget containing three fields that stores three Transaction arrays: income, expenses, and savings
 *
 */
export class Budget {
    private income: Transaction[] = [];
    private expenses: Transaction[] = [];
    private savings: Transaction[] = [];

    public addTransaction(transaction: Transaction): void {
        if (transaction.transactionCategory === "Income") {
            this.income.push(transaction);
        } else if (
            transaction.transactionCategory === "Restaurants" || transaction.transactionCategory === "Groceries" ||
            transaction.transactionCategory === "Transportation" ||
            transaction.transactionCategory === "Healthcare" ||
            transaction.transactionCategory === "Education" ||
            transaction.transactionCategory === "Household Expenses" ||
            transaction.transactionCategory === "Personal Expenses" ||
            transaction.transactionCategory === "Retail" ||
            transaction.transactionCategory === "Entertainment & Recreation" ||
            transaction.transactionCategory === "Travel" ||
            transaction.transactionCategory === "Foreign Currency Transactions") {
            this.expenses.push(transaction);
        } else if (
            transaction.transactionCategory === "Savings" ||
            transaction.transactionCategory === "TFSA" ||
            transaction.transactionCategory === "FHSA" ||
            transaction.transactionCategory === "RRSP") {
            this.savings.push(transaction);
        } else {
            throw new Error("invalid transaction category")
        }
    }

    public sumTransactions(transactions: Transaction[]): number { // sumIncome, sumExpenses, sumSavings can call this, and amend sumTransactions to use Category as a parameter
        const sumTransactions: number | undefined = transactions
            .reduce((sum: number, transaction: Transaction) => sum + transaction.transactionAmount, 0);

        if (sumTransactions === undefined) {
            return 0
        } else {
            return sumTransactions;
        }
    }

    public cashBalance(): number {
        return this.sumTransactions(this.income)
            - this.sumTransactions(this.expenses)
            - this.sumTransactions(this.savings);
    }

    public filterYear(transactions: Transaction[], fromYear: Date, toYear: Date): Transaction[] {
        if (fromYear.year > toYear.year) {
            throw new Error("fromYear needs to be before toYear");
        } else {
            return transactions
                .filter((transaction: Transaction) => transaction.transactionDate.year >= fromYear.year && transaction.transactionDate.year <= toYear.year)

        }
    }

    public filterCategory(transactions: Transaction[], category: Category): Transaction[] {
        if (transactions.filter((transaction: Transaction) => transaction.transactionCategory === category).length === 0) {
            throw new Error("no items");
        } else {
            return transactions
                .filter((transaction: Transaction) => transaction.transactionCategory === category)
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
 * Whether `a` is strictly later than `b`, by year.
 *
 * @param {Transaction} a a reading
 * @param {Transaction} b the reading to compare with
 * @returns {boolean} true if a is later; false for the same day and hour
 */
function isLaterThan(a: Transaction, b: Transaction): boolean {
	return compareChronologically(a, b) > 0;
}

/**
 * Comparator for toSorted: earlier readings first, by year then month then day.
 *
 * @param {Transaction} a a reading
 * @param {Transaction} b another reading
 * @returns {number} negative if a is earlier, positive if later, 0 for the same day and hour
 */
function compareChronologically(a: Transaction, b: Transaction): number {
	if (a.transactionDate !== b.transactionDate) {
		return (
            a.transactionDate.year - b.transactionDate.year || 
            a.transactionDate.month - b.transactionDate.month);
	}
	return a.transactionDate.day - b.transactionDate.day;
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
    day: number;
}