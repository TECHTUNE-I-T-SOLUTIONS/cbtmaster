using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class StudentExam
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
        public int ExamId { get; set; }
        public Exam Exam { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? SubmittedAt { get; set; }
        public int RemainingTimeMinutes { get; set; }
        public bool IsCompleted { get; set; } = false;

        // Navigation
        public ICollection<Answer> Answers { get; set; }
    }
}