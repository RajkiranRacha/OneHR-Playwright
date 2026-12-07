
import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';

const client = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

async function testConnection() {
    try {
        const response = await client.chat.send({
            chatRequest: {
                model: process.env.OPENROUTER_MODEL,
                messages: [
                    {
                        role: 'user',
                        content: 'Explain what a Playwright test is in two sentences.'
                    }
                ],
                stream: false
            }
        });

        console.log('OpenRouter connection successful!');
        console.log('Model:', process.env.OPENROUTER_MODEL);
        console.log('AI Response:', response.choices[0].message.content);

    } catch (error) {
        console.error('OpenRouter connection failed:', error);
    }
}

testConnection();
