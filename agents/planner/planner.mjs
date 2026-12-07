
import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';
import { plannerSystemPrompt } from './planner-prompt.mjs';

const client = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

export async function generateTestPlan(requirement) {

    try {
        console.log('Planner Agent started...');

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
                stream: false
            }
        });

        const testPlan = response.choices[0].message.content;

        console.log('Planner Agent completed!');

        return testPlan;

    } catch (error) {
        console.error('Planner Agent failed:', error);
        throw error;
    }
}
