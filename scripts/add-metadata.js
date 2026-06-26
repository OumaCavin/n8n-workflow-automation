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
  'file_operations_start.json': { tags: ['file', 'io', 'transformation'], difficulty: 'beginner' }
};

files.forEach(file => {
  const filePath = path.join(workflowsDir, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const workflow = JSON.parse(content);

  const meta = workflowMeta[file] || { tags: ['workflow'], difficulty: 'beginner' };

  workflow.tags = workflow.tags || meta.tags;
  workflow.difficulty = workflow.difficulty || meta.difficulty;

  fs.writeFileSync(filePath, JSON.stringify(workflow, null, 2));
  console.log('Updated:', file);
});

console.log('\nAll workflows updated with tags and difficulty!');
