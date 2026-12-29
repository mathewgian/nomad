import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Transaction, type Category, type Date } from "./model/nomad";
import type { BudgetInfo, BudgetSeed } from "./service";

/**
 * NOTE: You will not need to modify this file.
 *
 * Loads the lab's dataset: `budgets.json` plus one CSV per budget, with the
 * `day,hour,height,phase` columns of Labs 1 and 2. The files are trusted, so
 * nothing is validated.
 */

/**
 * Parses one CSV line into a reading. Nothing is checked.
 *
 * @param {string} line a `day,hour,height,phase` line, such as "1,0,2.40,new"
 * @returns {Transaction} the reading; a field that is not a number becomes NaN
 */
function parseRow(line: string): Transaction {
	const [name, dateText, category, amount] = line.split(",");

    const [day, month, year] = dateText.split("/").map(Number);

	return new Transaction(
        String(name), 
        { day, month, year }, 
        category as Category, 
        Number(amount) 
    );
}

/**
 * Reads one budget's month of readings from its CSV.
 *
 * @param {string} file the CSV to read; its first line is a header
 * @returns {Promise<TideReading[]>} one reading per line after the header, in file order;
 *   rejects if the file cannot be read
 */
export async function loadReadingsCsv(file: string): Promise<Transaction[]> {
	const text = await readFile(file, "utf8");
	const lines = text.trim().split("\n");
	const rows = lines.slice(1); // the first line is the header
	return rows.map(parseRow);
}

/**
 * Reads the manifest and every budget's CSV from `dir`.
 *
 * @param {string} dir the directory holding `budgets.json` and one `<id>.csv` per budget
 * @returns {Promise<BudgetSeed[]>} one seed per manifest entry, in manifest order; rejects if a
 *   file cannot be read or `budgets.json` has no `budgets` array
 */
export async function loadDataset(dir: string): Promise<BudgetSeed[]> {
	const manifest = JSON.parse(await readFile(join(dir, "budgets.json"), "utf8")) as { budgets: BudgetInfo[] };
	return Promise.all(
		manifest.budgets.map(async (info: BudgetInfo): Promise<BudgetSeed> => {
			return { info: info, transactions: await loadReadingsCsv(join(dir, info.id + ".csv")) };
		}),
	);
}