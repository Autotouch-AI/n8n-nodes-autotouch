# n8n-nodes-autotouch

This is an n8n community node for **[Autotouch](https://www.autotouch.ai/)** — an outbound sales workspace for B2B revenue teams.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install `n8n-nodes-autotouch`.

## Credentials

You need an Autotouch Developer API Key (`stk_...`):

1. Sign in to [Autotouch](https://app.autotouch.ai).
2. Open **Settings → Developer API Keys**.
3. Create a scoped API key with the permissions you need (`leads:read`, `leads:write`, `companies:read`, `companies:write`).
4. Paste the API key into the **Autotouch API** credential in n8n.

Credentials are verified automatically against `GET https://app.autotouch.ai/api/auth/check`.

## Operations

### Lead
- **Create** (`POST /api/leads/`) — Create a new lead with contact, company, location, status, and notes fields
- **Delete** (`POST /api/leads/delete`) — Delete a lead by ID
- **Get** (`GET /api/leads/{lead_id}`) — Retrieve a single lead by ID
- **Get Many** (`POST /api/leads/query`) — Search leads by text query with optional pagination
- **Update** (`PUT /api/leads/{lead_id}`) — Update an existing lead's details or status

### Company
- **Create** (`POST /api/companies/`) — Create a new company with domain, industry, employee count, and location fields
- **Delete** (`POST /api/companies/delete`) — Delete a company by ID
- **Get** (`GET /api/companies/{company_id}`) — Retrieve a single company by ID
- **Get Many** (`POST /api/companies/query`) — Search companies by text query and qualification filter with optional pagination
- **Update** (`PATCH /api/companies/{company_id}`) — Update an existing company's fields

The Autotouch node also has `usableAsTool: true`, so it can be attached directly to n8n AI Agent workflows.

## Compatibility

- Tested with n8n Nodes API v1 (`n8n-workflow`).
- Zero external runtime dependencies.

## Resources

- [Autotouch API Documentation](https://www.autotouch.ai/docs/api)
- [Autotouch Homepage](https://www.autotouch.ai)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- Support: nic@autotouch.ai
