import { Result } from "@ubccpsc/210-toolkit/core";

export type Transaction = {
    name: string;
    date: Date;
    kind: Kind;
    amount: number;
}

export type Date = {
    day: number;
    month: number;
    year: number;
}

export type Kind = "Income" | "Restaurants" | "Groceries" | "Transportation" | "Healthcare" | "Education" | "Household Expenses" | "Personal Expenses" | "Retail" | "Entertainment & Recreation" | "Travel" | "Foreign Currency Transactions" | "Savings" | "TFSA" | "FHSA" | "RRSP";

export type Category = {
    kind: Kind; 
    value: number;
    transactions: Transaction[];
}

export type Summary = {
    totalIncome: number;
    totalExpenses: number;
    totalSavings: number;
    cashBalance: number;
}

export type Budget = {
    income: number;
    expenses: Category[];
    savings: Category[];
}

/**
 * Creates an empty budget
 * 
 * @returns a new budget starting from 0 income, no expenses, and no savings
 */
export function makeBudget(): Budget {
    return {
        income: 0,
        expenses: [],
        savings: [],
    }
}

/**
 * Makes a valid transaction that can be added to the budget
 * 
 * Precondition:
 * - 0 < amount
 * - 0 < date.day <= 31
 * - 0 < day.month <= 12
 * - 0 < day.year
 * 
 * @param {string} name name of the transaction
 * @param {Date} date date of the transaction
 * @param {Category} category category the transaction belongs under
 * @param {number} amount transaction amount
 * 
 * @return {Result<Transaction, string>} returns a valid transaction or error
 */
export function addTransaction(name: string, date: Date, kind: Kind, amount: number): Result<Transaction, string> {
    if (0 < amount && 0 < date.day && date.day <= 31 && 0 < date.month && date.month <= 12 && 0 < date.year) {
        return {
            ok: true,
            value: {
                name: name,
                date: date,
                kind: kind,
                amount: amount,
            }
        }
    } else {
        return {
            ok: false,
            error: "invalid transaction"
        }
    }
}

/**
 * Sums the amount of a given category
 * 
 * @param {Category[]} category the category being summed up
 * 
 * @returns {number} the total amount of that category
 */
export function sumAmount(category: Category[]): number {
    return category.reduce((total, category) => total + category.value, 0)
}