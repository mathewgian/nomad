# NOMAD
## An on-the-go budgeting app

Budgeting tool designed for one hand.  Visualize your financial health in real time.  Easily add transactions to categories to see your spending habits.  The choice budgeting tool for on-the-go budgeters who don't want to plug in their bank accounts to track expenses but also don't want to open a spreadsheet either.

## User Interview

Interviewee: a student

What I learned: how information should be presented and divided, how user would interact with the app

What I changed: present information as categories, associate each transaction with a date for ease of information sorting and filtering, have one big button to enter all information comprising a transaction instead of entering information directly into cells


## User Stories

### Story 1: Category summaries

#### Statement

> As a student, I want to see how much I have spent in a specific category like restaurants, groceries, or transportation so that I know what types of expenses to cut back on.

#### Success Criteria

* Given I enter $500 on restaurants, $100 on groceries, and $100 on transportation, when I want to see how much I have spent in a category, I have a way to see those transactions listed by category.

#### Error Criteria

* Given I add a $2000 paycheck to my income from $0, when I ask the app to add $2000 accidentally as -$2000, then the operation reports an error outcome, because you cannot add a negative monthly income.

### Story 2: Add transactions individually

#### Statement

> As a mobile user, I want to add individual transactions to the spreadsheet through an intuitive, separate page that asks me to enter the transaction name, transaction date, and transaction amount, instead of entering individual cells like in a spreadsheet.

#### Success Criteria

* Given I want to add a transaction for Savio Volpe on 5 September 2026 that costs $50, if I add that transaction, I will be able to see that reflected on the budget.

#### Error Criteria

* Given I add a new transaction, when I accidentally enter an invalid value into one of the boxes, like a transaction date of year 500 BCE (-500), then the operation reports an error instead of actually entering the value like in a spreadsheet, because all categories are required to have valid values to make a valid transaction.

### Story 3: Visualize transactions by category

#### Statement

> As someone starting my financial literacy journey, I want to visualize each of my transactions by categories so I know what to cut back on.

#### Success Criteria

* Given I spent $5 at a coffee shop, $15 on lunch, and $20 on dinner which all belong in the "Restaurants" category, I want my transactions to show up in the correct category on the budget, so that I can see what spending category to cut back on.

#### Error Criteria

* Given I am selecting which transaction categories to view, when I try to set a category that does not exist, then the operation returns an error because no such category exists.

### Story 4: Filter spending by years

#### Statement

> As someone learning how to budget, I want to be able to filter my spending by specific years so I get a clear picture of how my spending have changed over time and build healthy financial habits early.

#### Success Criteria

* Given I spent $2500 in 2023, $3000 in 2024, $2000 in 2025, and $1900 in 2026, when I set my filter to only look at transactions from 2025 to 2026, then I should only see my transactions from 2025 and 2026 which summing up would equal $3900.

#### Error Criteria

* Given I have a range of transaction dates, if the starting endpoint is later than my ending endpoint, then the operations reports an error outcome, because the starting endpoint should be earlier than the ending endpoint.

### Story 5: Saving State

#### Statement

> As someone who edits my budget frequently, I want my budget to save so I can return to my budget at a later time.

#### Success Criteria

* Given I start with a blank budget, when I add a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, then a new budgeting file will appear that opening Nomad again would return to with all my transactions intact.

#### Error Criteria

* Given I have a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I return to that file and the body is malformed, then an error is reported, because a malformed body breaks the budget invariant.

### Story 6: Loading and Restoring State

#### Statement

> As someone who edits my budget frequently, I want to be able to open my budget from a previously saved file so I can continue updating my budget with new transactions.

#### Success Criteria

* Given I have a saved budget file with a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I close and re-open Nomad again, then all three transactions are still intact.

#### Error Criteria

* Given I have a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I open the file and one of the transactions is unreadable, then an error is reported, because that would break the budget invariant.

### Story 7: Display a Pie Chart

#### Statement

> As someone who cannot visualize my budget through numbers, I want to be able to see the value of my income, expense categories, and savings as pie chart slices.

#### Success Criteria

* Given I have a saved budget file with a $100 transaction in the Income category, $25 transaction in the Grocery category, and a $25 transaction in the TFSA category, when I open that file, then I will see a pie chart that has a $100 Income slice, $25 Grocery slice, and $25 TFSA slice.

#### Error Criteria

* Given I have a $100 transaction in the Restaurant category, $100 transaction in the Grocery category, and a $100 transaction in the Transportation category, when I open the file and the Transportation transaction is malformed, then an error is reported, because that transaction should not be displayed.

### Story 8: Display Banner Separators Between Sections

#### Statement

> As someone who wants to keep my page organized, I want to be able to see my income, expenses, and savings Transaction lists separated by large green banners that move according to how large the list.

#### Success Criteria

* Given I have a saved budget file with a $100 transaction in the Income category, $25 transaction in the Grocery category, and a $25 transaction in the TFSA category, when I open that file, then I will see green banners separating the income, expenses, and savings Transaction lists.

#### Error Criteria

* Given I have a $100 transaction in the Restaurant category, $100 transaction in the Grocery category, and a $100 transaction in the Transportation category, when I open the file and add a transaction to the income, expenses, or savings lists, if the green banners cannot change position, then an error is reported, because the green banners should change position accordingly.

## Final Design

### Main Classes

#### Budget
* Holds 3 private fields of type Transaction[]: income, expenses, and savings
* addTransaction: adds a Transaction to income, expenses, or savings depending on what Category type the Transaction has, else throw an error if Category is invalid
* sumTransaction: takes a Transaction[] and returns the sum of all transaction.getAmount() inside the Transaction[]
* cashBalance: Sum of getAmount() of income - sum of getAmount() of expenses - sum of getAmount() of savings
* filterYear: filters all Transaction[] occuring fromYear to toYear
* filterCategory: filters all Transaction[] within a specific category

#### Transaction
* Holds 4 private fields: name: string, date: Date (custom made), category: Category (custom made), amount: number
* INVARIANT:
* Precondition:
* amount >= 0
* 0 >= date.day || date.day > 31 || 0 >= date.month || date.month > 12 || 0 > date.year
* Postcondition:
* a valid Transaction

### Strengths

* Minimal class setup: Transaction goes into a field in Budget without methods of its own, Budget handles sorting of Transaction instances with its own methods

* Clean, modern UI: pie chart allows users to visualize the state of their Budget class while reacting to additional Transaction instances by adjusting banner locations as needed

### Areas of improvement

* Entire page body is replaced with error message if startup fails.  Code can be modified to be put inside #message in Dashboard instead so users can continue interacting with the program after startup failure.

* Cancel button in addTransaction dialog window does not work.  Users can still dismiss the dialog window by pressing the Escape key.  This can be resolved by connecting the pre-existing cancel button in index.html with a field/constructor/addEventListener that programs the addTransaction dialog window to disappear or return to the Dashboard. 

* "Total Income", "Total Expenses", "Total Savings", and "Cash Balance" are aggregated in index.html instead of Dashboard.showBudget().  Moving implementation into the showBudget() method then having index.html wire that value onto the frontend would allow for greater implementation freedom.

* Filtering by year and category is done in index.html instead of Dashboard.showBudget().  Moving implementation into the showBudget() method then having index.html wire that value onto the frontend would allow for greater implementation freedom.

* Budget method addTransaction uses type tags to push Transactions into the appropriate Budget fields.  We could have a strategy that makes a Transaction interface mandate a addTransaction method which IncomeTransaction, ExpenseTransaction, and SavingsTransaction implements, and addTransaction in each pushes a new Transaction into their Transaction fields.  Budget addTransaction can then have a Transaction[] field.  An alternative improvement could also be categoryGroups constant which uses a Record<Category, BudgetField> type to set each Category with a key indicating which BudgetField it belongs to.

* BudgetSummary and BudgetDetails are redundant and are in the process of being consolidated into BudgetSummary

## Demo Video

https://youtu.be/DSPXszVwWU8


_________________________________________________________________

This file captures details about my 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)).
