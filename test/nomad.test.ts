import { checkExpect, describe, test } from "@ubccpsc/210-toolkit"

import {
    Transaction,
    Date,
    Category,
    Summary,
    Budget,
    makeBudget,
    addTransaction,
    sumAmount
} from "../src/nomad";

describe("makeBudget", () => {
    test(
        "makeBudget check v1",
        checkExpect(() => makeBudget(), {
            income: 0,
            expenses: [],
            savings: [],
        })
    )

})

describe("addTransaction", () => {
    test(
        "addTransaction check v1",
        checkExpect(() => addTransaction(
            "Savio Volpe",
            { day: 1, month: 1, year: 1 },
            "Restaurants",
            50), {
            ok: true,
            value: {
                name: "Savio Volpe",
                date: { day: 1, month: 1, year: 1 },
                kind: "Restaurants",
                amount: 50,
            }
        })
    )

    test(
        "addTransaction check v2",
        checkExpect(() => addTransaction(
            "Savio Volpe",
            { day: 0, month: 1, year: 1 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

    test(
        "addTransaction check v3",
        checkExpect(() => addTransaction(
            "Savio Volpe",
            { day: 1, month: 0, year: 1 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

    test(
        "addTransaction check v4",
        checkExpect(() => addTransaction(
            "Savio Volpe",
            { day: 1, month: 1, year: 0 },
            "Restaurants",
            50), {
            ok: false,
            error: "invalid transaction"
        })
    )

})