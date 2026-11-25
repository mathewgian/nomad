// import { checkExpect, describe, test } from "@ubccpsc/210-toolkit";
import { describe, expect, test } from "vitest";

import {
    Transaction,
    Date,
    Budget,
    // Category,
    // makeBudget,
    // makeTransaction,
    // sumTransactions,
    // addTransaction,
    // cashBalance,
    // filterYear,
    // filterCategory,
} from "../src/server/model/nomad";

// describe("makeBudget", () => {
//     test(
//         "makeBudget check v1",
//         checkExpect(() => makeBudget(), {
//             income: [],
//             expenses: [],
//             savings: [],
//         })
//     )

// })

// describe("makeTransaction", () => {
//     test(
//         "makeTransaction check v1",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 1, month: 1, year: 1 },
//             "Restaurants",
//             50), {
//             ok: true,
//             value: {
//                 name: "Savio Volpe",
//                 date: { day: 1, month: 1, year: 1 },
//                 category: "Restaurants",
//                 amount: 50,
//             }
//         })
//     )

//     test(
//         "makeTransaction check v2",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 0, month: 1, year: 1 },
//             "Restaurants",
//             50), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

//     test(
//         "makeTransaction check v3",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 1, month: 0, year: 1 },
//             "Restaurants",
//             50), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

//     test(
//         "makeTransaction check v4",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 1, month: 1, year: 0 },
//             "Restaurants",
//             50), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

//     test(
//         "makeTransaction check v5",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 32, month: 12, year: 2026 },
//             "Restaurants",
//             50), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

//     test(
//         "makeTransaction check v5",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 31, month: 13, year: 2026 },
//             "Restaurants",
//             50), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

//     test(
//         "makeTransaction check v6",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 31, month: 12, year: 2026 },
//             "Restaurants",
//             50), {
//             ok: true,
//             value: {
//                 name: "Savio Volpe",
//                 date: { day: 31, month: 12, year: 2026 },
//                 category: "Restaurants",
//                 amount: 50,
//             }
//         })
//     )

//     test(
//         "makeTransaction check v6",
//         checkExpect(() => makeTransaction(
//             "Savio Volpe",
//             { day: 31, month: 12, year: 2026 },
//             "Restaurants",
//             0), {
//             ok: false,
//             error: "invalid transaction"
//         })
//     )

// })

describe("sumTransactions", () => {
    // test(
    //     "sumTransactions check v1",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [],
    //                 expenses: [
    //                     {
    //                         name: "Savio Volpe",
    //                         date: { day: 1, month: 1, year: 1 },
    //                         category: "Restaurants",
    //                         amount: 50,
    //                     }
    //                 ],
    //                 savings: [],
    //             };
    //             return sumTransactions(budget1.expenses) // need to return to avoid void error
    //         }, 50)
    // )

    test(
        "sumTransactions check v1 class", () => {
            const transaction1 = new Transaction(
                "Savio Volpe",
                { day: 1, month: 1, year: 1 }, "Restaurants",
                50)
            const budget1 = new Budget();
            budget1.addTransaction(transaction1);
            expect(budget1.sumTransactions(budget1.expensesList)).to.equal(50);
        }
    )

    // test(
    //     "sumTransactions check v2",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [],
    //                 expenses: [],
    //                 savings: [],
    //             };
    //             return sumTransactions(budget1.expenses) // need to return to avoid void error
    //         }, 0)
    // )

    test(
        "sumTransactions check v2 class", () => {
            const budget1 = new Budget();
            expect(budget1.sumTransactions(budget1.incomeList)).to.equal(0);
        }
    )
})

describe("addTransaction", () => {
    // test(
    //     "addTransaction check v1",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [],
    //                 expenses: [],
    //                 savings: [],
    //             };
    //             const transaction1: Transaction = {
    //                 name: "Savio Volpe",
    //                 date: { day: 25, month: 12, year: 2021 },
    //                 category: "Restaurants",
    //                 amount: 50,
    //             }
    //             addTransaction(budget1, transaction1); // do not return to avoid void error
    //             return budget1;
    //         }, {
    //         income: [],
    //         expenses: [{
    //             name: "Savio Volpe",
    //             date: { day: 25, month: 12, year: 2021 },
    //             category: "Restaurants",
    //             amount: 50,
    //         }],
    //         savings: [],
    //     })
    // )

    test(
        "addTransaction check v1 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction("Savio Volpe", { day: 25, month: 12, year: 2021 }, "Restaurants", 50)
            budget1.addTransaction(transaction1);
            expect(budget1.incomeList).to.deep.equal([]);
            expect(budget1.expensesList).to.deep.equal([transaction1]);
            expect(budget1.savingsList).to.deep.equal([]);
        }
    )

    // test(
    //     "addTransaction check v2",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [],
    //                 expenses: [],
    //                 savings: [],
    //             };
    //             const transaction1: Transaction = {
    //                 name: "Wage",
    //                 date: { day: 25, month: 12, year: 2021 },
    //                 category: "Income",
    //                 amount: 2000,
    //             }
    //             addTransaction(budget1, transaction1); // do not return to avoid void error
    //             return budget1;
    //         }, {
    //         income: [{
    //             name: "Wage",
    //             date: { day: 25, month: 12, year: 2021 },
    //             category: "Income",
    //             amount: 2000,
    //         }],
    //         expenses: [],
    //         savings: [],
    //     })
    // )

    test(
        "addTransaction check v2 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Wage",
                { day: 25, month: 12, year: 2021 },
                "Income",
                2000)
            budget1.addTransaction(transaction1);
            expect(budget1.incomeList).to.deep.equal([transaction1]);
            expect(budget1.expensesList).to.deep.equal([]);
            expect(budget1.savingsList).to.deep.equal([]);
        }
    )

    // test(
    //     "addTransaction check v3",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [{
    //                     name: "Wage",
    //                     date: { day: 25, month: 12, year: 2021 },
    //                     category: "Income",
    //                     amount: 2000,
    //                 }],
    //                 expenses: [],
    //                 savings: [],
    //             };
    //             const transaction1: Transaction = {
    //                 name: "TFSA Contribution",
    //                 date: { day: 01, month: 01, year: 2022 },
    //                 category: "TFSA",
    //                 amount: 500,
    //             }
    //             addTransaction(budget1, transaction1); // do not return to avoid void error
    //             return budget1;
    //         }, {
    //         income: [{
    //             name: "Wage",
    //             date: { day: 25, month: 12, year: 2021 },
    //             category: "Income",
    //             amount: 2000,
    //         }],
    //         expenses: [],
    //         savings: [{
    //             name: "TFSA Contribution",
    //             date: { day: 01, month: 01, year: 2022 },
    //             category: "TFSA",
    //             amount: 500,
    //         }],
    //     })
    // )

    test(
        "addTransaction check v3 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Wage",
                { day: 1, month: 1, year: 2022 },
                "Income",
                2000);
            const transaction2 = new Transaction(
                "TFSA Contribution",
                { day: 25, month: 12, year: 2021 },
                "TFSA",
                2000);
            budget1.addTransaction(transaction1);
            budget1.addTransaction(transaction2);
            expect(budget1.incomeList).to.deep.equal([transaction1]);
            expect(budget1.expensesList).to.deep.equal([]);
            expect(budget1.savingsList).to.deep.equal([transaction2]);
        }
    )

})

describe("cashBalance", () => {
    // test(
    //     "cashBalance check v1",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [{
    //                     name: "Wage 1",
    //                     date: { day: 30, month: 11, year: 2023 },
    //                     category: "Income",
    //                     amount: 2000,
    //                 }],
    //                 expenses: [],
    //                 savings: [],
    //             };

    //             return cashBalance(budget1);
    //         }, 2000)
    // )

    test(
        "cashBalance check v1 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Wage 1",
                { day: 30, month: 11, year: 2023 },
                "Income",
                2000);
            budget1.addTransaction(transaction1);
            expect(budget1.cashBalance()).to.equal(2000);
        }
    )

    // test(
    //     "cashBalance check v2",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [],
    //                 expenses: [],
    //                 savings: [],
    //             };

    //             return cashBalance(budget1);
    //         }, 0)
    // )

    test(
        "cashBalance check v2 class", () => {
            const budget1 = new Budget();
            expect(budget1.cashBalance()).to.equal(0);
        }
    )

    // test(
    //     "cashBalance check v3",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [{
    //                     name: "Wage 1",
    //                     date: { day: 30, month: 11, year: 2023 },
    //                     category: "Income",
    //                     amount: 2000,
    //                 }],
    //                 expenses: [{
    //                     name: "Savio Volpe",
    //                     date: { day: 30, month: 11, year: 2023 },
    //                     category: "Restaurants",
    //                     amount: 50,
    //                 }, {
    //                     name: "Acetaminophen",
    //                     date: { day: 5, month: 12, year: 2023 },
    //                     category: "Healthcare",
    //                     amount: 5,
    //                 }],
    //                 savings: [],
    //             };

    //             return cashBalance(budget1);
    //         }, 1945)
    // )

    test(
        "cashBalance check v3 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Wage 1",
                { day: 30, month: 11, year: 2023 },
                "Income",
                2000);
            const transaction2 = new Transaction(
                "Savio Volpe",
                { day: 30, month: 11, year: 2023 },
                "Restaurants",
                50);
            const transaction3 = new Transaction(
                "Acetaminophen",
                { day: 5, month: 12, year: 2023 },
                "Healthcare",
                5);
            budget1.addTransaction(transaction1);
            budget1.addTransaction(transaction2);
            budget1.addTransaction(transaction3);
            expect(budget1.cashBalance()).to.equal(1945);
        }
    )

    // test(
    //     "cashBalance check v4",
    //     checkExpect(
    //         () => {
    //             const budget1: Budget = {
    //                 income: [{
    //                     name: "Wage 1",
    //                     date: { day: 30, month: 11, year: 2023 },
    //                     category: "Income",
    //                     amount: 2000,
    //                 }],
    //                 expenses: [{
    //                     name: "Savio Volpe",
    //                     date: { day: 30, month: 11, year: 2023 },
    //                     category: "Restaurants",
    //                     amount: 50,
    //                 }, {
    //                     name: "Acetaminophen",
    //                     date: { day: 5, month: 12, year: 2023 },
    //                     category: "Healthcare",
    //                     amount: 5,
    //                 }],
    //                 savings: [{
    //                     name: "TFSA Contribution",
    //                     date: { day: 31, month: 1, year: 2024 },
    //                     category: "TFSA",
    //                     amount: 1000,
    //                 }],
    //             };

    //             return cashBalance(budget1);
    //         }, 945)
    // )

    test(
        "cashBalance check v3 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Wage 1",
                { day: 30, month: 11, year: 2023 },
                "Income",
                2000);
            const transaction2 = new Transaction(
                "Savio Volpe",
                { day: 30, month: 11, year: 2023 },
                "Restaurants",
                50);
            const transaction3 = new Transaction(
                "Acetaminophen",
                { day: 5, month: 12, year: 2023 },
                "Healthcare",
                5);
            const transaction4 = new Transaction(
                "TFSA Contribution",
                { day: 31, month: 1, year: 2024 },
                "TFSA",
                1000);
            budget1.addTransaction(transaction1);
            budget1.addTransaction(transaction2);
            budget1.addTransaction(transaction3);
            budget1.addTransaction(transaction4);
            expect(budget1.cashBalance()).to.equal(945);
        }
    )

})

describe("filterYear", () => {
    // test(
    //     "filterYear check v1",
    //     checkExpect(() => filterYear(
    //         [],
    //         { day: 1, month: 1, year: 2023 },
    //         { day: 6, month: 7, year: 2023 }
    //     ), {
    //         ok: true,
    //         value: []
    //     }
    //     )
    // )

    test(
        "filterYear check v1 class", () => {
            const budget1 = new Budget();
            expect(budget1.filterYear(
                budget1.incomeList,
                { day: 1, month: 1, year: 2023 },
                { day: 6, month: 7, year: 2023 }
            )).to.deep.equal([]);
        }
    )

    // test(
    //     "filterYear check v2",
    //     checkExpect(
    //         () => {
    //             const transaction1: Transaction = {
    //                 name: "Savio Volpe",
    //                 date: { day: 30, month: 11, year: 2023 },
    //                 category: "Restaurants",
    //                 amount: 50,
    //             }
    //             const testArray1: Transaction[] = [transaction1];
    //             const testFromDay1: Date = { day: 1, month: 1, year: 1 };
    //             const testToDay1: Date = { day: 12, month: 12, year: 2026 };
    //             return filterYear(testArray1, testFromDay1, testToDay1);
    //         }, {
    //         ok: true,
    //         value: [{
    //             name: "Savio Volpe",
    //             date: { day: 30, month: 11, year: 2023 },
    //             category: "Restaurants",
    //             amount: 50,
    //         }]
    //     }
    //     )
    // )

    test(
        "filterYear check v2 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Savio Volpe",
                { day: 30, month: 11, year: 2023 },
                "Restaurants",
                50);
            budget1.addTransaction(transaction1);
            expect(budget1.filterYear(
                budget1.expensesList,
                { day: 1, month: 1, year: 1 },
                { day: 12, month: 12, year: 2026 }
            )).to.deep.equal([transaction1]);
        }
    )

    // test(
    //     "filterYear check v3",
    //     checkExpect(() => filterYear(
    //         [],
    //         { day: 1, month: 1, year: 2023 },
    //         { day: 6, month: 7, year: 2022 }
    //     ), {
    //         ok: false,
    //         error: "fromYear needs to be before toYear"
    //     }
    //     )
    // )

    test(
        "filterYear check v3 class", () => {
            const budget1 = new Budget();
            expect(() => (budget1.filterYear(
                budget1.expensesList,
                { day: 1, month: 1, year: 2023 },
                { day: 6, month: 7, year: 2022 }
            ))).to.throw("fromYear needs to be before toYear");
        }
    )
})

describe("filterCategory", () => {
    // test(
    //     "filterCategory check v1",
    //     checkExpect(() => filterCategory(
    //         [],
    //         "Healthcare",
    //     ), {
    //         ok: false,
    //         error: "no items"
    //     }
    //     )
    // )

    test(
        "filterCategory check v1 class", () => {
            const budget1 = new Budget();
            expect(() => budget1.filterCategory(budget1.expensesList, "Healthcare")).to.throw("no items");
        }
    )

    // test(
    //     "filterYear check v2",
    //     checkExpect(
    //         () => {
    //             const transaction1: Transaction = {
    //                 name: "Savio Volpe",
    //                 date: { day: 30, month: 11, year: 2023 },
    //                 category: "Restaurants",
    //                 amount: 50,
    //             }
    //             const testArray1: Transaction[] = [transaction1];
    //             return filterCategory(testArray1, "Restaurants");
    //         }, {
    //         ok: true,
    //         value: [{
    //             name: "Savio Volpe",
    //             date: { day: 30, month: 11, year: 2023 },
    //             category: "Restaurants",
    //             amount: 50,
    //         }]
    //     }
    //     )
    // )

    test(
        "filterCategory check v2 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Savio Volpe",
                { day: 30, month: 11, year: 2023 },
                "Restaurants",
                50);
            budget1.addTransaction(transaction1);
            expect(budget1.filterCategory(budget1.expensesList, "Restaurants")).to.deep.equal([transaction1]);
        }
    )

    // test(
    //     "filterYear check v3",
    //     checkExpect(
    //         () => {
    //             const transaction1: Transaction = {
    //                 name: "Savio Volpe",
    //                 date: { day: 30, month: 11, year: 2023 },
    //                 category: "Restaurants",
    //                 amount: 50,
    //             }
    //             const testArray1: Transaction[] = [transaction1];
    //             return filterCategory(testArray1, "Travel");
    //         }, {
    //         ok: false,
    //         error: "no items"
    //     }
    //     )
    // )

    test(
        "filterCategory check v3 class", () => {
            const budget1 = new Budget();
            const transaction1 = new Transaction(
                "Savio Volpe",
                { day: 30, month: 11, year: 2023 },
                "Restaurants",
                50);
            budget1.addTransaction(transaction1);
            expect(() => budget1.filterCategory(budget1.expensesList, "Travel")).to.throw("no items");
        }
    )
})