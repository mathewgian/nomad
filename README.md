# NOMAD
## An on the go budgeting app

- Budgeting spreadsheet designed for one hand
- Automatically see how your spending habits compared with recommended guidelines
- Visualize your financial health in real time

## User Interview

### Story 1: See how much I have spent in a category

#### Statement

> As a student, I want to see how much I have spent in a specific category like restaurants, groceries, or transportation so that I know what types of expenses to cut back on.

#### Success Criteria

* Given I enter $500 on restaurants, $100 on groceries, $100 on transportation, $10 on healthcare, $50 on household expenses, $50 on personal expenses, and $500 on entertainment expenses, when I see the category summaries, then I can see the totals added up.

#### Error Criteria

* Given I add a $2000 paycheck to my income from $0, when I ask the app to add $2000 accidentally as -$2000, then the operation reports an error outcome, because you cannot add a negative monthly income.

### Story 2: I want the number of rows I need to add all my transactions under a category to add on their own, I do not want to add rows manually like on a spreadsheet

#### Statement

> As a mobile user, I want to add individual transactions to the spreadsheet through a separate page that asks me to enter the transaction name, transaction date, and transaction amount.

#### Success Criteria

* Given I want to add a transaction for Savio Volpe on 5 September 2026 that costs $50, if I add that transaction, I will be able to see that reflected on the budget.

#### Error Criteria

* Given I add a new transaction, when I accidentally enter an invalid value into one of the boxes, like a transaction date of year 500 BCE (-500), then the operation reports an error, because all categories are required to have valid values to make a valid transaction.

### Story 3: I want to visualize my spending habits on a donut chart that can be compared to a pie chart of a model recommended by a reputed financial institution

#### Statement

> As a learner in financial wellness, I want to visualize how my spending compares to recommended guidelines by reputed financial institutions in an intuitive, clear way like a donut or pie chart so I know how I stack up without looking at numbers.

#### Success Criteria

* Given I have $2000 which I entered in income, when I spend it and add to the spreadsheet $500 on restaurants, $100 on groceries, $100 on transportation, $10 on healthcare, $50 on household expenses, $50 on personal expenses, and $500 on entertainment expenses, I should see a donut chart with roughly 1/3 cash balance representing the $690 cash balance left over, and different colours representing my spending on each of those categories.

#### Error Criteria

* Given I have a donut chart with my spending categories, when I try to set the colour of one of my spending categories the same as another spending category, then the operations reports an error outcome, because all categories should have different colours.

### Story 4: I want to be able to filter my spending by months to see which months I spent too much and which months I could have spent a little more compared to the model.

#### Statement

> As a traveller who spends more money on vacation months compared to months I am back home, I want to be able to filter my budget analysis to specific months so I get a clear picture of how my spending is on vacation versus back home, or from one specific date to another specific date.

#### Success Criteria

* Given I spent $1500 in April and $3000 in May, when I set my filter to only look at transactions from 01-Apr to 30-Apr, then I should only see I spent $1500.

#### Error Criteria

* Given I have a range of transaction dates, when the fromDate is later than my toDate for my range endpoints, then the operations reports an error outcome, because fromDate should be earlier than toDate.

_____________________________________________________________________________

# TITLE
## SubTitle!

This file is where you will capture details about your 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)).
