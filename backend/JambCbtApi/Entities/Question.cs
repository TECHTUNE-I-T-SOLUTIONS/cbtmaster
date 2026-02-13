using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Question
    {
        public int Id { get; set; }
        [Required]
        public string Text { get; set; }
        public int SubjectId { get; set; }
        public Subject Subject { get; set; }
        public int? ExamId { get; set; } // Made nullable
        public Exam? Exam { get; set; } // Made nullable
        public string QuestionType { get; set; } = "MCQ"; // MCQ, etc.
        public int CorrectOptionId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public ICollection<Option> Options { get; set; }
        public ICollection<Answer> Answers { get; set; }
    }
}