using System.Security.Claims;
using JambCbtApi.DTOs;
using JambCbtApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JambCbtApi.Controllers
{
    [ApiController]
    [Route("api/student")]
    [Authorize(Policy = "StudentOnly")]
    public class StudentController : ControllerBase
    {
        private readonly IStudentService _studentService;

        public StudentController(IStudentService studentService)
        {
            _studentService = studentService;
        }

        [HttpGet("subjects")]
        public async Task<IActionResult> GetSubjects()
        {
            var subjects = await _studentService.GetSubjectsAsync();
            return Ok(subjects);
        }

        [HttpGet("exams")]
        public async Task<IActionResult> GetExams([FromQuery] int limit = 10)
        {
            var exams = await _studentService.GetExamsAsync(limit);
            return Ok(exams);
        }

        [HttpPost("exams/{examId}/start")]
        public async Task<IActionResult> StartExam(int examId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var session = await _studentService.StartExamAsync(examId, userId);
            return Ok(session);
        }

        [HttpPost("exams/{studentExamId}/answers")]
        public async Task<IActionResult> SubmitAnswer(int studentExamId, [FromBody] SubmitAnswerDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            await _studentService.SubmitAnswerAsync(studentExamId, dto, userId);
            return Ok(new { Message = "Answer saved" });
        }

        [HttpPost("exams/{examId}/submit")]
        public async Task<IActionResult> SubmitExam(int examId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var result = await _studentService.SubmitExamAsync(examId, userId);
            return Ok(result);
        }

        [HttpPost("exams/{studentExamId}/timeout")]
        public async Task<IActionResult> TimeoutExam(int studentExamId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var result = await _studentService.SubmitExamAsync(studentExamId, userId);
            return Ok(result);
        }

        [HttpGet("results")]
        public async Task<IActionResult> GetResults([FromQuery] int? examId, [FromQuery] int limit = 100)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var results = await _studentService.GetResultsAsync(userId, examId, limit);
            return Ok(results);
        }

        [HttpGet("analytics")]
        public async Task<IActionResult> GetAnalytics([FromQuery] int? examId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var analytics = await _studentService.GetAnalyticsAsync(userId, examId);
            return Ok(analytics);
        }

        [HttpGet("exams/{studentExamId}/review")]
        public async Task<IActionResult> ReviewExam(int studentExamId)
        {
            // Placeholder
            return Ok(new { Message = "Review data" });
        }

        [HttpPut("settings")]
        public async Task<IActionResult> UpdateSettings([FromBody] UpdateUserDto updateUserDto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var user = await _studentService.UpdateSettingsAsync(userId, updateUserDto);
            return Ok(user);
        }
    }
}