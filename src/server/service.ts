import { access, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Budget, chronological, type Transaction } from "./model/nomad"
import { readJsonFile } from "./persistence";
import { parseTransaction } from "./validate";

/**
 * One file entry in the manifest (`data/file.json`).
 */
export type BudgetInfo = {
	id: string;
	title: string;
};

/**
 * What a app starts from: its manifest entry
 */
export type BudgetSeed = {
	info: BudgetInfo;
	transactions: Transaction[];
};

/**
 * One app entry as the service holds it: its manifest entry and its app entry.
 */
export type BudgetEntry = {
	info: BudgetInfo;
	budget: Budget;
};

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type BudgetService = {
	entries: BudgetEntry[];
	persistDir: string; // path regenerates each time
};

/**
 * The station with this id, or undefined when there is none.
 *
 * @param {BudgetService} service the service to search
 * @param {string} id the station id
 * @returns {BudgetEntry | undefined} the matching entry, or undefined
 */
export function findEntry(service: BudgetService, id: string): BudgetEntry | undefined {
	return service.entries.find((entry: BudgetEntry): boolean => entry.info.id === id);
}

/**
 * Where a station's recorded readings are persisted.
 *
 * @param {BudgetService} service the service whose persistDir is used
 * @param {string} id the station id; not checked
 * @returns {string} `<persistDir>/<id>.json`; the file may not exist yet
 */
export function persistFile(service: BudgetService, id: string): string {
	return join(service.persistDir, id + ".json");
}

// /**
//  * Whether anything exists at `path`.
//  *
//  * @param {string} path the path to check
//  * @returns {Promise<boolean>} true if a file or directory is there; false otherwise, including
//  *   if access is denied; never rejects
//  */
// async function fileExists(path: string): Promise<boolean> {
// 	try {
// 		await access(path);
// 		return true;
// 	} catch {
// 		return false;
// 	}
// }

/**
 * Records `transactions` into `file` in chronological order, skipping any that `record`
 * refuses, such as a duplicate.
 *
 * @param {Budget} station the station to record into; normally empty
 * @param {Transaction[]} transactions the transactions, in any order; not modified
 * @returns {void}
 */
function seedBudget(file: Budget, transactions: Transaction[]): void {
	for (const transaction of chronological(transactions)) {
		file.addTransaction(transaction);
	}
}

/**
 * Builds one app file: from its persisted file through `loadFile` (T2 of Lab 4), if the
 * file exists and loads, otherwise from its seed readings.
 *
 * @param {BudgetSeed} seed the station's manifest entry and seed readings
 * @param {string} file the path of the station's persisted file, which may not exist
 * @returns {Promise<BudgetEntry>} the entry; a file that loads 0 readings leaves the station
 *   empty. Rejects only if loadFile throws or rejects.
 */
// async function buildBudget(seed: BudgetSeed, file: string): Promise<BudgetEntry> {
// 	const budget = new Budget();
// 	if (await fileExists(file)) {
// 		const loaded = await readJsonFile(file);
// 		if (loaded.ok) {
// 			return { info: seed.info, budget: budget };
// 		}
// 	}
// 	seedBudget(budget, seed.transactions);
// 	return { info: seed.info, budget: budget };
// }

async function buildBudget(seed: BudgetSeed, file: string): Promise<BudgetEntry> {
	const budget = new Budget();
	const loaded = await readJsonFile(file);

	if (loaded.ok && typeof loaded.value === "object" && loaded.value !== null) {
		const saved = loaded.value as Record<string, unknown>;
		const lists = [saved.income, saved.expenses, saved.savings];

		if (lists.every(Array.isArray)) {
			const rawTransactions = lists.flatMap((list) => list as unknown[]);
			const transactions: Transaction[] = [];

			for (const value of rawTransactions) {
				const parsed = parseTransaction(value);
				if (!parsed.ok) {
					break;
				}
				transactions.push(parsed.value);
			}

			if (transactions.length === rawTransactions.length) {
				seedBudget(budget, transactions);
				return { info: seed.info, budget };
			}
		}
	}

	seedBudget(budget, seed.transactions);
	return { info: seed.info, budget };
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(seeds: BudgetSeed[], persistDir: string): Promise<BudgetService> {
	// await Promise.resolve(); // in Phase 2, load saved state here
	await mkdir(persistDir, { recursive: true });
	const building: Promise<BudgetEntry>[] = []
	for (const seed of seeds) {
		const file = join(persistDir, seed.info.id + ".json");
		building.push(buildBudget(seed, file));
	}
	const files = await Promise.all(building);
	return { entries: files, persistDir: persistDir };
}