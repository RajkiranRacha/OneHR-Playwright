
import { generateTestPlan } from '../agents/planner/planner.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';

// Convert requirement into a filename
function generateFileName(requirement) {

    return requirement
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 50) + '-test-plan.md';
}

async function runPlanner() {

    try {

        console.log('\n================================');
        console.log('       OneHR Test Planner');
        console.log('================================\n');

        // Step 1: Get requirement from terminal
        const requirement = process.argv.slice(2).join(' ').trim();

        if (!requirement) {
            throw new Error(
                'Please provide a requirement through the terminal.'
            );
        }

        console.log('Requirement received:');
        console.log(requirement);

        // Step 2: Generate test plan
        const testPlan = await generateTestPlan(requirement);

        // Step 3: Create test-plans directory
        const outputDirectory = path.resolve('test-plans');

        await fs.mkdir(outputDirectory, {
            recursive: true
        });

        // Step 4: Generate filename
        const fileName = generateFileName(requirement);

        const filePath = path.join(
            outputDirectory,
            fileName
        );

        // Step 5: Save generated test plan
        await fs.writeFile(
            filePath,
            testPlan,
            'utf-8'
        );

        console.log('\n================================');
        console.log('Test Plan Generated Successfully!');
        console.log('================================');
        console.log(`Saved at: ${filePath}\n`);

    } catch (error) {

        console.error('\nPlanner execution failed:');
        console.error(error.message);

        process.exitCode = 1;
    }
}

runPlanner();
