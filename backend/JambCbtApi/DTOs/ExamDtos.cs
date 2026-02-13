using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.DTOs
{
    public class ExamDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Subject { get; set; }
        public int DurationMinutes { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int TotalQuestions { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class QuestionDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
        public string Subject { get; set; }
        public List<OptionDto> Options { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class OptionDto
    {
        public int Id { get; set; }
        public string Text { get; set; }
    }

    public class SubmitAnswerDto
    {
        [Required]
        public int QuestionId { get; set; }
        [Required]
        public int SelectedOptionId { get; set; }
    }

    public class ResultDto
    {
        public int Id { get; set; }
        public int ExamId { get; set; }
        public decimal Score { get; set; }
        public string Grade { get; set; }
        public int CorrectAnswers { get; set; }
        public int WrongAnswers { get; set; }
        public int TotalQuestions { get; set; }
        public DateTime CompletedAt { get; set; }
    }

    public class SubjectDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class AnalyticsDto
    {
        public int Id { get; set; }
        public string ExamTitle { get; set; }
        public string QuestionText { get; set; }
        public TimeSpan TimeSpent { get; set; }
        public bool IsCorrect { get; set; }
        public DateTime RecordedAt { get; set; }
    }

    public class CreateSubjectDto
    {
        [Required]
        public string Name { get; set; }
        public string Description { get; set; }
    }

    public class UpdateSubjectDto
    {
        [Required]
        public string Name { get; set; }
        public string Description { get; set; }
    }

    public class CreateQuestionDto
    {
        [Required]
        public int SubjectId { get; set; }
        [Required]
        public string Text { get; set; }
        [Required]
        public List<CreateOptionDto> Options { get; set; }
    }

    public class CreateOptionDto
    {
        [Required]
        public string Text { get; set; }
        public bool IsCorrect { get; set; }
    }

    public class UpdateQuestionDto
    {
        [Required]
        public int SubjectId { get; set; }
        [Required]
        public string Text { get; set; }
        [Required]
        public List<UpdateOptionDto> Options { get; set; }
    }

    public class UpdateOptionDto
    {
        [Required]
        public string Text { get; set; }
        public bool IsCorrect { get; set; }
    }

    public class CreateExamDto
    {
        [Required]
        public string Title { get; set; }
        public string Description { get; set; }
        [Required]
        public int SubjectId { get; set; }
        [Required]
        public int DurationMinutes { get; set; }
        [Required]
        public DateTime StartTime { get; set; }
        [Required]
        public DateTime EndTime { get; set; }
        [Required]
        public List<int> QuestionIds { get; set; }
    }

    public class UpdateExamDto
    {
        [Required]
        public string Title { get; set; }
        public string Description { get; set; }
        [Required]
        public int SubjectId { get; set; }
        [Required]
        public int DurationMinutes { get; set; }
        [Required]
        public DateTime StartTime { get; set; }
        [Required]
        public DateTime EndTime { get; set; }
        [Required]
        public List<int> QuestionIds { get; set; }
    }

    public class SecuritySettingsDto
    {
        public int RateLimit { get; set; }
        public bool AntiCheat { get; set; }
    }

    public class ExamSessionDto
    {
        public int ExamId { get; set; }
        public string Title { get; set; }
        public int DurationMinutes { get; set; }
        public int RemainingTimeMinutes { get; set; }
        public List<QuestionDto> Questions { get; set; }
    }

    public class LogDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; }
        public string Action { get; set; }
        public string EntityType { get; set; }
        public int? EntityId { get; set; }
        public string Description { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}