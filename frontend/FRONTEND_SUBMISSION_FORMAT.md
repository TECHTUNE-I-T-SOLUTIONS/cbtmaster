# Frontend Exam Submission Format

## Problem Fixed
The frontend was NOT sending answers to the backend during exam submission. This has been fixed.

## Current Submission Flow

### 1. Start Exam
**Request:**
```
POST /api/student/exams/{examId}/start
```

**Response:**
```json
{
  "sessionId": "3",
  "examId": 3,
  "title": "English Language",
  "durationMinutes": 60,
  "questions": [
    {
      "id": 1,
      "text": "What is the meaning of 'ubiquitous'?",
      "options": [
        {
          "id": 1,
          "text": "Everywhere at once"
        },
        {
          "id": 2,
          "text": "Rarely found"
        },
        // ... more options
      ]
    },
    // ... more questions
  ]
}
```

### 2. Student Answers Questions (Frontend Only)
Answers are stored in **Zustand store**:
```typescript
answers = {
  "1": "1",      // Question 1 -> Selected Option 1
  "2": "3",      // Question 2 -> Selected Option 3
  "4": "2",      // Question 4 -> Selected Option 2
}
```

Currently, **NOT sent to backend until final submit** (this is the issue we fixed).

### 3. Final Submission (NOW FIXED)
**Request:**
```
POST /api/student/exams/{sessionId}/submit
Content-Type: application/json

{
  "answers": {
    "1": "1",
    "2": "3",
    "4": "2"
  }
}
```

**Response Expected:**
```json
{
  "id": 1,
  "examId": 3,
  "score": 75.0,
  "grade": "A",
  "correctAnswers": 15,
  "wrongAnswers": 5,
  "totalQuestions": 20,
  "completedAt": "2026-02-12T21:30:00Z"
}
```

## Backend Action Required

The `POST /api/student/exams/{sessionId}/submit` endpoint needs to:

1. **Receive** the answers object from request body
2. **Load** the exam data and correct answers
3. **Grade** each answer:
   ```csharp
   int correctCount = 0;
   foreach (var answer in answers)
   {
       var questionId = int.Parse(answer.Key);
       var selectedOptionId = int.Parse(answer.Value);
       
       var correctAnswerId = exam.Questions
           .First(q => q.Id == questionId)
           .CorrectAnswerId;
       
       if (selectedOptionId == correctAnswerId)
           correctCount++;
   }
   ```
4. **Calculate** score and grade:
   ```csharp
   int totalQuestions = exam.Questions.Count;
   int wrongAnswers = totalQuestions - correctCount;
   decimal score = (decimal)correctCount / totalQuestions * 100;
   string grade = score >= 50 ? "A" : "F"; // Your grading logic
   ```
5. **Save** Result with correct values:
   ```csharp
   var result = new Result
   {
       StudentId = studentId,
       ExamId = exam.Id,
       TotalQuestions = totalQuestions,      // NOT 0!
       CorrectAnswers = correctCount,        // NOT 0!
       WrongAnswers = wrongAnswers,          // NOT 0!
       Score = score,                        // NOT 0!
       Grade = grade,                        // NOT 'F'!
       CompletedAt = DateTime.UtcNow
   };
   ```

## Current Issue in DB

Database is saving:
```sql
INSERT INTO Results (...) VALUES 
  (StudentId=3, ExamId=3, TotalQuestions=0, CorrectAnswers=0, WrongAnswers=0, Score=0.00, Grade='F');
```

This suggests the backend endpoint is:
- NOT receiving the answers
- NOT grading the exam
- NOT calculating the score

## Frontend Changes Made (v1.1)

✅ **api.ts Line 175**: Updated `submitExam` to accept answers parameter
```typescript
submitExam: async (studentExamId: number, answers?: Record<string, string>) => {
  return await api.post(`/student/exams/${studentExamId}/submit`, {
    answers: answers || {}
  });
}
```

✅ **ExamEngine.tsx Line 183**: Now passing answers to submitExam
```typescript
const response = await studentAPI.submitExam(parseInt(sessionId), answers)
```

With these changes, the backend will now receive the answers in the submission request. The backend needs to be updated to process them.
