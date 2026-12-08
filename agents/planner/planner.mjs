
import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';
import { plannerSystemPrompt } from './planner-prompt.mjs';

// Validate environment variables
if (!process.env.OPENROUTER_API_KEY?.trim()) {
    throw new Error('OPENROUTER_API_KEY is missing in .env file');
}

if (!process.env.OPENROUTER_MODEL?.trim()) {
    throw new Error('OPENROUTER_MODEL is missing in .env file');
}

// Initialize OpenRouter client
const client = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

export async function generateTestPlan(requirement) {

    try {
        console.log('Planner Agent started...');

        // Validate requirement
        if (!requirement || !requirement.trim()) {
            throw new Error('Test requirement cannot be empty');
        }

        // Call OpenRouter API
        const response = await client.chat.send({
            chatRequest: {
                model: process.env.OPENROUTER_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: plannerSystemPrompt
                    },
                    {
                        role: 'user',
                        content: `Analyze this requirement and create a test plan:\n\n${requirement}`
                    }
                ],
                stream: false,
                temperature: 0.6,
                max_tokens: 4000
            }
        });

        // Extract generated test plan
        const testPlan = response.choices?.[0]?.message?.content;

        // Validate API response
        if (!testPlan || typeof testPlan !== 'string') {
            throw new Error('Planner returned an empty or invalid response');
        }

        // Validate test plan structure
        const requiredSections = [
            '# Test Plan:',
            '## Requirement Understanding',
            '## Scenario:',
            '## Missing Information',
            '## Risk Areas'
        ];

        const missingSections = requiredSections.filter(
            section => !testPlan.includes(section)
        );

        if (missingSections.length > 0) {
            throw new Error(
                `Invalid test plan. Missing sections: ${missingSections.join(', ')}`
            );
        }

        // Validate individual scenarios
        const scenarios = testPlan.split('## Scenario:').slice(1);

        const requiredScenarioFields = [
            '**Test Objective:**',
            '**Priority:**',
            '**Preconditions:**',
            '**Test Steps:**',
            '**Expected Results:**'
        ];

        scenarios.forEach((scenario, index) => {

            const missingFields = requiredScenarioFields.filter(
                field => !scenario.includes(field)
            );

            if (missingFields.length > 0) {
                throw new Error(
                    `Scenario ${index + 1} is missing fields: ${missingFields.join(', ')}`
                );
            }
        });

        console.log(`Validated ${scenarios.length} test scenarios`);
        console.log('Planner Agent completed successfully!');

        return testPlan;

    } catch (error) {
        console.error('Planner Agent failed:', error.message);
        throw error;
    }
}
