using JambCbtApi.DTOs;
using System;
using System.Collections.Generic;

namespace JambCbtApi.Services
{
    public class StudentExamDto
    {
        public int Id { get; set; }
        public int ExamId { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public int DurationMinutes { get; set; }
        public int RemainingTimeMinutes { get; set; }
        public DateTime StartedAt { get; set; }
        public List<QuestionDto> Questions { get; set; }
    }

    public class AnalyticsDto
    {
        public int TotalExams { get; set; }
        public int CompletedExams { get; set; }
        public double AverageScore { get; set; }
        public string? BestGrade { get; set; }
        public List<SubjectPerformanceDto>? SubjectPerformance { get; set; }
    }

    public class SubjectPerformanceDto
    {
        public string? Subject { get; set; }
        public int ExamsTaken { get; set; }
        public double AverageScore { get; set; }
    }

    public interface IStudentService
    {
        Task<List<JambCbtApi.DTOs.ExamDto>> GetExamsAsync(int limit);
        Task<StudentExamDto> StartExamAsync(int examId, int studentId);
        Task SubmitAnswerAsync(int studentExamId, JambCbtApi.DTOs.SubmitAnswerDto dto, int studentId);
        Task<JambCbtApi.DTOs.ResultDto> SubmitExamAsync(int examId, int studentId);
        Task<List<JambCbtApi.DTOs.ResultDto>> GetResultsAsync(int studentId, int? examId, int limit);
        Task<AnalyticsDto> GetAnalyticsAsync(int studentId, int? examId);
        Task<JambCbtApi.DTOs.UserDto> UpdateSettingsAsync(int userId, JambCbtApi.DTOs.UpdateUserDto updateUserDto);
        Task<List<JambCbtApi.DTOs.SubjectDto>> GetSubjectsAsync();
    }
}