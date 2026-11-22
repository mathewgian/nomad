import { describe, expect, test, beforeEach, afterEach } from "vitest";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import type { BudgetSeed, BudgetService } from "../src/server/service";
import { transaction, startTestClient, budget, type TestClient } from "../src/server/framework/testClient";
import { writeFile } from "node:fs";
import { join } from "node:path";

// An example endpoint You won't need this until Phase 2,
// so you can comment this out for now if you would like.

// describe("GET /health", () => {
// 	test("reports the service name", async () => {
// 		const service: BudgetService = { name: "test" };
// 		const response = await dispatch(routes, service, "GET", "/health", undefined);
// 		expect(response.status).to.equal(200);
// 		expect(response.body).to.deep.equal({ ok: true, service: "test" });
// 	});

// 	test("an unknown path is a 404 with an error body", async () => {
// 		const service: AppService = { name: "test" };
// 		const response = await dispatch(routes, service, "GET", "/nothing", undefined);
// 		expect(response.status).to.equal(404);
// 		expect(response.body).to.have.property("error").that.is.a("string");
// 	});
// });

function testBudgets(): BudgetSeed[] {
	return [
		budget("school", [
			transaction(
				"school transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
			transaction(
				"school transaction 2",
				{ day: 9, month: 9, year: 2026 },
				"Education",
				100)]),
		budget("work", [
			transaction(
				"work transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
			transaction(
				"work transaction 2",
				{ day: 1, month: 1, year: 2026 },
				"Income",
				2000),
		]),
		budget("empty", []),
	];
}

let client: TestClient;
beforeEach(async () => {
	client = await startTestClient(testBudgets());
});
afterEach(async () => {
	await client.stop();
});

describe("TASK T1: GET /budgets and GET /budgets/:id", () => {
	// The body is a JSON array with one object per budget, in manifest order.
	test("GET /budgets lists each budget's id and title", async () => {
		const response = await client.get("/budgets");
		// const response = await dispatch(routes, BudgetService, "GET", "/budgets", undefined);
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			{ id: "school", title: "Budget school" },
			{ id: "work", title: "Budget work" },
			{ id: "empty", title: "Budget empty" }
		]);
	});

	// The body is a single object: the budget's full manifest entry.
	test("GET /budgets/:id returns the full manifest entry", async () => {
		const response = await client.get("/budgets/school");

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({
			id: "school",
			title: "Budget school",
		});
	});

	test("GET /budgets/:id is a 404 with an error body for an unknown id", async () => {
		const response = await client.get("/budgets/nowhere");

		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("TASK T2: GET /budgets/:id/transactions", () => {
	// The body is a JSON array of transactions, in chronological order.
	test("GET /budgets/:id/transactions returns every transaction", async () => {
		const response = await client.get("/budgets/school/transactions");

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			transaction(
				"school transaction 2",
				{ day: 9, month: 9, year: 2026 },
				"Education",
				100),
			transaction(
				"school transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50)
		]);
	});

	test("returns the second budget's transactions when asked for it", async () => {
		const response = await client.get("/budgets/work/transactions");

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			transaction(
				"work transaction 2",
				{ day: 1, month: 1, year: 2026 },
				"Income",
				2000),
			transaction(
				"work transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
		]);
	});

	test("a budget with no transactions is an empty 200", async () => {
		const response = await client.get("/budgets/empty/transactions"); // see FRAMEWORK.md showing second budget is work, deleted todo

		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([]);
	});

	test("an unknown budget is a 404", async () => {
		const response = await client.get("/budgets/nowhere/transactions"); // see FRAMEWORK.md showing second station is work, deleted todo

		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("TASK T3: POST /budgets/:id/transactions", () => {
	// A test that checks a status code and a test that checks the station
	// afterwards through GET are different tests.
	// test("a well-formed later transaction is a 201 carrying the transaction", async () => {
	// 	const response = await client.post("/budgets/work/transactions", {
	// 		day: 6,
	// 		hour: 12,
	// 		height: 1.5,
	// 		phase: "first-quarter",
	// 	});

	// 	// const {status, body} = ... // duplicate transactions check

	// 	expect(response.status).to.equal(201);
	// 	expect(response.body).to.deep.equal({
	// 		ok: true,
	// 		value: { day: 6, hour: 12, height: 1.5, phase: "first-quarter" },
	// 	});
	// });

	test("a well-formed later transaction is a 201 carrying the transaction", async () => {
		const response = await client.post("/budgets/empty/transactions", transaction("test", { day: 1, month: 1, year: 1 }, "Income", 2000));

		// const {status, body} = ... // duplicate transactions check

		expect(response.status).to.equal(201);
		expect(response.body).to.deep.equal(transaction("test", { day: 1, month: 1, year: 1 }, "Income", 2000));
	});

	test("each kind of malformed body is a 400 (one test per kind - not an object)", async () => {
		const response = await client.post("/budgets/work/transactions", "bad body");

		// const {status, body} = ...

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("each kind of malformed body is a 400 (one test per kind - malformed field)", async () => {
		expect(() => client.post("/budgets/empty/transactions", transaction("test", { day: 1, month: 1, year: -500 }, "Income", 2000))).to.throw("invalid transaction");
	});

	test("each kind of malformed body is a 400 (one test per kind - malformed field v2)", async () => {
		const response = await client.post("/budgets/empty/transactions", {
			name: "invalid date",
			date: { day: -1, month: 1, year: 2000 },
			category: "Restaurants",
			amount: 50
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("each kind of malformed body is a 400 (one test per kind - malformed field v3)", async () => {
		const response = await client.post("/budgets/empty/transactions", {
			name: "invalid date",
			date: { day: 1, month: 1, year: 2000 },
			category: "Nowhere",
			amount: 50
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("each kind of malformed body is a 400 (one test per kind - malformed field v4)", async () => {
		const response = await client.post("/budgets/empty/transactions", {
			name: "invalid date",
			date: { day: 1, month: 1, year: 2000 },
			category: "Nowhere",
			amount: 50
		});

		expect(response.status).to.equal(400);
		expect(response.body).to.have.property("error").that.is.a("string");
	});

	test("the budget is unchanged after a 400", async () => {
		const response = await client.post("/budgets/work/transactions", { body: "malformed" });

		const postresponse = await client.get("/budgets/work/transactions");

		expect(postresponse.status).to.equal(200);
		expect(postresponse.body).to.deep.equal([
			transaction(
				"work transaction 2",
				{ day: 1, month: 1, year: 2026 },
				"Income",
				2000),
			transaction(
				"work transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
		]);
	});

	test("a missing transaction is a 404", async () => {
		const response = await client.post("/budgets/nowhere/transactions", {
			body: "malformed"
		});

		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("TASK T2: transactions survive a restart", () => {
	// Each test is a sequence: record, restart, observe. This one is written
	// for you; it fails until postTransaction saves the station and loadStation
	// reads it back.
	test("a recorded transaction is still there after client.restart()", async () => {
		const next = transaction("test", { day: 1, month: 1, year: 1 }, "Income", 2000);
		const posted = await client.post("/budgets/school/transactions", next);
		expect(posted.status).to.equal(201);

		await client.restart();

		const response = await client.get("/budgets/school/transactions");
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			next,
			transaction(
				"school transaction 2",
				{ day: 9, month: 9, year: 2026 },
				"Education",
				100),
			transaction(
				"school transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
		]);
	});

	test("an out-of-order or malformed entry in the file does not get into the station", async () => {
		const next = { bad: "body" };
		const posted = await client.post("/budgets/work/transactions", next);
		expect(posted.status).to.equal(400);

		await client.restart();

		const response = await client.get("/budgets/work/transactions");
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			transaction(
				"work transaction 2",
				{ day: 1, month: 1, year: 2026 },
				"Income",
				2000),
			transaction(
				"work transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
		]);
	});

	test("valid, then invalid, then valid, both valid transactions should post", async () => {
		const next = transaction("test", { day: 1, month: 1, year: 1 }, "Income", 2000);
		const posted = await client.post("/budgets/work/transactions", next);
		expect(posted.status).to.equal(201);

		const next2 = { bad: "body" };
		const posted2 = await client.post("/budgets/work/transactions", next2);
		expect(posted2.status).to.equal(400);

		const next3 = transaction("test2", { day: 30, month: 10, year: 2026 }, "Restaurants", 20);
		const posted3 = await client.post("/budgets/work/transactions", next3);
		expect(posted3.status).to.equal(201);

		await client.restart();

		const response = await client.get("/budgets/work/transactions");
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal([
			next,
			transaction(
				"work transaction 2",
				{ day: 1, month: 1, year: 2026 },
				"Income",
				2000),
			transaction(
				"work transaction 1",
				{ day: 28, month: 10, year: 2026 },
				"Restaurants",
				50),
			next3,
		]);
	});

});