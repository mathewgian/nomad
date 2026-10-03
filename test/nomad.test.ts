import { checkExpect, describe, test } from "@ubccpsc/210-toolkit"

import {
    Transaction,
    Date,
    Budget,
    makeBudget,
    makeTransaction,
    sumTransactions,
    addTransaction,
    cashBalance,
    filterYear,
    filterCategory,
} from "../src/nomad";

describe("makeBudget", () => {
    test(
        "makeBudget check v1",
        checkExpect(() => makeBudget(), {
            income: [],
            expenses: [],
            savings: [],
        })
    )

})

describe("makeTransaction", () => {
    test(
        "makeTransaction check v1",
        checkExpect(() => makeTransaction(
            "Savio Volpe",
            { day: 1, month: 1, year: 1 },
            "Restaurants",
            50), {
            ok: true,
            value: {
                name: "Savio Volpe",
                date: { day: 1, month: 1, year: 1 },
                category: "Restaurants",
                amount: 50,
            }
        })
    )

    test(
        "makeTransaction check v2",
        checkExpect(() => makeTransaction(
            "Savio Volpe",
            { day: 0, month: 1, year: 1 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

    test(
        "makeTransaction check v3",
        checkExpect(() => makeTransaction(
            "Savio Volpe",
            { day: 1, month: 0, year: 1 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

    test(
        "makeTransaction check v4",
        checkExpect(() => makeTransaction(
            "Savio Volpe",
            { day: 1, month: 1, year: 0 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

})

describe("sumTransactions", () => {
    test(
        "sumTransactions check v1",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [],
                    expenses: [
                        {
                            name: "Savio Volpe",
                            date: { day: 1, month: 1, year: 1 },
                            category: "Restaurants",
                            amount: 50,
                        }
                    ],
                    savings: [],
                };
                return sumTransactions(budget1.expenses, "Restaurants") // need to return to avoid void error
            }, 50)
    )

    test(
        "sumTransactions check v2",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [],
                    expenses: [],
                    savings: [],
                };
                return sumTransactions(budget1.expenses, "Restaurants") // need to return to avoid void error
            }, 0)
    )
})

describe("addTransaction", () => {
    test(
        "addTransaction check v1",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [],
                    expenses: [],
                    savings: [],
                };
                const transaction1: Transaction = {
                    name: "Savio Volpe",
                    date: { day: 25, month: 12, year: 2021 },
                    category: "Restaurants",
                    amount: 50,
                }
                addTransaction(budget1, transaction1); // do not return to avoid void error
                return budget1;
            }, {
            income: [],
            expenses: [{
                name: "Savio Volpe",
                date: { day: 25, month: 12, year: 2021 },
                category: "Restaurants",
                amount: 50,
            }],
            savings: [],
        })
    )

})

describe("cashBalance", () => {
    test(
        "cashBalance check v1",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [{
                        name: "Wage 1",
                        date: { day: 30, month: 11, year: 2023 },
                        category: "Income",
                        amount: 2000,
                    }],
                    expenses: [],
                    savings: [],
                };

                return cashBalance(budget1);
            }, 2000)
    )

    test(
        "cashBalance check v2",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [],
                    expenses: [],
                    savings: [],
                };

                return cashBalance(budget1);
            }, 0)
    )

    test(
        "cashBalance check v3",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [{
                        name: "Wage 1",
                        date: { day: 30, month: 11, year: 2023 },
                        category: "Income",
                        amount: 2000,
                    }],
                    expenses: [{
                        name: "Savio Volpe",
                        date: { day: 30, month: 11, year: 2023 },
                        category: "Restaurants",
                        amount: 50,
                    }, {
                        name: "Acetaminophen",
                        date: { day: 5, month: 12, year: 2023 },
                        category: "Healthcare",
                        amount: 5,
                    }],
                    savings: [],
                };

                return cashBalance(budget1);
            }, 1945)
    )

    test(
        "cashBalance check v3",
        checkExpect(
            () => {
                const budget1: Budget = {
                    income: [{
                        name: "Wage 1",
                        date: { day: 30, month: 11, year: 2023 },
                        category: "Income",
                        amount: 2000,
                    }],
                    expenses: [{
                        name: "Savio Volpe",
                        date: { day: 30, month: 11, year: 2023 },
                        category: "Restaurants",
                        amount: 50,
                    }, {
                        name: "Acetaminophen",
                        date: { day: 5, month: 12, year: 2023 },
                        category: "Healthcare",
                        amount: 5,
                    }],
                    savings: [{
                        name: "TFSA Contribution",
                        date: { day: 31, month: 1, year: 2024 },
                        category: "TFSA",
                        amount: 1000,
                    }],
                };

                return cashBalance(budget1);
            }, 945)
    )

})

describe("filterYear", () => {
    test(
        "filterYear check v1",
        checkExpect(() => filterYear(
            [],
            { day: 1, month: 1, year: 2023 },
            { day: 6, month: 7, year: 2023 }
        ), {
            ok: true,
            value: []
        }
        )
    )

    test(
        "filterYear check v2",
        checkExpect(
            () => {
                const transaction1: Transaction = {
                    name: "Savio Volpe",
                    date: { day: 30, month: 11, year: 2023 },
                    category: "Restaurants",
                    amount: 50,
                }
                const testArray1: Transaction[] = [transaction1];
                const testFromDay1: Date = { day: 1, month: 1, year: 1 };
                const testToDay1: Date = { day: 12, month: 12, year: 2026 };
                return filterYear(testArray1, testFromDay1, testToDay1);
            }, {
            ok: true,
            value: [{
                name: "Savio Volpe",
                date: { day: 30, month: 11, year: 2023 },
                category: "Restaurants",
                amount: 50,
            }]
        }
        )
    )
})

describe("filterCategory", () => {
    test(
        "filterCategory check v1",
        checkExpect(() => filterCategory(
            [],
            "Healthcare",
        ), {
            ok: false,
            error: "no items"
        }
        )
    )

    test(
        "filterYear check v2",
        checkExpect(
            () => {
                const transaction1: Transaction = {
                    name: "Savio Volpe",
                    date: { day: 30, month: 11, year: 2023 },
                    category: "Restaurants",
                    amount: 50,
                }
                const testArray1: Transaction[] = [transaction1];
                return filterCategory(testArray1, "Restaurants");
            }, {
            ok: true,
            value: [{
                name: "Savio Volpe",
                date: { day: 30, month: 11, year: 2023 },
                category: "Restaurants",
                amount: 50,
            }]
        }
        )
    )

    test(
        "filterYear check v2",
        checkExpect(
            () => {
                const transaction1: Transaction = {
                    name: "Savio Volpe",
                    date: { day: 30, month: 11, year: 2023 },
                    category: "Restaurants",
                    amount: 50,
                }
                const testArray1: Transaction[] = [transaction1];
                return filterCategory(testArray1, "Travel");
            }, {
            ok: false,
            error: "no items"
        }
        )
    )
})