#!/usr/bin/env node

// Test script to verify dependency validation fix
import { ConfigurationService } from './src/services/config-service.ts';

const configService = new ConfigurationService();

// Test the fixed isCompatibleDependency method
console.log('Testing dependency validation fix...\n');

const testDependencies = [
  '@types/react',
  '@types/node',
  'react',
  'svelte',
  'typescript',
  'vitest',
  'unknown-package'
];

testDependencies.forEach(dep => {
  const isCompatible = configService.isCompatibleDependency(dep);
  console.log(`${dep}: ${isCompatible ? '✅ Compatible' : '❌ Incompatible'}`);
});

console.log('\nTest completed. @types/react should now show as ✅ Compatible');