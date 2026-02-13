using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Result
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public User Student { get; set; }
        public int ExamId { get; set; }
        public Exam Exam { get; set; }
        public int TotalQuestions { get; set; }
        public int CorrectAnswers { get; set; }
        public int WrongAnswers { get; set; }
        public decimal Score { get; set; }
        public string Grade { get; set; }
        public DateTime CompletedAt { get; set; }
    }
}