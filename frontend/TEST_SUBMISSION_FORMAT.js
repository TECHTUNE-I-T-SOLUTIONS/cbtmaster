// Browser Console Test - Copy and paste this to verify exam submission format

// Simulate what the frontend sends
const testAnswers = {
  "1": "1",    // Q1 -> Option 1
  "2": "3",    // Q2 -> Option 3  
  "3": "2",    // Q3 -> Option 2
  "4": "4",    // Q4 -> Option 4
};

const testPayload = {
  answers: testAnswers
};

console.log('=== EXAM SUBMISSION TEST PAYLOAD ===');
console.log('Endpoint: POST /api/student/exams/{sessionId}/submit');
console.log('Headers: { Authorization: Bearer <token>, Content-Type: application/json }');
console.log('Body:', JSON.stringify(testPayload, null, 2));
console.log('Total Questions Answered:', Object.keys(testAnswers).length);
console.log('=== END TEST ===');

// Expected Backend Processing
console.log('\n=== EXPECTED BACKEND LOGIC ===');
console.log(`
// Backend should:
1. Parse answers from request body
2. For each answer:
   - Find correct answer for the question
   - Compare with student's answer
   - Increment correctCount if match
3. Calculate:
   - totalQuestions = exam.questions.length
   - correctAnswers = count of correct answers
   - wrongAnswers = totalQuestions - correctAnswers
   - score = (correctAnswers / totalQuestions) * 100
4. Save to Results table with these values
`);
