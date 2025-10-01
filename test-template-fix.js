#!/usr/bin/env node

// Test script to verify template system fix
import { TemplateService } from './src/services/template-service.js';

const templateService = new TemplateService();

console.log('Testing template system fixes...\n');

// Test template name resolution
console.log('Testing template name resolution:');
const testTemplates = ['base', 'cms', 'modern', '39f55975-9cd7-465e-bf45-641782ee19ab'];

testTemplates.forEach(templateId => {
  const template = templateService.getTemplate(templateId);
  if (template) {
    console.log(`✅ ${templateId}: Found - ${template.name}`);
  } else {
    console.log(`❌ ${templateId}: Not found`);
  }
});

console.log('\nTesting template listing with names:');
const templatesWithNames = templateService.getTemplatesWithNames();
templatesWithNames.forEach(({name, template}) => {
  console.log(`• ${name} (${template.name}) - ID: ${template.id}`);
});

console.log('\nTemplate system test completed!');