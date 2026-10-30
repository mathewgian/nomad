# NOMAD
## An on-the-go budgeting app

Budgeting tool designed for one hand.  Visualize your financial health in real time.  Easily add transactions to categories to see your spending habits.  The choice budgeting tool for on-the-go budgeters who don't want to plug in their bank accounts to track expenses but also don't want to open a spreadsheet all the time.

## User Interview

Interviewee: a student

What I learned: how information should be presented and divided, how user would interact with the app

What I changed: present information as categories, associate each transaction with a date for ease of information sorting and filtering, have one big button to enter all information comprising a transaction instead of entering information directly into cells


## User Stories

### Story 1: Category summaries

#### Statement

> As a student, I want to see how much I have spent in a specific category like restaurants, groceries, or transportation so that I know what types of expenses to cut back on.

#### Success Criteria

* Given I enter $500 on restaurants, $100 on groceries, $100 on transportation, $10 on healthcare, $50 on household expenses, $50 on personal expenses, and $500 on entertainment expenses, when I want to see how much I have spent in a category, I have a way to see the transaction amounts added up for that category.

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

* Given I am selecting which transaction categories to view, when I try to set a category with no transactions, then the operation returns an error because there are no items to view.

### Story 4: Filter spending by years

#### Statement

> As someone learning how to budget, I want to be able to filter my spending by specific years so I get a clear picture of how my spending have changed over time and build healthy financial habits early.

#### Success Criteria

* Given I spent $2500 in 2023, $3000 in 2024, $2000 in 2025, and $1900 in 2026, when I set my filter to only look at transactions from 2025 to 2026, then I should only see my transactions from 2025 and 2026 which summing up would equal $3900.

#### Error Criteria

* Given I have a range of transaction dates, if the starting endpoint is later than my ending endpoint, then the operations reports an error outcome, because the starting endpoint should be earlier than the ending endpoint.

### Story 5: Saving State

#### Statement

> As someone who edits my budget frequently, I want to be able to save my budget as a downloadable file so I can return to my budget at a later time.

#### Success Criteria

* Given I enter a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I save my file, then a new budgeting file will appear in my downloads folder and opening the file would return the same budget with all my transactions intact.

#### Error Criteria

* Given I have a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I save the file with a negative income entered, then an error is reported, because a negative income breaks the income value invariant.

### Story 6: Loading and Restoring State

#### Statement

> As someone who edits my budget frequently, I want to be able to open my budget from a previously saved file so I can continue updating my budget with new transactions.

#### Success Criteria

* Given I have a saved budget file with a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I open that file, then all three transactions are still intact.

#### Error Criteria

* Given I have a $20 transaction in the Restaurant category, $10 transaction in the Grocery category, and a $40 transaction in the Transportation category, when I open the file and one of the transactions is missing, unreadable, or hold values that would produce an error, then an error is reported, because that would break the budget invariant.

### Story 7: Display a Pie Chart

#### Statement

> As someone who cannot visualize my budget through numbers, I want to be able to see the value of my income as green, expenses as black, and savings as yellow.

#### Success Criteria

* Given I have a saved budget file with a $100 transaction in the Income category, $25 transaction in the Grocery category, and a $25 transaction in the TFSA category, when I open that file, then I will see a pie chart that is half green, quarter black, and quarter yellow.

#### Error Criteria

* Given I have a $100 transaction in the Restaurant category, $100 transaction in the Grocery category, and a $100 transaction in the Transportation category, when I open the file and the Transportation transaction is malformed, then an error is reported, because that transaction should not be displayed.

### Story 8: Display Banner Separators Between Sections

#### Statement

> As someone who wants to keep my page organized, I want to be able to see my income, expenses, and savings Transaction lists separated by large green banners that move according to how large the list is or if I have the Category drop down menus minimized or expanded.

#### Success Criteria

* Given I have a saved budget file with a $100 transaction in the Income category, $25 transaction in the Grocery category, and a $25 transaction in the TFSA category, when I open that file, then I will see a green banners separating the income, expenses, and savings Transaction lists.

#### Error Criteria

* Given I have a $100 transaction in the Restaurant category, $100 transaction in the Grocery category, and a $100 transaction in the Transportation category, when I open the file, add a transaction or expand a drop down menu inside either the income, expenses, or savings lists, and the green banners cannot change position, then an error is reported, because the green banners should change position accordingly.

_________________________________________________________________

# TEMPLATE

# TITLE
## SubTitle!

This file is where you will capture details about your 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)).
