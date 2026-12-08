import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';
import { generatorSystemPrompt } from './generator-prompt.mjs';

if (!process.env.OPENROUTER_API_KEY?.trim()) {
    throw new Error('OPENROUTER_API_KEY is missing in .env file');
}

if (!process.env.OPENROUTER_MODEL?.trim()) {
    throw new Error('OPENROUTER_MODEL is missing in .env file');
}

const client = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

export function splitScenarios(testPlan) {

    const rawChunks = testPlan.split('## Scenario:').slice(1);

    return rawChunks.map(chunk => {

        const boundary = chunk.search(/\n## (Missing Information|Risk Areas)/);
        const scenarioText = boundary === -1 ? chunk : chunk.slice(0, boundary);
        const title = scenarioText.trim().split('\n')[0].trim();

        return {
            title,
            text: `## Scenario:${scenarioText}`.trim()
        };
    });
}

export async function generateTestBlock(scenarioText, pageObjectCode) {

    try {
        console.log('Generator Agent started...');

        if (!scenarioText || !scenarioText.trim()) {
            throw new Error('Scenario text cannot be empty');
        }

        const userMessage =
            `Here is the Page Object you must use (do not invent locators or methods outside this file):\n\n${pageObjectCode}\n\n` +
            `Here is the scenario to convert into a Playwright test() block:\n\n${scenarioText}`;

        const response = await client.chat.send({
            chatRequest: {
                model: process.env.OPENROUTER_MODEL,
                messages: [
                    { role: 'system', content: generatorSystemPrompt },
                    { role: 'user', content: userMessage }
                ],
                stream: false,
                temperature: 0.2,
                max_tokens: 2000
            }
        });

        const raw = response.choices?.[0]?.message?.content;

        if (!raw || typeof raw !== 'string') {
            throw new Error('Generator returned an empty or invalid response');
        }

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (parseError) {
            throw new Error(`Generator did not return valid JSON. Raw response:\n${raw}`);
        }

        if (!parsed.testBlock || typeof parsed.testBlock !== 'string') {
            throw new Error('Generator response is missing a valid "testBlock" field');
        }

        if (!Array.isArray(parsed.missingDependencies)) {
            throw new Error('Generator response is missing a valid "missingDependencies" array');
        }

        console.log('Generator Agent completed successfully!');

        return parsed;

    } catch (error) {
        console.error('Generator Agent failed:', error.message);
        throw error;
    }
}