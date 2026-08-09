# n8n Workflow Automation Guide

![n8n Workflow Automation](https://docs.n8n.io/~gitbook/image?url=https%3A%2F%2F2446198290-files.gitbook.io%2F%7E%2Ffiles%2Fv0%2Fb%2Fgitbook-x-prod.appspot.com%2Fo%2Fspaces%252FCxSeOtVxqqhfxMSac0AV%252Fuploads%252Fgit-blob-289bd849cb70d5b09e7d12b4bcd9787d4cd4905e%252Ftutorial-first.png%3Falt%3Dmedia&width=768&dpr=3&quality=100&sign=78bdf0a3&sv=2)

[![n8n](https://img.shields.io/badge/n8n-Workflow%20Automation-EA4BAA?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Supabase](https://img.shields.io/badge/Supabase-Authentication-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![API](https://img.shields.io/badge/REST-API-6BA539?style=for-the-badge&logo=api&logoColor=white)](https://restfulapi.net/)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

---

A comprehensive guide to n8n workflow automation with 30+ hands-on examples and exercises for building automated workflows using triggers, logic, APIs, and AI.

## Interactive Dashboard

[![Deploy with MiniMax](https://img.shields.io/badge/Deploy%20with-MiniMax-FF6B6B?style=for-the-badge&logo=rocket)](https://nmvupmoauinc.space.mcode.io)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Dashboard-4ECDC4?style=for-the-badge)](https://nmvupmoauinc.space.mcode.io)
[![Auth Demo](https://img.shields.io/badge/Auth%20Demo-Login%20Page-FFE66D?style=for-the-badge)](https://asqtqyp60und.space.mcode.io/index_auth.html)

**Live Dashboard:** [https://nmvupmoauinc.space.mcode.io](https://nmvupmoauinc.space.mcode.io)

The dashboard provides:
- Browse all workflows by module (Getting Started, Triggers, Data Processing, Logic, AI/LLM, Advanced)
- Filter by difficulty level (Beginner, Intermediate, Advanced)
- Track your progress with localStorage persistence (or cloud sync with authentication)
- Dark/Light theme toggle
- Step-by-step instructions for each workflow
- User authentication with Supabase (optional)
- Cloud-based progress synchronization for logged-in users
- Interactive quizzes and certificates

## Overview

This repository contains practical exercises and workflow examples designed to help you master n8n workflow automation. Each example demonstrates key concepts and patterns that you can apply to your own automation projects.

## Quick Start

### Option 1: Use Online (Recommended)

Simply visit the live dashboard at **https://nmvupmoauinc.space.mcode.io** to start learning immediately. No installation required!

### Option 2: Local Installation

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

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Open the dashboard:
```bash
# Option A: Open directly in browser
open dashboard.html

# Option B: Use a local server (Python)
python3 -m http.server 8000
# Then visit http://localhost:8000

# Option C: Use a local server (Node.js)
npx serve .
# Then visit http://localhost:3000
```

### Option 3: Deploy to Cloud

**Deploy to Vercel:**
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/OumaCavin/n8n-workflow-automation)

**Deploy to Netlify:**
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/OumaCavin/n8n-workflow-automation)

**Deploy to GitHub Pages:**
Simply push to your repository and enable GitHub Pages in repository Settings.

## Authentication Setup

The dashboard supports optional user authentication via Supabase. To enable cloud features:

### Prerequisites

- A [Supabase](https://supabase.com) account (free tier works)
- GitHub Pages or other static hosting

### Setup Steps

1. **Create a Supabase Project:**
   - Go to [supabase.com](https://supabase.com) and sign up
   - Create a new project
   - Note your project URL and anon key from Settings > API

2. **Run the Database Schema:**
   - In Supabase Dashboard, go to SQL Editor
   - Copy and run the schema from `supabase/schema.sql`

3. **Update Configuration:**
   - Edit `js/auth.js` and replace:
     ```javascript
     const SUPABASE_URL = 'YOUR_SUPABASE_URL';
     const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
     ```

4. **Enable Authentication:**
   - In Supabase Dashboard, go to Authentication > Providers
   - Enable Email/Password provider
   - Configure email templates for password reset

5. **Deploy:**
   - Deploy the updated files to your hosting
   - Users can now sign up and sync progress across devices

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

## Intermediate Workflows

### 15. Webhook Validation

**File:** `workflows/1.1.2_starter_webhook-validation.json`

Build a workflow that validates incoming webhook data before processing:
- Webhook Trigger for receiving HTTP requests
- IF node for validation checks
- Handle invalid requests gracefully
- Process only validated payloads

### 16. Nested Payload Transform

**File:** `workflows/1.1.3_starter_nested-payload-transform.json`

Transform deeply nested JSON into flat structures:
- Webhook Trigger receiving nested JSON
- Use dot notation expressions (e.g., `$json.data.user.name`)
- Build flat data structures from complex inputs
- Handle arrays within nested objects

### 17. Consumer Workflow Pattern

**File:** `workflows/1.2.1_starter_consumer-workflow.json`

Build a workflow that receives data from other workflows:
- Webhook Trigger listening for incoming data
- Process data from producer workflows
- Chain workflows for complex processing
- Inter-workflow HTTP communication

### 18. Producer Workflow Pattern

**File:** `workflows/1.2.2_starter_producer-workflow.json`

Build a workflow that sends data to external systems:
- Manual Trigger for on-demand execution
- Code node for data preparation
- HTTP Request to POST data to external endpoints
- Event-driven architecture patterns

### 19. Scheduled Workflow with Logic

**File:** `workflows/1.3.2_starter_scheduled-workflow.json`

Create time-triggered workflows with business hours logic:
- Schedule Trigger for recurring execution
- IF node for time-based conditions
- Different processing paths for business/after-hours
- Intelligent automation based on time requirements

### 20. Fetch Weather Data

**File:** `workflows/2.1.1_solution_fetch-weather.json`

Fetch and format weather data from APIs:
- Manual Trigger for on-demand fetching
- HTTP Request to weather API
- Extract key information from responses
- Format data for downstream processing

### 21. JavaScript Code Flatten

**File:** `workflows/2.2.1_starter_js-code-flatten.json`

Use JavaScript to flatten complex nested structures:
- Code node with custom JavaScript
- Flatten nested arrays and objects
- Transform complex structures into simple formats
- Handle edge cases in data transformation

### 22. Python Code Validate

**File:** `workflows/2.2.2_starter_python-code-validate.json`

Validate and transform data using Python:
- Code node with Python code
- Validate data against business rules
- Transform data using Python libraries
- Handle errors in Python execution

## Advanced Workflows

### 23. Error Handling Workflow

**File:** `workflows/error_handling_start.json`

Learn robust error handling patterns:
- Manual Trigger to test error scenarios
- HTTP Request that may fail
- Error Trigger to catch and handle failures
- Retry logic for resilient workflows

### 24. Webhook Integration

**File:** `workflows/webhook_integration_start.json`

Build webhook-based integrations:
- Webhook Trigger with unique endpoint URL
- Process incoming HTTP requests
- Switch node for routing based on type
- Respond to webhooks in real-time

### 25. API Authentication

**File:** `workflows/api_authentication_start.json`

Implement secure API authentication:
- OAuth 2.0 token flow
- Credential management in n8n
- Token refresh handling
- Secure external API integration

### 26. Loops and Batch Processing

**File:** `workflows/loops_batch_start.json`

Process multiple items efficiently:
- Generate sample data with Code node
- Process items in loops
- Batch operations for scalability
- Aggregate results from iterations

### 27. Schedule Automation

**File:** `workflows/schedule_automation_start.json`

Create recurring automation workflows:
- Schedule Trigger with configurable intervals
- Fetch data on a schedule
- Aggregate data over time periods
- Automated reporting workflows

### 28. File Operations

**File:** `workflows/file_operations_start.json`

Read, transform, and write files:
- Read Binary File for file input
- Code node for data transformation
- Write Binary File for output
- Data pipeline workflows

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
├── js/                  # JavaScript files
│   ├── auth.js          # Authentication logic
│   └── auth-dashboard.js # Dashboard auth integration
├── css/                 # Styles
│   └── auth-styles.css  # Authentication styles
├── supabase/            # Database configuration
│   └── schema.sql       # Database schema with RLS
├── tests/               # Test files
├── dist/                # Production build
├── .github/             # GitHub configuration
├── auth.html            # Authentication page
├── dashboard.html       # Main dashboard
├── README.md            # This file
├── requirements.txt      # Python dependencies
└── setup.py            # Python setup
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - See LICENSE file for details.

## Deployment

### GitHub Pages Deployment

This project includes automated deployment to GitHub Pages via GitHub Actions.

**Setup Instructions:**
1. Go to your GitHub repository Settings
2. Navigate to Pages (under "Code and automation")
3. Under "Build and deployment", select "GitHub Actions" as the source
4. The workflow will automatically deploy on every push to `main` branch

**Live Dashboard URL:** `https://OumaCavin.github.io/n8n-workflow-automation`

### Vercel Deployment (Alternative)

For Vercel deployment:
```bash
npm install -g vercel
vercel
```

## Browser Compatibility

This dashboard supports modern browsers:

| Browser | Minimum Version | Recommended |
|---------|----------------|-------------|
| Chrome | 88+ | Latest |
| Firefox | 85+ | Latest |
| Safari | 14+ | Latest |
| Edge | 88+ | Latest |

**Notes:**
- Requires JavaScript enabled
- localStorage is required for progress tracking
- CSS custom properties (variables) are used for theming
- ES6+ JavaScript features are used

## Author

Cavin Otieno - Software Developer and Automation Expert

## Resources

- [n8n Official Documentation](https://docs.n8n.io/)
- [n8n Community Forum](https://community.n8n.io/)
- [n8n GitHub Repository](https://github.com/n8n-io/n8n)