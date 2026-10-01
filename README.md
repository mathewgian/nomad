# NOMAD
## An on the go budgeting app

- Budgeting spreadsheet designed for one hand
- Automatically see how your spending habits compared with recommended guidelines
- Visualize your financial health in real time

## User Interview

### Story 1: See how much I have spent in a category compared to official recommended guidelines

#### Statement

> As a student, I want to see how much I have spent in a specific category like restaurants, groceries, transportation, etc., compared to the recommended guidelines by the Government or reputed financial institution, so that I know what types of expenses to cut back on.

#### Success Criteria

* Given I spend $500 on restaurants, $100 on groceries, $100 on transportation, $10 on healthcare, $50 on household expenses, $50 on personal expenses, and $500 on entertainment expenses, when I ask which components am I overspending on, then I get the entertainment category per the 50/30/20 rule by Wealthsimple.

#### Error Criteria

* Given I add a $2000 paycheck to my income from $0, when I ask the app to add $2000 accidentally as -$2000, then the operation reports an error outcome, because you cannot add a negative monthly income.

### Story 2: I want the number of rows I need to add all my transactions under a category to add on their own, I do not want to add rows manually like on a spreadsheet

#### Statement

> As a mobile user, I want to add individual transactions to the spreadsheet through a big button on the right side that asks me to enter the transaction name, transaction date, and transaction amount.  If I run out of rows, the application will automatically expand the category to include the new transaction.

#### Success Criteria

* Given I have enough space to add 10 transactions to a category on the spreadsheet, if I use up all 10 rows and I want to add another transaction, another row space will appear to accomodate that 11th transaction.

#### Error Criteria

* Given I add a new transaction, when I accidentally leave one of the categories empty, like transaction name, date, or amount, then the operation reports an error outcome, because all categories are required to be completed to make a valid transaction.

### Story 3: I want to visualize my spending habits on a donut chart that can be compared to a pie chart of a model recommended by a reputed financial institution

#### Statement

> As a learner in financial wellness, I want to visualize how my spending compares to recommended guidelines by reputed financial institutions in an intuitive, clear way like a donut or pie chart so I know how I stack up without looking at numbers.

#### Success Criteria

* Given I have $2000 which I entered in income, when I spend it and add to the spreadsheet $500 on restaurants, $100 on groceries, $100 on transportation, $10 on healthcare, $50 on household expenses, $50 on personal expenses, and $500 on entertainment expenses, I should see a donut chart with roughly 1/3 cash balance representing the $690 cash balance left over, and different colours representing my spending on each of those categories.

#### Error Criteria

* Given I have a donut chart with my spending categories, when I try to set the colour of one of my spending categories the same as another spending category, then the operations reports an error outcome, because all categories should be different colours.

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
