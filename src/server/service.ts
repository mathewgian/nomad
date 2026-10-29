import { access, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chronological, makeAppFile, type Budget, type AppFile } from "../nomad"

/**
 * One file entry in the manifest (`data/file.json`).
 */
export type FileInfo = {
	id: string;
	title: string;
};

/**
 * What a app starts from: its manifest entry
 */
export type FileSeed = {
	info: FileInfo;
	budgets: Budget[];
};

/**
 * One app entry as the service holds it: its manifest entry and its app entry.
 */
export type FileEntry = {
	info: FileInfo;
	file: AppFile;
};

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type FileService = {
	entries: FileEntry[];
	persistDir: string; // path regenerates each time
};

/**
 * The station with this id, or undefined when there is none.
 *
 * @param {FileService} service the service to search
 * @param {string} id the station id
 * @returns {FileEntry | undefined} the matching entry, or undefined
 */
export function findEntry(service: FileService, id: string): FileEntry | undefined {
	return service.entries.find((entry: FileEntry): boolean => entry.info.id === id);
}

/**
 * Where a station's recorded readings are persisted.
 *
 * @param {FileService} service the service whose persistDir is used
 * @param {string} id the station id; not checked
 * @returns {string} `<persistDir>/<id>.json`; the file may not exist yet
 */
export function persistFile(service: FileService, id: string): string {
	return join(service.persistDir, id + ".json");
}

/**
 * Whether anything exists at `path`.
 *
 * @param {string} path the path to check
 * @returns {Promise<boolean>} true if a file or directory is there; false otherwise, including
 *   if access is denied; never rejects
 */
async function fileExists(path: string): Promise<boolean> {
	try {
		await access(path);
		return true;
	} catch {
		return false;
	}
}

/**
 * Records `budgets` into `file` in chronological order, skipping any that `record`
 * refuses, such as a duplicate.
 *
 * @param {AppFile} station the station to record into; normally empty
 * @param {Budget[]} readings the readings, in any order; not modified
 * @returns {void}
 */
function seedFile(file: AppFile, budgets: Budget[]): void {
	for (const reading of chronological(budgets)) {
		file.record(reading);
	}
}

/**
 * Builds one app file: from its persisted file through `loadFile` (T2 of Lab 4), if the
 * file exists and loads, otherwise from its seed readings.
 *
 * @param {FileSeed} seed the station's manifest entry and seed readings
 * @param {string} file the path of the station's persisted file, which may not exist
 * @returns {Promise<FileEntry>} the entry; a file that loads 0 readings leaves the station
 *   empty. Rejects only if loadFile throws or rejects.
 */
async function buildFile(seed: FileSeed, file: string): Promise<FileEntry> {
	const appFile = makeAppFile();
	if (await fileExists(file)) {
		const loaded = await loadFile(file, appFile);
		if (loaded.ok) {
			return { info: seed.info, file: appFile };
		}
	}
	seedFile(appFile, seed.budgets);
	return { info: seed.info, file: appFile };
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(seeds: FileSeed[], persistDir: string): Promise<FileService> {
	// await Promise.resolve(); // in Phase 2, load saved state here
	await mkdir(persistDir, { recursive: true });
	const building: Promise<FileEntry>[] = []
	for (const seed of seeds) {
		const file = join(persistDir, seed.info.id + ".json");
		building.push(buildFile(seed, file));
	}
	const files = await Promise.all(building);
	return { entries: files, persistDir: persistDir };
}