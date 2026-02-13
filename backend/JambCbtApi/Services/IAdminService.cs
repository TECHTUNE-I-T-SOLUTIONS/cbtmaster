using JambCbtApi.DTOs;

namespace JambCbtApi.Services
{
    public interface IAdminService
    {
        Task<List<UserDto>> GetStudentsAsync(int limit);
        Task<SubjectDto> CreateSubjectAsync(CreateSubjectDto dto, int userId);
        Task<List<SubjectDto>> GetSubjectsAsync();
        Task<SubjectDto> UpdateSubjectAsync(int id, UpdateSubjectDto dto, int userId);
        Task<bool> DeleteSubjectAsync(int id, int userId);
        Task<QuestionDto> CreateQuestionAsync(CreateQuestionDto dto, int userId);
        Task<List<QuestionDto>> GetQuestionsAsync(int? subjectId, int page);
        Task<QuestionDto> UpdateQuestionAsync(int id, UpdateQuestionDto dto, int userId);
        Task<bool> DeleteQuestionAsync(int id, int userId);
        Task<string> BulkUploadQuestionsAsync(IFormFile file, int userId);
        Task<ExamDto> CreateExamAsync(CreateExamDto dto, int userId);
        Task<List<ExamDto>> GetExamsAsync();
        Task<ExamDto> UpdateExamAsync(int id, UpdateExamDto dto, int userId);
        Task<bool> DeleteExamAsync(int id, int userId);
        Task<object> GetReportsAsync(int? examId, DateTime? startDate, DateTime? endDate);
        Task<byte[]> ExportResultsAsync(int? examId);
        Task<List<LogDto>> GetLogsAsync();
        Task<SecuritySettingsDto> GetSecuritySettingsAsync();
        Task<bool> UpdateSecuritySettingsAsync(SecuritySettingsDto dto);
    }
}