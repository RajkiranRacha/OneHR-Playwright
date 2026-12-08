import fs from 'node:fs/promises';
import path from 'node:path';
import { splitScenarios, generateTestBlock } from '../agents/generator/generator.mjs';

const PAGE_OBJECT_PATH = 'pages/LoginPage.js';
const PAGE_OBJECT_IMPORT = '../../pages/LoginPage';

function deriveSpecFileName(testPlanPath) {
    const base = path.basename(testPlanPath, '.md');
    return base.replace(/-test-plan$/, '') + '.spec.js';
}

async function runGenerator() {

    try {

        console.log('\n================================');
        console.log('      OneHR Test Generator');
        console.log('================================\n');

        const testPlanPath = process.argv[2];

        if (!testPlanPath) {
            throw new Error(
                'Please provide a test plan file, e.g.\n' +
                'node scripts/run-generator.mjs test-plans/<file>.md'
            );
        }

        console.log(`Reading test plan: ${testPlanPath}`);
        const testPlan = await fs.readFile(testPlanPath, 'utf-8');

        console.log(`Reading page object: ${PAGE_OBJECT_PATH}`);
        const pageObjectCode = await fs.readFile(PAGE_OBJECT_PATH, 'utf-8');

        const scenarios = splitScenarios(testPlan);

        if (scenarios.length === 0) {
            throw new Error('No "## Scenario:" blocks found in the test plan');
        }

        console.log(`Found ${scenarios.length} scenario(s)\n`);

        const testBlocks = [];
        const allMissingDependencies = [];

        for (const [index, scenario] of scenarios.entries()) {

            console.log(`[${index + 1}/${scenarios.length}] Generating: ${scenario.title}`);

            const result = await generateTestBlock(scenario.text, pageObjectCode);

            testBlocks.push(result.testBlock);

            if (result.missingDependencies.length > 0) {
                allMissingDependencies.push({
                    scenario: scenario.title,
                    missing: result.missingDependencies
                });
            }
        }

        const fileContent =
            `const { test, expect } = require('@playwright/test');\n` +
            `const { LoginPage } = require('${PAGE_OBJECT_IMPORT}');\n\n` +
            testBlocks.join('\n\n') +
            '\n';

        const outputDirectory = path.resolve('tests/generated');
        await fs.mkdir(outputDirectory, { recursive: true });

        const fileName = deriveSpecFileName(testPlanPath);
        const filePath = path.join(outputDirectory, fileName);

        await fs.writeFile(filePath, fileContent, 'utf-8');

        console.log('\n================================');
        console.log('Spec File Generated Successfully!');
        console.log('================================');
        console.log(`Saved at: ${filePath}`);

        if (allMissingDependencies.length > 0) {
            console.log('\n⚠ Missing dependencies reported by the generator:');
            allMissingDependencies.forEach(entry => {
                console.log(`  - ${entry.scenario}: ${entry.missing.join(', ')}`);
            });
            console.log('\nReview these before trusting the generated file.');
        }

        console.log('');

    } catch (error) {
        console.error('\nGenerator execution failed:');
        console.error(error.message);
        process.exitCode = 1;
    }
}

runGenerator();