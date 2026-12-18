# PurpleHut

**A smarter workspace for everyday digital tasks.**

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/redhead-coffee/PurpleHut)

PurpleHut is a hybrid, local-first digital utility platform designed to make everyday tasks simpler, faster, and more accessible. From document processing and developer utilities to data analysis and AI-powered tools, PurpleHut brings useful digital workflows together in one workspace.

Built with a focus on accessibility, privacy, and practical utility, PurpleHut aims to reduce the need for multiple specialized applications.

**Live Application:** https://purplehut.vercel.app/

---

## Overview

Modern digital workflows often require switching between multiple websites, applications, and specialized tools just to complete simple tasks.

PurpleHut aims to solve this fragmentation by bringing commonly used utilities into a unified workspace.

The platform follows a hybrid processing architecture:

- **Local-first processing:** Prefer browser-based processing whenever practical, keeping user data on their device.
- **Backend processing:** Use a dedicated Python backend for operations requiring heavier computation, specialized libraries, or server-side integrations.
- **Privacy-conscious design:** Make data handling transparent and avoid unnecessary file storage or transmission.

PurpleHut is designed primarily with students in mind, while remaining useful to developers, researchers, office workers, and everyday users.

## Features

### Platform

- Unified dashboard with category-based navigation.
- Live tool search and discovery.
- Centralized tool registry and dynamic routing.
- Modular architecture for adding new utilities.
- Responsive interface.

### Developer Utilities

| Tool | Description |
|---|---|
| JSON Formatter | Format and validate JSON data. |
| Base64 Converter | Encode and decode Base64 text. |
| UUID Generator | Generate UUID v4 identifiers. |
| Timestamp Converter | Convert Unix timestamps and date strings. |
| SHA-256 Hash Generator | Generate SHA-256 text hashes. |

### Data & Documents

| Tool | Description |
|---|---|
| CSV Analyzer | Inspect rows, columns, missing cells, duplicate rows, and sample data. |
| PDF Merger | Combine multiple PDF files into a single document. |

### Backend

- FastAPI backend starter.
- Health-check endpoint.
- Interactive API documentation.
- Extensible foundation for Python-powered processing.

> **Development status:** PurpleHut is under active development. Features are being introduced incrementally, and the available toolset will continue to expand.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Data Processing | PapaParse |
| PDF Processing | pdf-lib |
| Backend | Python, FastAPI |
| Deployment | Vercel |

## Architecture Philosophy

PurpleHut follows a hybrid processing model rather than relying entirely on cloud-based execution.

| Processing Approach | Intended Use |
|---|---|
| Browser / Client-side | Lightweight utilities, document operations, and file processing where practical. |
| Web Workers | Intensive browser-side tasks that should not block the interface. |
| FastAPI Backend | Python libraries, heavier computation, AI/ML operations, and integrations. |
| External APIs | Services that require third-party capabilities. |

The goal is to balance performance, accessibility, privacy, and maintainability.

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- npm
- Python 3.10 or later (optional, for backend development)

### 1. Clone the repository

```bash
git clone https://github.com/redhead-coffee/PurpleHut.git
cd PurpleHut
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```bash
npm run build
```

## Running the Backend

The FastAPI backend is optional for frontend development.

Open a separate terminal:

```bash
cd backend

python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Available endpoints:

- Health check: http://localhost:8000/health
- API documentation: http://localhost:8000/docs

## Project Structure

The project follows a modular structure that separates the platform interface, tool implementations, and backend services.

```text
PurpleHut/
├── app/                  # Next.js application routes
├── components/
│   └── tools/            # Dedicated tool components
├── lib/
│   └── tools.ts          # Central tool registry
├── backend/              # FastAPI backend
├── public/               # Static assets
├── package.json
└── README.md
```

*The structure above is a high-level overview; additional files and modules may exist.*

## Adding a New Tool

PurpleHut is designed to support modular tool development.

1. Add the tool definition to `lib/tools.ts`.
2. Implement its functionality in the workspace or create a dedicated component.
3. Choose the appropriate processing approach: browser, Web Worker, or FastAPI.
4. Implement input validation and error handling.
5. Test the tool with representative inputs and edge cases.
6. Verify the production build before merging.

For file-intensive operations, prefer browser APIs and Web Workers where practical. Use the backend when server-side processing or specialized Python dependencies are necessary.

## Development Workflow

PurpleHut uses a feature-branch workflow to keep the production branch stable.

```text
main
  │
  ├── feature/new-tool
  │
  ├── fix/bug-description
  │
  └── refactor/module-name
```

Development process:

1. Create a dedicated branch for each feature or fix.
2. Implement and test changes locally.
3. Push the branch to GitHub.
4. Review the Vercel preview deployment.
5. Open a Pull Request targeting `main`.
6. Merge after validation.

The `main` branch represents the production version of PurpleHut.

## Privacy & Security Principles

Privacy and responsible data handling are important architectural considerations.

- Never expose secret API keys through `NEXT_PUBLIC_*` environment variables.
- Clearly disclose when user data is transmitted to a backend or third-party service.
- Validate file types, sizes, and content rather than relying solely on MIME types.
- Avoid storing user files unless explicitly required.
- Prefer client-side processing when practical.
- Introduce appropriate safeguards for tools that modify, transform, or delete user data.

## Roadmap

PurpleHut is being developed incrementally, with an initial focus on document and PDF utilities.

Planned areas of expansion include:

- **PDF & Documents:** Document conversion, compression, extraction, and management.
- **Data & CSV:** Data cleaning, transformation, and analysis.
- **Developer Tools:** Additional formatting, encoding, validation, and debugging utilities.
- **Image & Media:** Practical image and media processing.
- **AI & ML:** Accessible AI-powered utilities and experimentation tools.

The roadmap is subject to change as development progresses.

## Current Limitations

PurpleHut is an early-stage project and is not yet a production-ready utility service.

Some current limitations include:

- CSV analysis loads the selected file into browser memory.
- Large-file streaming and optimized processing are not yet implemented.
- CSV error handling and edge-case coverage need further refinement.
- Automated testing and accessibility reviews are ongoing requirements.
- Backend integration and production infrastructure are still evolving.

## Contributing

Contributions, suggestions, bug reports, and ideas are welcome.

If you would like to contribute:

1. Fork the repository or create a feature branch if you have access.
2. Make your changes.
3. Test your implementation.
4. Submit a Pull Request with a clear description of the changes.

Please keep contributions modular, maintainable, and consistent with the project's privacy-conscious architecture.

