# Himanshu Bisht — Engineering Portfolio

[![Portfolio CI](https://github.com/AloneRider-pixel/AloneRider-pixel.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/AloneRider-pixel/AloneRider-pixel.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Recruiter-facing static portfolio for backend engineering, AI systems, data engineering, distributed systems, and cloud-native development.

## Site purpose

The site presents selected engineering work and links each project back to its source repository. Project descriptions are intended to remain consistent with repository evidence rather than become a second, drifting source of truth.

## Selected projects

| Project | Focus |
|---|---|
| [Aegis](https://github.com/AloneRider-pixel/aegis) | Rule-based incident investigation and approval-gated simulated remediation |
| [StockSense AI](https://github.com/AloneRider-pixel/stocksense-ai) | Team-built market data backend and chronological prediction evaluation |
| [Enterprise AI Support Agent](https://github.com/AloneRider-pixel/enterprise-ai-agent) | Document retrieval, cited answers, and evaluation in a reference implementation |
| [Support KB MCP Server](https://github.com/AloneRider-pixel/support-kb-mcp-server) | Search and fetch tools over stdio for a fictional support knowledge base |
| [Cloud Data Platform](https://github.com/AloneRider-pixel/cloud-data-platform) | Batch ingestion and data-validation reference implementation |
| [Event-Driven Platform](https://github.com/AloneRider-pixel/event-driven-platform) | Kafka order processing with retries and a dead-letter queue |
| [AI Quality Platform](https://github.com/AloneRider-pixel/ai-quality-platform) | API, contract, and browser test framework |
| [Ride-Hailing Backend](https://github.com/AloneRider-pixel/ride-hailing-backend) | Booking, matching, and fare APIs for an assignment, using in-memory storage |

## Local development

The portfolio is plain HTML/CSS/JavaScript.

```bash
git clone https://github.com/AloneRider-pixel/AloneRider-pixel.github.io.git
cd AloneRider-pixel.github.io
python3 -m http.server 8080
```

Open `http://localhost:8080`. Append `?static=1` for a standard scrolling view without animation. The site also respects the browser's reduced-motion setting.

## Verification

```bash
python scripts/verify_site.py
node --check scene.mjs
```

Portfolio CI validates the site's required structure/navigation and JavaScript syntax. GitHub Pages deployment is handled by the repository workflow.

## Repository structure

```text
index.html
scene.mjs
favicon.svg
robots.txt
sitemap.xml
scripts/verify_site.py
docs/
.github/workflows/
```

## Engineering hygiene

- Keep project links aligned with current repository names and paths.
- Preserve semantic HTML, keyboard accessibility, and navigation checks.
- Keep credentials and private configuration out of the static bundle.
- Treat external links and third-party services as runtime dependencies rather than CI guarantees.

## Evidence standard

Portfolio claims should map to source repositories or reproducible evidence. Deterministic fixtures, design targets, and synthetic validation results should never be described as production outcomes.

Quantitative claims should identify their source, measurement method, environment, denominator/sample count, and producing commit.

## Documentation

- [Evidence index](docs/evidence-index.md)
- [Site verifier](scripts/verify_site.py)

## License

MIT
