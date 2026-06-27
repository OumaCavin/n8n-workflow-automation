import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workflowsDir = path.join(__dirname, '..', 'workflows');
const files = fs.readdirSync(workflowsDir).filter(f => f.endsWith('.json'));

const workflowMeta = {
  'currency_exchange.json': { tags: ['form', 'http', 'transformation'], difficulty: 'beginner' },
  'currency_rates.json': { tags: ['trigger', 'http'], difficulty: 'beginner' },
  'currency_rates_start.json': { tags: ['trigger', 'http'], difficulty: 'beginner' },
  'event_signup.json': { tags: ['form', 'transformation'], difficulty: 'beginner' },
  'event_signup_start.json': { tags: ['form', 'transformation'], difficulty: 'beginner' },
  'event_signup_timestamp.json': { tags: ['form', 'timestamp', 'transformation'], difficulty: 'beginner' },
  'contact_record.json': { tags: ['trigger', 'transformation'], difficulty: 'beginner' },
  'contact_record_solution.json': { tags: ['trigger', 'transformation'], difficulty: 'beginner' },
  'contact_filtered.json': { tags: ['transformation', 'filtering'], difficulty: 'beginner' },
  'merging_start.json': { tags: ['merge', 'data-integration', 'http'], difficulty: 'intermediate' },
  'nested_data_start.json': { tags: ['code', 'json', 'transformation'], difficulty: 'intermediate' },
  'feedback_classify_route.json': { tags: ['ai', 'sentiment', 'form', 'switch'], difficulty: 'intermediate' },
  'feedback_summary.json': { tags: ['ai', 'summarization'], difficulty: 'intermediate' },
  'onboarding_classifier.json': { tags: ['ai', 'classification'], difficulty: 'intermediate' },
  'project_health_form_start.json': { tags: ['form', 'ai', 'code'], difficulty: 'intermediate' },
  'sprint_snapshot_manual_start.json': { tags: ['ai', 'summarization'], difficulty: 'intermediate' },
  'weather_summary_start.json': { tags: ['form', 'http', 'ai', 'switch'], difficulty: 'intermediate' },
  'error_handling_start.json': { tags: ['error-handling', 'http', 'retry'], difficulty: 'intermediate' },
  'webhook_integration_start.json': { tags: ['webhook', 'switch', 'routing'], difficulty: 'intermediate' },
  'api_authentication_start.json': { tags: ['oauth', 'authentication', 'http'], difficulty: 'advanced' },
  'loops_batch_start.json': { tags: ['loops', 'batch', 'code'], difficulty: 'intermediate' },
  'schedule_automation_start.json': { tags: ['schedule', 'automation', 'http'], difficulty: 'intermediate' },
  'file_operations_start.json': { tags: ['file', 'io', 'transformation'], difficulty: 'beginner' },
  // New intermediate workflows
  '1.1.2_starter_webhook-validation.json': { tags: ['webhook', 'validation', 'http'], difficulty: 'intermediate' },
  '1.1.3_starter_nested-payload-transform.json': { tags: ['webhook', 'data', 'transformation', 'nested'], difficulty: 'intermediate' },
  '1.2.1_starter_consumer-workflow.json': { tags: ['webhook', 'producer-consumer', 'http'], difficulty: 'intermediate' },
  '1.2.2_starter_producer-workflow.json': { tags: ['http', 'producer-consumer', 'trigger'], difficulty: 'intermediate' },
  '1.3.2_starter_scheduled-workflow.json': { tags: ['schedule', 'trigger', 'conditional'], difficulty: 'intermediate' },
  '2.1.1_solution_fetch-weather.json': { tags: ['http', 'api', 'weather', 'data'], difficulty: 'intermediate' },
  '2.2.1_starter_js-code-flatten.json': { tags: ['code', 'javascript', 'transformation', 'data'], difficulty: 'intermediate' },
  '2.2.2_starter_python-code-validate.json': { tags: ['code', 'python', 'validation', 'data'], difficulty: 'intermediate' }
};

files.forEach(file => {
  const filePath = path.join(workflowsDir, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const workflow = JSON.parse(content);

  const meta = workflowMeta[file] || { tags: ['workflow'], difficulty: 'intermediate' };

  workflow.tags = workflow.tags || meta.tags;
  workflow.difficulty = workflow.difficulty || meta.difficulty;

  fs.writeFileSync(filePath, JSON.stringify(workflow, null, 2));
  console.log('Updated:', file);
});

console.log('\nAll workflows updated with tags and difficulty!');