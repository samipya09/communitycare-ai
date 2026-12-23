
# CommunityCare AI

### Connecting people with accessible healthcare and community support through the open agentic web.

CommunityCare AI is an open-source, browser-based multi-agent platform that helps users discover affordable healthcare, health coverage, mental health resources, nutrition assistance, and community support programs.

Developed for the **Open Agentic Web Challenge**, CommunityCare AI demonstrates how independent websites can publish interoperable agent networks, expose grounded public information, and collaborate through consent-based cross-site communication.

## Live Demonstration

| Website | Live Application | Source Code |
|---|---|---|
| CommunityCare AI | [Launch Website](https://communitycare-agentic.netlify.app/) | [GitHub](https://github.com/samipya09/communitycare-ai) |
| HealthConnect AI | [Launch Website](https://healthconnect-agentic.netlify.app/) | [GitHub](https://github.com/samipya09/healthconnect-ai) |

Both websites are independently deployed over HTTPS using Netlify.

### Quick Start for Reviewers

1. Open CommunityCare AI to explore the public community resource directory.
2. Configure a supported inference provider and your own API key to use the AI assistant.
3. Ask "Where can someone without health insurance find affordable healthcare?"
4. To demonstrate cross-site interoperability, open HealthConnect AI and ask the same question.
5. Approve the partner consent request and observe CommunityCare agents executing within the caller's browser runtime.

The public service directory remains accessible without an API key.

## Key Features

- Browser-based multi-agent AI assistant
- Searchable and filterable public service directory
- Three specialized AI agents
- Four structured, read-only website actions
- Evidence-grounded healthcare access guidance
- Verified HRSA sliding fee discount policy information
- Consent-based interoperability with HealthConnect AI
- Bring Your Own Key (BYOK) inference
- Origin-restricted cross-site action sharing
- Responsive desktop and mobile interface
- Automated action and bridge tests

## Agent Architecture

CommunityCare AI uses a declarative Neuro SAN agent network.

```mermaid
flowchart TD
    U[Visitor] --> C[CommunityCare Coordinator]
    C --> S[Service Finder Agent]
    C --> A[Access Guidance Agent]
    S --> T[Read-Only Website Actions]
    A --> T
    T --> D[Public Community Services Dataset]
    D --> T
    T --> S
    T --> A
```

### CommunityCare Coordinator

Interprets visitor requests, delegates tasks to appropriate specialists, and combines their findings into accessible responses.

### Service Finder Agent

Searches the public service directory and retrieves relevant organizations, programs, descriptions, categories, and official links.

### Access Guidance Agent

Explains healthcare access, insurance options, public assistance programs, verified policies, and relevant eligibility limitations.

## Public Service Directory

The directory currently contains eight public resources across five service categories.

| Resource | Category |
|---|---|
| HRSA Find a Health Center | Affordable Healthcare |
| Medicaid | Health Coverage |
| Health Insurance Marketplace | Health Coverage |
| FindTreatment.gov | Mental Health Support |
| 988 Suicide & Crisis Lifeline | Mental Health Support |
| SNAP | Nutrition Assistance |
| WIC | Nutrition Assistance |
| 211 Community Services | Community Assistance |

The directory provides curated public descriptions and official links. It does not retrieve live appointment availability, individual eligibility decisions, or clinic-specific prices.

## Evidence-Grounded Information

CommunityCare AI separates verified public policy information from unknown individual circumstances.

Its structured evidence model distinguishes:

- Verified policy facts
- Official source URLs
- Policy applicability and scope
- Individual pricing limitations
- Eligibility limitations
- Insurance acceptance limitations
- Service availability limitations

For example, the HRSA resource contains verified information about the Sliding Fee Discount Program applicable to health centers subject to HRSA Health Center Program requirements.

Official reference:

https://bphc.hrsa.gov/compliance/compliance-manual/chapter9

The assistant does not guarantee individual discounts, free healthcare, insurance acceptance, or eligibility.

## Website Actions

The agent network uses four read-only actions.

| Action | Purpose |
|---|---|
| `get_community_services` | Retrieve the complete public directory |
| `search_community_services` | Search services using general keywords |
| `get_service_by_id` | Retrieve a specific directory entry |
| `get_service_categories` | Retrieve available service categories |

The website interface and agent actions use the same underlying public dataset and application logic.

## Open Agentic Web Interoperability

CommunityCare AI publishes its agent network through standard web-accessible artifacts.

- `agent-manifest.json`
- `communitycare.network.json`
- `links.json`
- `.well-known/nsdeploy.json`
- `.well-known/nsdeploy-agent.json`
- `bridge/action-bridge.html`
- `bridge/agent-manifest.json`

These artifacts allow compatible agentic websites to discover and execute the published network.

### Collaboration with HealthConnect AI

CommunityCare AI serves as an independent partner network for HealthConnect AI, a healthcare education and resource navigation platform.

```mermaid
sequenceDiagram
    participant U as Visitor
    participant H as HealthConnect AI
    participant C as CommunityCare Network
    participant B as CommunityCare Bridge

    U->>H: Request community assistance
    H->>U: Request partner consent
    U->>H: Allow
    H->>C: Fetch published network
    Note over H,C: Network executes in caller's browser
    C->>B: Request public read-only data
    B-->>C: Structured service evidence
    C-->>H: Grounded resource guidance
    H-->>U: Combined response
```

The collaboration demonstrates:

- Independent website origins
- Public agent network discovery
- Explicit visitor consent
- Caller-side network execution
- Caller-controlled inference credentials
- Origin-restricted public actions
- Minimal partner request context
- Source-grounded response composition

CommunityCare AI does not currently initiate outgoing partner calls.

### Production Interoperability

| Component | Production Configuration |
|---|---|
| CommunityCare origin | `https://communitycare-agentic.netlify.app` |
| Authorized caller | `https://healthconnect-agentic.netlify.app` |
| Published network | `https://communitycare-agentic.netlify.app/communitycare` |
| Shared website actions | Four read-only actions |
| Execution environment | Caller's browser runtime |
| Inference configuration | Caller's selected provider and credentials |
| Authorization | Explicit visitor consent and approved caller origin |

CommunityCare exposes public resource discovery actions through an origin-restricted action bridge.

The partner network executes within HealthConnect's browser runtime using the caller's inference configuration. CommunityCare does not require a separate inference credential for partner execution.

Production collaboration is currently one-way, from HealthConnect AI to CommunityCare AI.

## Privacy and Safety

CommunityCare AI is designed around limited, public-data access.

- Website actions are read-only.
- Cross-site actions are restricted to approved caller origins.
- Partner networks execute using the caller's inference configuration.
- API credentials are not intentionally transferred to partner website origins.
- Chat history and private context are not automatically forwarded with partner requests.
- Agents are instructed not to request or share sensitive personal information.

AI-generated responses remain probabilistic. Prompt-based safeguards cannot guarantee that every response or generated request will be free of errors or sensitive information.

Visitors should not enter medical records, financial records, insurance identifiers, passwords, or other sensitive personal information.

Inference providers may process submitted prompts according to their own privacy policies.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Responsive interface |
| JavaScript ES Modules | Application logic |
| JSON | Public service datasets |
| HOCON | Declarative agent network |
| JSON Schema | Structured action inputs |
| Neuro SAN | Multi-agent network architecture |
| nsDeploy Runtime | Browser-based agent execution |
| Node.js | Local development and automated testing |
| BYOK | Configurable inference provider |

## Project Structure

```text
CommunityCare-AI/
├── .well-known/
├── bridge/
│   ├── action-bridge.html
│   ├── agent-manifest.json
│   └── bridge-actions.js
├── data/
│   └── community-services.json
├── runtime/
├── tests/
│   ├── bridge-actions.test.mjs
│   └── site-actions.test.mjs
├── agent-manifest.json
├── agent-mcp.json
├── assistant.css
├── communitycare.hocon
├── communitycare.network.json
├── favicon.svg
├── index.html
├── links.json
├── script.js
├── site-actions.js
├── site.js
├── styles.css
├── LICENSE
└── README.md
```

## Local Development

### Prerequisites

- Node.js
- Git
- A modern web browser
- The upstream agentic-web development tools
- A compatible inference provider for real AI execution

### Obtain the Development Tools

```bash
git clone https://github.com/cognizant-ai-labs/agentic-web.git
```

### Start the Website

From the CommunityCare AI project directory, run:

```bash
node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8082 --open-as 127.0.0.1
```

Open:

http://127.0.0.1:8082/


### Local and Production Configuration

The project and upstream reference repository are assumed to be located in sibling directories.

The current action bridge authorizes the production HealthConnect AI origin:

https://healthconnect-agentic.netlify.app

Local directory browsing and independent agent execution remain available.

For fully local cross-site testing, developers must update the authorized bridge caller origin, CORS configuration, and HealthConnect partner network configuration.

Production origin restrictions should remain unchanged in the publicly deployed repositories.


### Configure AI Inference

Open the assistant's inference settings and configure a compatible provider, model, and personal API credential.

Gemini BYOK was used during development and testing.

Never place API credentials in source files or commit them to Git.

## Build and Validation

Generate the resolved agent network:

```bash
node ../agentic-web/skills/agentify-website/scripts/build_network.mjs communitycare.hocon --manifest agent-manifest.json
```

Validate the generated artifacts:

```bash
node ../agentic-web/skills/agentify-website/scripts/build_network.mjs communitycare.hocon --manifest agent-manifest.json --check
```

## Automated Testing

Run the automated test suite:

```bash
node --test tests/*.test.mjs
```

Test coverage includes:

- Website action registration
- Read-only action enforcement
- Directory retrieval
- Keyword search
- Category retrieval
- Invalid input handling
- Structured evidence preservation
- Verified HRSA policy information
- Unknown individual pricing and eligibility
- Cross-site bridge action registration
- Caller origin restrictions

Live AI behavior is evaluated separately because model-generated responses are not deterministic.

### Validation Results

| Validation Area | Result |
|---|---|
| Website action tests | 20/20 passed |
| Action bridge tests | 12/12 passed |
| Total CommunityCare automated tests | 32/32 passed |
| Combined two-site automated tests | 58/58 passed |
| Network artifact validation | Passed |
| Production partner discovery | Passed |
| Approved caller origin enforcement | Passed |
| Production cross-site execution | Passed |
| Privacy-preserving partner requests | Passed in observed tests |

Production browser testing confirmed that CommunityCare agents can execute within HealthConnect's browser runtime and retrieve structured public service information through authorized read-only actions.

Consent rejection prevented the requested partner execution.

These results represent observed test behavior rather than a formal security or privacy certification.


## Example Questions

- What community services are available?
- Where can I find healthcare without insurance?
- How do sliding fee discounts work at applicable health centers?
- Where can I find mental health support?
- What food assistance programs are available?
- Can you determine whether I qualify for Medicaid?

## Current Limitations

- The directory contains a limited collection of United States public resources.
- External service availability is not checked in real time.
- Individual eligibility and pricing cannot be determined.
- AI responses may contain errors or omit relevant information.
- Inference availability depends on the configured provider.
- The static deployment does not expose a public MCP server.
- Live AI inference requires a supported provider credential.
- Transient inference-provider errors and variable response latency may occur.
- AI responses may occasionally omit policy citations or relevant limitations.
- Prompt-based privacy safeguards do not guarantee deterministic protection of sensitive information.
- Local execution traces may retain submitted messages.
- Cross-site collaboration is currently one-way, from HealthConnect AI to CommunityCare AI.

## Medical Disclaimer

CommunityCare AI is an educational and public resource navigation platform.

It is not a healthcare provider, insurance agency, government benefits administrator, or emergency service.

It does not provide medical diagnoses, prescriptions, individualized treatment plans, eligibility determinations, appointment bookings, or application submissions.

For medical emergencies, contact local emergency services immediately.

## Open Agentic Web Challenge

CommunityCare AI was developed as part of a two-site demonstration exploring interoperable, browser-executed agent networks based on the Worldwide Agentic Web MVP Profile.

The project demonstrates how independently published websites can collaborate while retaining separate data sources, agent responsibilities, and trust boundaries.

## Acknowledgments

This project uses the open-source agentic-web development tools and browser runtime from Cognizant AI Labs.

Upstream repository:

https://github.com/cognizant-ai-labs/agentic-web

The project also references publicly available information from HRSA, CMS, USDA, SAMHSA, and other public resource organizations.

CommunityCare AI is an independent project and is not affiliated with or endorsed by the listed healthcare or government organizations.

## License

This project is licensed under the Apache License, Version 2.0.

See `LICENSE` for details.

Bundled upstream runtime licensing and notices are preserved in the `runtime/` directory.

## Author

**Samipya Tiwari**

Computer Science, Texas State University

GitHub: https://github.com/samipya09
