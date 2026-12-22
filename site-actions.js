
import { App } from "./script.js";
/**
 * Separates verified general policies from unverified
 * individual pricing, eligibility and availability.
 */
function withEvidence(service) {
    const verifiedPolicies = (service.verifiedPolicies || [])
        .filter(policy => policy.status === "verified");

    const hasSlidingFeePolicy = verifiedPolicies.some(
        policy => policy.id === "hrsa-sliding-fee-policy"
    );

    return {
        ...service,

        verifiedPolicies,

        evidence: {
            sourceType: "curated_public_directory",
            sourceUrl: service.url,

            policyEvidence: {
                status: verifiedPolicies.length > 0
                    ? "verified"
                    : "not_available",

                count: verifiedPolicies.length
            },

            pricing: {
                status: "unknown",
                amount: null,
                slidingFees: "not_verified",
                discounts: "not_verified",

                generalSlidingFeePolicy: hasSlidingFeePolicy
                    ? "verified"
                    : "not_verified"
            },

            eligibility: {
                status: "not_determined"
            },

            insuranceAcceptance: {
                status: "not_verified"
            },

            availability: {
                status: "not_verified"
            },

            limitations:
                "Verified policies describe general program " +
                "requirements within their stated scope. " +
                "They do not establish individual prices, " +
                "discount amounts, eligibility, insurance " +
                "acceptance or current availability. " +
                "Confirm individual details directly with " +
                "the relevant organization."
        }
    };
}
/**
 * Registers CommunityCare AI's public read-only
 * community service tools.
 */
export function registerActions(actions) {

    const page = App.page;

    // Tool 1: Retrieve all community services.
    actions.register({

        name: "get_community_services",

        description:
            "Retrieve the public community services directory. " +
            "Use this when the visitor asks which assistance " +
            "programs and services are available.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {},
            additionalProperties: false
        },

        execute: async () => {

            await page.loadCommunityServices();

            const services = page.getCommunityServices();

            return {
                ok: true,
                count: services.length,
                services: services.map(withEvidence)
            };

        }

    });

    // Tool 2: Search community services.
    actions.register({

        name: "search_community_services",

        description:
            "Search the public community services directory " +
            "using a short general keyword such as uninsured, " +
            "nutrition, counseling, housing or insurance. " +
            "Do not include personal information. " +
            "Results describe public resources, not confirmed " +
            "eligibility, prices or appointment availability.",

        effect: "read",

        inputSchema: {
            type: "object",

            properties: {
                query: {
                    type: "string",
                    description:
                        "A short general service keyword."
                }
            },

            required: ["query"],
            additionalProperties: false
        },

        execute: async ({ query }) => {

            if (typeof query !== "string" || !query.trim()) {

                return {
                    ok: false,
                    reason: "A search keyword is required."
                };

            }

            await page.loadCommunityServices();

            const services =
                page.searchCommunityServices(query.trim());

            return {
            ok: true,
            count: services.length,
            services: services.map(withEvidence)
        };

        }

    });

    // Tool 3: Retrieve a service by its ID.
    actions.register({

        name: "get_service_by_id",

        description:
            "Retrieve details about a specific community " +
            "service using an ID obtained from the directory.",

        effect: "read",

        inputSchema: {
            type: "object",

            properties: {
                id: {
                    type: "string",
                    description: "The service's unique ID."
                }
            },

            required: ["id"],
            additionalProperties: false
        },

        execute: async ({ id }) => {

            await page.loadCommunityServices();

            const service = page.getServiceById(id);

            if (!service) {

                return {
                    ok: false,
                    reason: "Community service not found."
                };

            }

            return {
            ok: true,
            service: withEvidence(service)
        };

        }

    });

    // Tool 4: Retrieve service categories.
    actions.register({

        name: "get_service_categories",

        description:
            "Retrieve all community service categories " +
            "available in the public directory.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {},
            additionalProperties: false
        },

        execute: async () => {

            await page.loadCommunityServices();

            const categories = page.getServiceCategories();

            return {
                ok: true,
                count: categories.length,
                categories
            };

        }

    });

}
