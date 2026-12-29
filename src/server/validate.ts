import type { Result } from "@ubccpsc/210-toolkit/core";
import { Category, Budget, Transaction, Date } from "./model/nomad";
import { INFINITY } from "chart.js/helpers";
import { rawToTransaction  } from "../client/api";

/**
 * A number (not a numeric string) from `min` to `max` inclusive. Provided.
 *
 * @param {unknown} raw the value to check
 * @param {string} name the value's name, used only in the error message
 * @param {number} min the smallest allowed value
 * @param {number} max the largest allowed value
 * @returns {Result<number, string>} the value, or "<name> must be a number" (also for NaN and
 *   infinities) or "<name> must be from <min> to <max>"
 */
export function numberIn(raw: unknown, name: string, min: number, max: number): Result<number, string> {
	if (typeof raw !== "number" || !Number.isFinite(raw)) {
		return { ok: false, error: name + " must be a number" };
	}
	if (raw < min || raw > max) {
		return { ok: false, error: name + " must be from " + min + " to " + max };
	}
	return { ok: true, value: raw };
}

/**
 * A whole number from `min` to `max` inclusive. Provided.
 *
 * @param {unknown} raw the value to check
 * @param {string} name the value's name, used only in the error message
 * @param {number} min the smallest allowed value
 * @param {number} max the largest allowed value
 * @returns {Result<number, string>} the value, numberIn's error, or "<name> must be a whole number"
 */
export function wholeNumberIn(raw: unknown, name: string, min: number, max: number): Result<number, string> {
	const checked = numberIn(raw, name, min, max);
	if (!checked.ok) {
		return checked;
	}
	if (!Number.isInteger(checked.value)) {
		return { ok: false, error: name + " must be a whole number" };
	}
	return checked;
}

// --- shape checking ----------------------------------------------------------

/**
 * Checks that an untrusted value, such as a request body, is a well-formed TideReading.
 *
 * @param {unknown} body the value to check; nothing about its shape is assumed
 * @param {number} maxHeight the station's maximum height, from the manifest
 * @returns {Result<Budget, string>} the reading if body is an object whose category is one of the valid strings; otherwise an error naming the first problem.
 *   Extra fields are ignored.
 */
export function parseTransaction(body: unknown): Result<Transaction, string> {
	return rawToTransaction(body);
}