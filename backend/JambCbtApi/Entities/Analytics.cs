using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Analytics
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
        public int ExamId { get; set; }
        public Exam Exam { get; set; }
        public int QuestionId { get; set; }
        public Question Question { get; set; }
        public TimeSpan TimeSpent { get; set; }
        public bool IsCorrect { get; set; }
        public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
    }
}