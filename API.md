# Budget Service API

## `GET /budgets`

Lists every budget the service knows about.

| | |
|---|---|
| Method | `GET` |
| Path | `/budgets` |
| Parameters | none |
| Success | `200` with a JSON array of `{ "id": string, "title": string }`, one per budget, in manifest order. An empty array when there are no budgets. |
| Failures | none |

## `GET /budgets/:id`

Describes one budget.

| | |
|---|---|
| Method | `GET` |
| Path | `/budgets/:id`, where `:id` is a budget id from `GET /budgets` |
| Parameters | none |
| Success | `200` with `{ "id": string, "title": string }`. |
| Failures | `404` when no budget has that id. |

## `GET /budgets/:id/transactions`

Lists a budget's transactions, optionally for one day.

| | |
|---|---|
| Method | `GET` |
| Path | `/budgets/:id/transactions` |
| Parameters | `day` (query, optional): every transaction is returned. |
| Success | `200` with a JSON array of transactions `{ "name": string, "date": Date, "category": Category, "amount": number }` in chronological order. With `day`, only that day's transactions; a valid day with no transactions gives an empty array, which is not an error. |
| Failures | `404` when no budget has that id (checked first). |

## `GET /budgets/:id/latest`

The budget's most recent transaction.

| | |
|---|---|
| Method | `GET` |
| Path | `/budgets/:id/latest` |
| Parameters | none |
| Success | `200` with one transaction `{ "name": string, "date": Date, "category": Category, "amount": number }`. |
| Failures | `404` when no budget has that id, and `404` when the budget has no transactions yet: there is no latest transaction to return. |

## `POST /budgets/:id/transactions`

Records one new transaction at a budget.

| | |
|---|---|
| Method | `POST` |
| Path | `/budgets/:id/transactions` |
| Body | A transaction: `{ "name": string, "date": Date, "category": Category, "amount": number }`. `date` is an object with a day, month, and year field.  Day is a whole number from 1 to 31, month is a number from 1 to 12, and year is a number. Numbers must be numbers, not strings. `Category` is one of "Income" | "Restaurants" | "Groceries" | "Transportation" | "Healthcare" | "Education" | "Household Expenses" | "Personal Expenses" | "Retail" | "Entertainment & Recreation" | "Travel" | "Foreign Currency Transactions" | "Savings" | "TFSA" | "FHSA" | "RRSP".  Extra fields are ignored. |
| Success | `201` with the recorded transaction. |
| Failures | `404` when no budget has that id (checked first). `400` when the body is not a well-formed transaction: not an object, a missing field, a value of the wrong type or out of range.  A `400` means the request was malformed.  After either, the budget is unchanged. `500` when the transaction was recorded but the budget could not be saved to disk: the server's problem, not the client's. |

## Persistence

Posts a recorded transaction if strictly the latest, and the client can trust the recorded transaction will survive a restart