
import {
    registerActions as registerLocalActions
} from "../site-actions.js";

/**
 * Public read-only actions shared with HealthConnect AI.
 */
const ALLOWED_CALLERS = [
    "https://healthconnect-agentic.netlify.app"
];

const SHARED_ACTIONS = new Set([
    "get_community_services",
    "search_community_services",
    "get_service_by_id",
    "get_service_categories"
]);

/**
 * Registers approved public actions with the remote bridge.
 */
export function registerActions(actions) {

    registerLocalActions({

        register(action) {

            // Only explicitly approved read-only actions.
            if (
                action.effect !== "read" ||
                !SHARED_ACTIONS.has(action.name)
            ) {
                return;
            }

            actions.register({
                ...action,
                availability: "bridge",
                callerOrigins: [...ALLOWED_CALLERS]
            });

        }

    });

}
