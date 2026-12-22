
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerActions } from "../site-actions.js";

// Allow Node.js to load the local JSON dataset.
const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, options) => {
    const url = new URL(input);

    if (url.protocol === "file:") {
        const content = await readFile(url, "utf8");

        return new Response(content, {
            status: 200,
            headers: {
                "Content-Type": "application/json"
            }
        });
    }

    return originalFetch(input, options);
};

// Register CommunityCare's actions for testing.
const actions = new Map();

registerActions({
    register(action) {
        actions.set(action.name, action);
    }
});

// Helper for executing a registered action.
async function execute(name, input = {}) {
    const action = actions.get(name);

    assert.ok(action, `Action not found: ${name}`);

    return action.execute(input);
}

// Verify the evidence attached to each service.
function verifyEvidence(service) {
    assert.ok(service.evidence);

    const evidence = service.evidence;

    assert.equal(
        evidence.sourceType,
        "curated_public_directory"
    );

    assert.equal(evidence.sourceUrl, service.url);
    assert.equal(evidence.pricing.status, "unknown");
    assert.equal(evidence.pricing.amount, null);
    assert.equal(evidence.pricing.slidingFees, "not_verified");
    assert.equal(evidence.pricing.discounts, "not_verified");

    assert.equal(
        evidence.eligibility.status,
        "not_determined"
    );

    assert.equal(
        evidence.insuranceAcceptance.status,
        "not_verified"
    );

    assert.equal(
        evidence.availability.status,
        "not_verified"
    );

    assert.ok(evidence.limitations);
}

// Test 1: All four actions are registered.
test("Registers four community service actions", () => {
    assert.equal(actions.size, 4);
});

// Test 2: Complete directory.
test("Returns all eight community services", async () => {
    const result = await execute("get_community_services");

    assert.equal(result.ok, true);
    assert.equal(result.count, 8);
    assert.equal(result.services.length, 8);
});

// Test 3: Uninsured healthcare search.
test("Finds resources for uninsured visitors", async () => {
    const result = await execute(
        "search_community_services",
        { query: "uninsured" }
    );

    assert.equal(result.ok, true);
    assert.equal(result.count, 2);

    assert.ok(
        result.services.some(service => service.id === "hrsa")
    );
});

// Test 4: Counseling search.
test("Finds mental health counseling resources", async () => {
    const result = await execute(
        "search_community_services",
        { query: "counseling" }
    );

    assert.equal(result.ok, true);

    assert.ok(
        result.services.some(service => service.id === "samhsa")
    );
});

// Test 5: Individual service lookup.
test("Retrieves HRSA by its service ID", async () => {
    const result = await execute(
        "get_service_by_id",
        { id: "hrsa" }
    );

    assert.equal(result.ok, true);
    assert.equal(result.service.id, "hrsa");

    assert.equal(
        result.service.url,
        "https://findahealthcenter.hrsa.gov/"
    );
});

// Test 6: Categories.
test("Returns five service categories", async () => {
    const result = await execute("get_service_categories");

    assert.equal(result.ok, true);
    assert.equal(result.count, 5);
});

// Test 7: Empty search.
test("Rejects an empty search keyword", async () => {
    const result = await execute(
        "search_community_services",
        { query: "" }
    );

    assert.equal(result.ok, false);
});

// Test 8: Invalid service ID.
test("Rejects an unknown service ID", async () => {
    const result = await execute(
        "get_service_by_id",
        { id: "invalid-service" }
    );

    assert.equal(result.ok, false);
});

// Test 9: No matching resources.
test("Returns zero results for an unmatched keyword", async () => {
    const result = await execute(
        "search_community_services",
        { query: "xyz-no-matching-service" }
    );

    assert.equal(result.ok, true);
    assert.equal(result.count, 0);
    assert.deepEqual(result.services, []);
});

// Test 10: Read-only security.
test("All registered actions are read-only", () => {
    for (const action of actions.values()) {
        assert.equal(action.effect, "read");
    }
});

// Test 11: Directory evidence.
test("Every directory service contains evidence metadata", async () => {
    const result = await execute("get_community_services");

    assert.equal(result.ok, true);
    assert.equal(result.services.length, 8);

    for (const service of result.services) {
        verifyEvidence(service);
    }
});

// Test 12: Search evidence.
test("Search results preserve evidence limitations", async () => {
    const result = await execute(
        "search_community_services",
        { query: "uninsured" }
    );

    assert.equal(result.ok, true);
    assert.ok(result.services.length > 0);

    for (const service of result.services) {
        verifyEvidence(service);
    }
});

// Test 13: Individual service evidence.
test("Individual service lookup preserves evidence limitations", async () => {
    const result = await execute(
        "get_service_by_id",
        { id: "hrsa" }
    );

    assert.equal(result.ok, true);
    verifyEvidence(result.service);
});

test("HRSA contains verified general policy evidence", async () => {
    const result = await execute("get_service_by_id", {
        id: "hrsa"
    });

    assert.equal(result.ok, true);

    const service = result.service;

    assert.equal(service.evidence.policyEvidence.status, "verified");
    assert.equal(service.evidence.policyEvidence.count, 1);
    assert.equal(service.verifiedPolicies.length, 1);

    assert.equal(
        service.verifiedPolicies[0].id,
        "hrsa-sliding-fee-policy"
    );
});

test("HRSA policy preserves its official source and scope", async () => {
    const result = await execute("get_service_by_id", {
        id: "hrsa"
    });

    const policy = result.service.verifiedPolicies[0];

    assert.equal(policy.status, "verified");

    assert.equal(
        policy.sourceUrl,
        "https://bphc.hrsa.gov/compliance/compliance-manual/chapter9"
    );

    assert.equal(
        policy.scope,
        "Health centers subject to HRSA Health Center Program requirements"
    );

    assert.equal(policy.facts.length, 3);
    assert.equal(policy.limitations.length, 3);
    assert.equal(policy.verifiedOn, "2026-12-19");
});

test("Verified general policy does not establish individual pricing", async () => {
    const result = await execute("get_service_by_id", {
        id: "hrsa"
    });

    const evidence = result.service.evidence;

    assert.equal(evidence.pricing.generalSlidingFeePolicy, "verified");
    assert.equal(evidence.pricing.status, "unknown");
    assert.equal(evidence.pricing.amount, null);
    assert.equal(evidence.pricing.slidingFees, "not_verified");
    assert.equal(evidence.pricing.discounts, "not_verified");
    assert.equal(evidence.eligibility.status, "not_determined");
    assert.equal(evidence.insuranceAcceptance.status, "not_verified");
    assert.equal(evidence.availability.status, "not_verified");
});

test("Sliding fee searches retrieve verified HRSA policy", async () => {
    const result = await execute("search_community_services", {
        query: "sliding fee"
    });

    assert.equal(result.ok, true);

    const hrsa = result.services.find(
        service => service.id === "hrsa"
    );

    assert.ok(hrsa);
    assert.equal(hrsa.verifiedPolicies.length, 1);
    assert.equal(hrsa.evidence.policyEvidence.status, "verified");
});

test("Uninsured searches preserve HRSA policy evidence", async () => {
    const result = await execute("search_community_services", {
        query: "uninsured"
    });

    assert.equal(result.ok, true);

    const hrsa = result.services.find(
        service => service.id === "hrsa"
    );

    assert.ok(hrsa);
    assert.equal(hrsa.evidence.pricing.generalSlidingFeePolicy, "verified");
    assert.equal(hrsa.evidence.pricing.amount, null);
});

test("Services without verified policies remain unverified", async () => {
    const result = await execute("get_service_by_id", {
        id: "medicaid"
    });

    assert.equal(result.ok, true);
    assert.equal(result.service.verifiedPolicies.length, 0);

    assert.equal(
        result.service.evidence.policyEvidence.status,
        "not_available"
    );

    assert.equal(
        result.service.evidence.pricing.generalSlidingFeePolicy,
        "not_verified"
    );
});

test("Complete directory preserves correct policy evidence", async () => {
    const result = await execute("get_community_services");

    assert.equal(result.ok, true);
    assert.equal(result.count, 8);

    const verifiedServices = result.services.filter(
        service => service.evidence.policyEvidence.status === "verified"
    );

    assert.equal(verifiedServices.length, 1);
    assert.equal(verifiedServices[0].id, "hrsa");

    for (const service of result.services) {
        assert.equal(service.evidence.pricing.amount, null);
        assert.equal(service.evidence.pricing.status, "unknown");
    }
});