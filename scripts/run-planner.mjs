import { generateTestPlan } from '../agents/planner/planner.mjs';

const requirement = `
Test the login functionality of a web application.

The login page contains:
- Email field
- Password field
- Login button

Users should be able to log in using valid credentials.
Invalid credentials should display an appropriate error.
`;

async function runPlanner() {

    const result = await generateTestPlan(requirement);

    console.log('\n========== GENERATED TEST PLAN ==========\n');

    console.log(result);

}

runPlanner().catch(console.error);
