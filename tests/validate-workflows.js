/**
 * Workflow JSON Schema Validator
 * Validates all workflow files against the expected schema
 */

import { readdir, readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const workflowsDir = join(__dirname, '..', 'workflows');
const outputFile = join(__dirname, '..', 'workflows-validation.json');

const schema = {
  required: ['name', 'nodes', 'connections', 'tags', 'difficulty'],
  nodeRequired: ['parameters', 'id', 'name', 'type', 'typeVersion', 'position'],
  validDifficulties: ['beginner', 'intermediate', 'advanced'],
  validTags: [
    'getting-started', 'trigger', 'form', 'logic', 'conditions',
    'switch', 'data', 'processing', 'transformation', 'ai', 'llm',
    'agent', 'advanced', 'error-handling', 'webhook', 'authentication',
    'oauth', 'loops', 'batch', 'schedule', 'file-operations', 'http',
    'automation', 'beginner', 'intermediate'
  ]
};

let passed = 0;
let failed = 0;
const results = [];

function validateWorkflow(workflow, filename) {
  const errors = [];
  const warnings = [];

  // Required fields
  schema.required.forEach(field => {
    if (!(field in workflow)) {
      errors.push(`Missing required field: ${field}`);
    }
  });

  // Name validation
  if (workflow.name && typeof workflow.name !== 'string') {
    errors.push('Name must be a string');
  }

  // Difficulty validation
  if (workflow.difficulty && !schema.validDifficulties.includes(workflow.difficulty)) {
    errors.push(`Invalid difficulty: ${workflow.difficulty}`);
  }

  // Tags validation
  if (workflow.tags) {
    if (!Array.isArray(workflow.tags)) {
      errors.push('Tags must be an array');
    } else {
      workflow.tags.forEach(tag => {
        if (!schema.validTags.includes(tag)) {
          warnings.push(`Unknown tag: ${tag}`);
        }
      });
    }
  }

  // Nodes validation
  if (workflow.nodes) {
    if (!Array.isArray(workflow.nodes)) {
      errors.push('Nodes must be an array');
    } else {
      workflow.nodes.forEach((node, index) => {
        schema.nodeRequired.forEach(field => {
          if (!(field in node)) {
            errors.push(`Node ${index} missing: ${field}`);
          }
        });

        // Node type validation
        if (node.type && !node.type.startsWith('n8n-nodes-base.') &&
            !node.type.startsWith('@n8n/') && !node.type.startsWith('oAuthTrigger')) {
          warnings.push(`Node ${index} has unusual type: ${node.type}`);
        }
      });
    }
  }

  // Connections validation
  if (workflow.connections) {
    if (typeof workflow.connections !== 'object') {
      errors.push('Connections must be an object');
    } else {
      // Check that all connections reference valid nodes
      Object.keys(workflow.connections).forEach(nodeName => {
        if (!workflow.nodes.find(n => n.name === nodeName)) {
          errors.push(`Connection references unknown node: ${nodeName}`);
        }
      });
    }
  }

  return { errors, warnings };
}

async function validateAll() {
  console.log('\n========================================');
  console.log('n8n Workflow Schema Validator');
  console.log('========================================\n');

  const files = await readdir(workflowsDir);
  const jsonFiles = files.filter(f => f.endsWith('.json'));

  console.log(`Found ${jsonFiles.length} workflow files\n`);

  for (const file of jsonFiles) {
    try {
      const content = await readFile(join(workflowsDir, file), 'utf-8');
      const workflow = JSON.parse(content);
      const validation = validateWorkflow(workflow, file);

      const result = {
        file,
        name: workflow.name || 'Unknown',
        valid: validation.errors.length === 0,
        errors: validation.errors,
        warnings: validation.warnings
      };

      results.push(result);

      if (result.valid) {
        passed++;
        console.log(`✓ ${file}`);
        if (validation.warnings.length > 0) {
          console.log(`  Warnings: ${validation.warnings.join(', ')}`);
        }
      } else {
        failed++;
        console.log(`✗ ${file}`);
        console.log(`  Errors: ${validation.errors.join(', ')}`);
      }
    } catch (err) {
      failed++;
      console.log(`✗ ${file}: ${err.message}`);
      results.push({
        file,
        name: 'Parse Error',
        valid: false,
        errors: [err.message],
        warnings: []
      });
    }
  }

  // Write validation report
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: jsonFiles.length,
      passed,
      failed
    },
    results
  };

  await writeFile(outputFile, JSON.stringify(report, null, 2));
  console.log(`\nValidation report saved to: ${outputFile}`);

  // Summary
  console.log('\n========================================');
  console.log('Summary');
  console.log('========================================');
  console.log(`Total: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);

  process.exit(failed > 0 ? 1 : 0);
}

validateAll();
