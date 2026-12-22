
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
    registerActions as registerBridgeActions
} from "../bridge/bridge-actions.js";

import {
    registerActions as registerLocalActions
} from "../site-actions.js";

const EXPECTED_ACTIONS = [
    "get_community_services",
    "search_community_services",
    "get_service_by_id",
    "get_service_categories"
];

const AUTHORIZED_ORIGIN = "https://healthconnect-agentic.netlify.app";

// Collect registered actions for inspection.
function collectActions(register) {

    const actions = new Map();

    register({
        register(action) {
            assert.ok(
                !actions.has(action.name),
                `Duplicate action: ${action.name}`
            );

            actions.set(action.name, action);
        }
    });

    return actions;
}

const bridgeActions = collectActions(registerBridgeActions);
const localActions = collectActions(registerLocalActions);

// Test 1: Number of shared actions.
test("Bridge exposes exactly four actions", () => {

    assert.equal(bridgeActions.size, 4);

});

// Test 2: Explicit action allowlist.
test("Bridge exposes only approved actions", () => {

    assert.deepEqual(
        [...bridgeActions.keys()].sort(),
        [...EXPECTED_ACTIONS].sort()
    );

});

// Test 3: Read-only capabilities.
test("Every shared action is read-only", () => {

    for (const action of bridgeActions.values()) {
        assert.equal(action.effect, "read");
    }

});

// Test 4: Bridge availability.
test("Shared actions are explicitly marked as bridge actions", () => {

    for (const action of bridgeActions.values()) {
        assert.equal(action.availability, "bridge");
    }

});

// Test 5: Authorized caller configuration.
test("Only the HealthConnect origin is authorized", () => {

    for (const action of bridgeActions.values()) {

        assert.deepEqual(
            action.callerOrigins,
            [AUTHORIZED_ORIGIN]
        );

    }

});

// Test 6: No wildcard permissions.
test("Bridge does not grant wildcard origin access", () => {

    for (const action of bridgeActions.values()) {

        assert.ok(
            !action.callerOrigins.includes("*")
        );

    }

});

// Test 7: Unauthorized origins are not allowlisted.
test("Unapproved origins are absent from caller permissions", () => {

    const unauthorizedOrigins = [
        "http://localhost:8080",
        "http://localhost:8082",
        "http://127.0.0.1:8081",
        "https://example.com",
        "http://localhost:8081.example.com",
        "null"
    ];

    for (const action of bridgeActions.values()) {

        for (const origin of unauthorizedOrigins) {

            assert.ok(
                !action.callerOrigins.includes(origin),
                `Unexpected authorized origin: ${origin}`
            );

        }

    }

});

// Test 8: Shared actions reuse local implementations.
test("Bridge preserves the original action handlers", () => {

    for (const [name, action] of bridgeActions) {

        const localAction = localActions.get(name);

        assert.ok(localAction);

        assert.equal(
            typeof action.execute,
            "function"
        );

        assert.equal(
            action.description,
            localAction.description
        );

        assert.deepEqual(
            action.inputSchema,
            localAction.inputSchema
        );

    }

});

// Test 9: Local actions remain unaffected.
test("Bridge registration does not modify local permissions", () => {

    for (const action of localActions.values()) {

        assert.notEqual(
            action.availability,
            "bridge"
        );

        assert.equal(
            action.callerOrigins,
            undefined
        );

    }

});

// Test 10: Independent permission arrays.
test("Shared actions have independent caller permission arrays", () => {

    const actions = [...bridgeActions.values()];

    for (let i = 0; i < actions.length; i++) {

        for (let j = i + 1; j < actions.length; j++) {

            assert.notEqual(
                actions[i].callerOrigins,
                actions[j].callerOrigins
            );

        }

    }

});

// Test 11: Bridge manifest network configuration.
test("Bridge manifest identifies the CommunityCare network", async () => {

    const manifest = JSON.parse(
        await readFile(
            new URL(
                "../bridge/agent-manifest.json",
                import.meta.url
            ),
            "utf8"
        )
    );

    assert.equal(manifest.networks.length, 1);

    assert.equal(
        manifest.networks[0].name,
        "communitycare"
    );

});

// Test 12: Bridge manifest action module.
test("Bridge manifest references the approved action module", async () => {

    const manifest = JSON.parse(
        await readFile(
            new URL(
                "../bridge/agent-manifest.json",
                import.meta.url
            ),
            "utf8"
        )
    );

    assert.equal(manifest.actions.version, 1);

    assert.equal(
        manifest.actions.module,
        "./bridge-actions.js"
    );

});
