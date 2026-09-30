# NOMAD
## An on the go budgeting app

- Spreadsheet designed for budgeting with one hand
- Automatically see how your spending habits compared with recommended guidelines
- Visualize your financial health in real time

## User Interview

### Story 1: See how much I have spent in a category compared to official recommended guidelines

#### Statement

> As a student, I want to see how much I have spent in a specific category like restaurants, groceries, transportation, etc., compared to the recommended guidelines by the Government or some financial institution, so that I know what types of expenses to cut back on.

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

### Story 3: I want to visualize (...)

#### Statement

> As a mobile user, I want to add individual transactions to the spreadsheet through a big button on the right side that asks me to enter the transaction name, transaction date, and transaction amount.  If I run out of rows, the application will automatically expand the category to include the new transaction.

#### Success Criteria

* Given I have enough space to add 10 transactions to a category on the spreadsheet, if I use up all 10 rows and I want to add another transaction, another row space will appear to accomodate that 11th transaction.

#### Error Criteria

* Given I add a new transaction, when I accidentally leave one of the categories empty, like transaction name, date, or amount, then the operation reports an error outcome, because all categories are required to be completed to make a valid transaction.

_____________________________________________________________________________

# TITLE
## SubTitle!

This file is where you will capture details about your 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)).
