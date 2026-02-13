using JambCbtApi.DTOs;
using JambCbtApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JambCbtApi.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Policy = "AdminOnly")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpGet("students")]
        public async Task<IActionResult> GetStudents([FromQuery] int limit = 10)
        {
            var students = await _adminService.GetStudentsAsync(limit);
            return Ok(students);
        }

        [HttpPost("subjects")]
        public async Task<IActionResult> CreateSubject([FromBody] CreateSubjectDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var subject = await _adminService.CreateSubjectAsync(dto, userId);
            return Ok(subject);
        }

        [HttpGet("subjects")]
        public async Task<IActionResult> GetSubjects()
        {
            var subjects = await _adminService.GetSubjectsAsync();
            return Ok(subjects);
        }

        [HttpPut("subjects/{id}")]
        public async Task<IActionResult> UpdateSubject(int id, [FromBody] UpdateSubjectDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var subject = await _adminService.UpdateSubjectAsync(id, dto, userId);
            return Ok(subject);
        }

        [HttpDelete("subjects/{id}")]
        public async Task<IActionResult> DeleteSubject(int id)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var success = await _adminService.DeleteSubjectAsync(id, userId);
            return success ? Ok(new { Message = "Subject deleted" }) : NotFound();
        }

        [HttpPost("questions")]
        public async Task<IActionResult> CreateQuestion([FromBody] CreateQuestionDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var question = await _adminService.CreateQuestionAsync(dto, userId);
            return Ok(question);
        }

        [HttpGet("questions")]
        public async Task<IActionResult> GetQuestions([FromQuery] int? subjectId, [FromQuery] int page = 1)
        {
            var questions = await _adminService.GetQuestionsAsync(subjectId, page);
            return Ok(questions);
        }

        [HttpPut("questions/{id}")]
        public async Task<IActionResult> UpdateQuestion(int id, [FromBody] UpdateQuestionDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var question = await _adminService.UpdateQuestionAsync(id, dto, userId);
            return Ok(question);
        }

        [HttpDelete("questions/{id}")]
        public async Task<IActionResult> DeleteQuestion(int id)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var success = await _adminService.DeleteQuestionAsync(id, userId);
            return success ? Ok(new { Message = "Question deleted" }) : NotFound();
        }

        [HttpPost("questions/bulk-upload")]
        public async Task<IActionResult> BulkUploadQuestions([FromForm] IFormFile file)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var result = await _adminService.BulkUploadQuestionsAsync(file, userId);
            return Ok(new { Message = result });
        }

        [HttpPost("exams")]
        public async Task<IActionResult> CreateExam([FromBody] CreateExamDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var exam = await _adminService.CreateExamAsync(dto, userId);
            return Ok(exam);
        }

        [HttpGet("exams")]
        public async Task<IActionResult> GetExams()
        {
            var exams = await _adminService.GetExamsAsync();
            return Ok(exams);
        }

        [HttpPut("exams/{id}")]
        public async Task<IActionResult> UpdateExam(int id, [FromBody] UpdateExamDto dto)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var exam = await _adminService.UpdateExamAsync(id, dto, userId);
            return Ok(exam);
        }

        [HttpDelete("exams/{id}")]
        public async Task<IActionResult> DeleteExam(int id)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var userId)) return Unauthorized();
            var success = await _adminService.DeleteExamAsync(id, userId);
            return success ? Ok(new { Message = "Exam deleted" }) : NotFound();
        }

        [HttpGet("reports")]
        public async Task<IActionResult> GetReports([FromQuery] int? examId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var reports = await _adminService.GetReportsAsync(examId, startDate, endDate);
            return Ok(reports);
        }

        [HttpGet("results/export")]
        public async Task<IActionResult> ExportResults([FromQuery] int? examId)
        {
            var csv = await _adminService.ExportResultsAsync(examId);
            return File(csv, "text/csv", "results.csv");
        }

        [HttpGet("logs")]
        public async Task<IActionResult> GetLogs()
        {
            var logs = await _adminService.GetLogsAsync();
            return Ok(logs);
        }

        [HttpGet("security")]
        public async Task<IActionResult> GetSecuritySettings()
        {
            var settings = await _adminService.GetSecuritySettingsAsync();
            return Ok(settings);
        }

        [HttpPut("security")]
        public async Task<IActionResult> UpdateSecuritySettings([FromBody] SecuritySettingsDto dto)
        {
            var success = await _adminService.UpdateSecuritySettingsAsync(dto);
            return success ? Ok(new { Message = "Settings updated" }) : BadRequest();
        }
    }
}