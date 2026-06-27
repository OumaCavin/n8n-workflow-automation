# n8n Workflow Automation Guide

![n8n Workflow Automation](https://docs.n8n.io/~gitbook/image?url=https%3A%2F%2F2446198290-files.gitbook.io%2F%7E%2Ffiles%2Fv0%2Fb%2Fgitbook-x-prod.appspot.com%2Fo%2Fspaces%252FCxSeOtVxqqhfxMSac0AV%252Fuploads%252Fgit-blob-289bd849cb70d5b09e7d12b4bcd9787d4cd4905e%252Ftutorial-first.png%3Falt%3Dmedia&width=768&dpr=3&quality=100&sign=78bdf0a3&sv=2)

[![n8n](https://img.shields.io/badge/n8n-Workflow%20Automation-EA4BAA?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![API](https://img.shields.io/badge/REST-API-6BA539?style=for-the-badge&logo=api&logoColor=white)](https://restfulapi.net/)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

A comprehensive guide to n8n workflow automation with hands-on examples and exercises for building automated workflows using triggers, logic, APIs, and AI.

## Overview

This repository contains practical exercises and workflow examples designed to help you master n8n workflow automation. Each example demonstrates key concepts and patterns that you can apply to your own automation projects.

## Getting Started

### Prerequisites

- Node.js 18.x or later
- n8n installed (self-hosted or cloud)
- Basic understanding of APIs and data flow

### Installation

1. Clone the repository:
```bash
git clone https://github.com/OumaCavin/n8n-workflow-automation.git
cd n8n-workflow-automation
```

2. Create and activate virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies (if any Python utilities included):
```bash
pip install -r requirements.txt
```

### Importing Workflows

1. Open n8n in your browser
2. Navigate to the Overview page
3. Click "Create Workflow" in the top-right corner
4. In the editor, open the menu and select "Import from File"
5. Choose the desired workflow JSON file from the `workflows/` directory

## Workflow Examples

### 1. Currency Exchange Workflow (Complete)

**File:** `workflows/currency_exchange.json`

This complete workflow demonstrates:
- Form Trigger node for user input with dropdown selections
- HTTP Request node for API calls to open.er-api.com
- Edit Fields node for data transformation
- Real-time exchange rate conversion

**To use:**
1. Import the workflow into n8n
2. Execute to open the form
3. Select base and target currencies from dropdowns
4. Submit to see real-time exchange rates

### 2. Currency Rates Workflow (Starter)

**File:** `workflows/currency_rates_start.json`

A starter workflow that fetches live currency exchange rates. **You need to add a Manual Trigger node.**

**To use:**
1. Import the workflow
2. Add a Manual Trigger node
3. Connect the trigger to the HTTP Request node
4. Execute to see live exchange rates (USD to EUR, GBP, JPY)

### 3. Event Signup Workflow (Starter)

**File:** `workflows/event_signup_start.json`

A starter workflow that combines form fields into a signup record. **You need to add a Form Trigger node.**

**To use:**
1. Import the workflow
2. Add a Form Trigger with fields: First Name, Last Name, Email
3. Connect the Form Trigger to the Edit Fields node
4. Execute and fill the form to create signup records

### 4. Contact Record Workflow (Solution)

**File:** `workflows/contact_record_solution.json`

A complete workflow that creates structured contact records:
- Manual Trigger at position [0,0]
- Edit Fields at position [240,0]
- Fields: company_name ("Acme Corp"), contact_name ("Jordan Lee"), email

**To use:**
1. Import the workflow
2. Execute to see the contact record output

### 5. Filtered Contact Workflow

**File:** `workflows/contact_filtered.json`

Demonstrates field filtering by keeping only:
- Contact name
- Email

This is useful for systems that don't need all contact information.

### 6. Event Signup with Timestamp

**File:** `workflows/event_signup_timestamp.json`

Advanced event signup that captures:
- Event name
- Attendee name
- Email
- Submission timestamp using {{ $now }} expression

## Logic & Conditions

### 7. Merging Datasets

**File:** `workflows/merging_start.json`

Learn to combine data from multiple sources using the Merge node:
- Multiple HTTP Request nodes fetching different datasets
- Merge node to combine outputs
- Pass-through mode for unified data output
- Data integration from disparate sources

### 8. Nested Data Flattening

**File:** `workflows/nested_data_start.json`

Master the technique of flattening nested JSON structures:
- Complex nested JSON data structures
- Code node for JavaScript transformations
- Extract values from deep nesting levels
- Create flat, usable data formats

## AI/LLM Integration

### 9. Customer Feedback Classifier

**File:** `workflows/feedback_classify_route.json`

Use AI to automatically classify customer feedback:
- Form Trigger for feedback submission
- AI Agent with sentiment analysis
- Switch node for intelligent routing
- Route to appropriate teams based on sentiment

### 10. Feedback Summary Generator

**File:** `workflows/feedback_summary.json`

Generate AI-powered summaries of customer feedback:
- AI text summarization
- Extract key insights and themes
- Process multiple feedback items
- Create actionable summary reports

### 11. Onboarding Tier Classifier

**File:** `workflows/onboarding_classifier.json`

Classify new customers into service tiers using AI:
- Manual Trigger with company data
- AI analysis of company characteristics
- Automatic tier classification (Standard, Premium, Enterprise)
- Data-driven onboarding decisions

### 12. Project Health Advisor

**File:** `workflows/project_health_form_start.json`

Smart form-based workflow with AI recommendations:
- Form Trigger for project metrics input
- Code node for data processing
- AI Agent for health analysis
- Generate actionable improvement recommendations

### 13. Sprint Standup Snapshot

**File:** `workflows/sprint_snapshot_manual_start.json`

Generate AI-powered sprint standup summaries:
- Structured sprint data input
- AI summarization of team progress
- Highlight blockers and upcoming work
- Efficient daily meeting preparation

### 14. Weather Forecast Summary

**File:** `workflows/weather_summary_start.json`

Build weather workflows with AI analysis:
- Form Trigger for location input
- HTTP Request for weather API data
- AI Agent for personalized summaries
- Location validation and recommendations

## Key Concepts

### Triggers

Triggers start your workflow. Common types include:
- **Manual Trigger**: Start workflow manually
- **Form Trigger**: Collect user input via form
- **Schedule Trigger**: Run at specific intervals
- **Webhook Trigger**: Start from external HTTP requests

### Nodes

Nodes process data in your workflow:

- **HTTP Request**: Call external APIs
- **Edit Fields**: Transform and filter data
- **Code**: Custom JavaScript/Python logic
- **IF/Switch**: Conditional branching
- **Merge**: Combine data from multiple branches
- **AI Agent**: Integrate LLM capabilities for intelligent processing

### Data Flow

1. Trigger receives input (form data, webhook, schedule)
2. Data passes through each node sequentially
3. Each node can transform, filter, or enhance data
4. Final node outputs the result

## n8n Expressions

n8n uses expressions for dynamic values:

```javascript
{{ $json.fieldName }}        // Access field
{{ $now }}                   // Current timestamp
{{ $json.price * 1.1 }}      // Calculate
{{ $binary.file.data }}      // Binary data
```

## Best Practices

1. **Start Simple**: Begin with basic workflows and add complexity gradually
2. **Use Descriptive Names**: Name nodes clearly for easy debugging
3. **Test Incrementally**: Execute after each node to catch errors early
4. **Handle Errors**: Add error handling for production workflows
5. **Document Your Work**: Add notes to complex nodes

## Public APIs Used

The examples use these free public APIs:
- Exchange rates API: `https://open.er-api.com/v6/latest/`
- Weather API: `https://api.open-meteo.com/`
- OpenAI API: `https://api.openai.com/` (requires API key)
- Any HTTP endpoint returning JSON

## AI/LLM Setup

For workflows using AI agents, you need to configure OpenAI credentials:

1. Get an API key from [OpenAI](https://platform.openai.com/api-keys)
2. In n8n, go to Settings > Credentials
3. Create a new "OpenAI API" credential
4. Paste your API key
5. Update the AI Agent nodes in your workflows to use this credential

## Project Structure

```
n8n-workflow-automation/
├── workflows/           # n8n workflow JSON files
├── documentation/       # Detailed guides
├── src/                 # Helper scripts
├── tests/               # Test workflows
├── .github/             # GitHub configuration
├── README.md            # This file
├── requirements.txt     # Python dependencies
└── setup.py             # Python setup
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - See LICENSE file for details.

## Author

Cavin Otieno - Software Developer and Automation Expert

## Resources

- [n8n Official Documentation](https://docs.n8n.io/)
- [n8n Community Forum](https://community.n8n.io/)
- [n8n GitHub Repository](https://github.com/n8n-io/n8n)