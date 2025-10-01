#!/usr/bin/env node

/**
 * Script to patch the installed WebKit CLI package with fixed dependencies
 */

const fs = require('fs');
const path = require('path');

const CLI_PATH = '/opt/homebrew/lib/node_modules/@webkit/cli/dist/index.js';

console.log('🔧 Patching WebKit CLI dependency validation...');

try {
  // Read the current CLI file
  let cliContent = fs.readFileSync(CLI_PATH, 'utf8');

  // Check if already patched
  if (cliContent.includes('PATCHED_BY_LOCAL_FIX')) {
    console.log('✅ CLI already patched');
    process.exit(0);
  }

  // Fix the hardcoded React dependencies in AssumedDefaults
  const oldDeps = `react: "^18.0.0",
        "react-dom": "^18.0.0",
        typescript: "^5.0.0",
        tailwindcss: "^3.0.0",
        daisyui: "^4.0.0",
        "@types/react": "^18.0.0",
        "@types/node": "^20.0.0",
        vite: "^5.0.0",
        "@vitejs/plugin-react": "^4.0.0"`;

  const newDeps = `"@sveltejs/kit": "^2.0.0",
        svelte: "^4.0.0",
        typescript: "^5.0.0",
        tailwindcss: "^3.0.0",
        daisyui: "^4.0.0",
        "@sveltejs/adapter-auto": "^3.0.0",
        "@sveltejs/adapter-cloudflare": "^4.0.0",
        vite: "^5.0.0",
        autoprefixer: "^10.0.0",
        // PATCHED_BY_LOCAL_FIX - Replaced React with SvelteKit dependencies`;

  // Replace the dependencies
  cliContent = cliContent.replace(oldDeps, newDeps);

  // Add @types/* to compatible dependencies if not already there
  const compatibleDepsPattern = /COMPATIBLE_DEPENDENCIES = new Set\(\[(.*?)\]/s;
  const compatibleDepsMatch = cliContent.match(compatibleDepsPattern);

  if (compatibleDepsMatch) {
    const currentDeps = compatibleDepsMatch[1];
    if (!currentDeps.includes('@types/*')) {
      const newDeps = currentDeps + ',\n    "@types/*"';
      cliContent = cliContent.replace(compatibleDepsPattern, `COMPATIBLE_DEPENDENCIES = new Set([${newDeps}]);
  // PATCHED_BY_LOCAL_FIX - Added @types/* support`);
    }
  }

  // Write the patched content back
  fs.writeFileSync(CLI_PATH, cliContent);

  console.log('✅ CLI patched successfully');
  console.log('🔄 Please restart any running CLI processes');

} catch (error) {
  console.error('❌ Failed to patch CLI:', error.message);
  process.exit(1);
}