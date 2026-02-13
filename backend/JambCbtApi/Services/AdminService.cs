using JambCbtApi.Data;
using JambCbtApi.DTOs;
using JambCbtApi.Entities;
using JambCbtApi.Repositories;
using Microsoft.EntityFrameworkCore;
using System.Text;

namespace JambCbtApi.Services
{
    public class AdminService : IAdminService
    {
        private readonly IRepository<User> _userRepository;
        private readonly IRepository<Subject> _subjectRepository;
        private readonly IRepository<Question> _questionRepository;
        private readonly IRepository<Exam> _examRepository;
        private readonly IRepository<Result> _resultRepository;
        private readonly IRepository<Log> _logRepository;
        private readonly AppDbContext _context;

        public AdminService(
            IRepository<User> userRepository,
            IRepository<Subject> subjectRepository,
            IRepository<Question> questionRepository,
            IRepository<Exam> examRepository,
            IRepository<Result> resultRepository,
            IRepository<Log> logRepository,
            AppDbContext context)
        {
            _userRepository = userRepository;
            _subjectRepository = subjectRepository;
            _questionRepository = questionRepository;
            _examRepository = examRepository;
            _resultRepository = resultRepository;
            _logRepository = logRepository;
            _context = context;
        }

        public async Task<List<UserDto>> GetStudentsAsync(int limit)
        {
            var users = await _context.Users.Include(u => u.Role).Where(u => u.Role.Name == "Student").Take(limit).ToListAsync();
            return users.Select(u => new UserDto
            {
                Id = u.Id,
                Email = u.Email,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Role = u.Role.Name,
                CreatedAt = u.CreatedAt
            }).ToList();
        }

        public async Task<SubjectDto> CreateSubjectAsync(CreateSubjectDto dto, int userId)
        {
            var subject = new Subject
            {
                Name = dto.Name,
                Description = dto.Description
            };
            await _subjectRepository.AddAsync(subject);
            await _subjectRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "CREATE", "Subject", subject.Id, $"Created subject {subject.Name}", "Success");
            return new SubjectDto { Id = subject.Id, Name = subject.Name, Description = subject.Description, CreatedAt = subject.CreatedAt };
        }

        public async Task<List<SubjectDto>> GetSubjectsAsync()
        {
            var subjects = await _subjectRepository.GetAllAsync();
            return subjects.Select(s => new SubjectDto { Id = s.Id, Name = s.Name, Description = s.Description, CreatedAt = s.CreatedAt }).ToList();
        }

        public async Task<SubjectDto> UpdateSubjectAsync(int id, UpdateSubjectDto dto, int userId)
        {
            var subject = await _subjectRepository.GetByIdAsync(id);
            if (subject == null) throw new Exception("Subject not found");
            subject.Name = dto.Name;
            subject.Description = dto.Description;
            await _subjectRepository.UpdateAsync(subject);
            await _subjectRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "UPDATE", "Subject", id, $"Updated subject {subject.Name}", "Success");
            return new SubjectDto { Id = subject.Id, Name = subject.Name, Description = subject.Description, CreatedAt = subject.CreatedAt };
        }

        public async Task<bool> DeleteSubjectAsync(int id, int userId)
        {
            var subject = await _subjectRepository.GetByIdAsync(id);
            if (subject == null) return false;
            await _subjectRepository.DeleteAsync(subject);
            await _subjectRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "DELETE", "Subject", id, $"Deleted subject {subject.Name}", "Success");
            return true;
        }

        public async Task<QuestionDto> CreateQuestionAsync(CreateQuestionDto dto, int userId)
        {
            var question = new Question
            {
                SubjectId = dto.SubjectId,
                Text = dto.Text,
                ExamId = null // Not assigned to exam yet
            };
            await _questionRepository.AddAsync(question);
            await _questionRepository.SaveChangesAsync();  // Save question first to get Id
            foreach (var opt in dto.Options)
            {
                var option = new Option
                {
                    QuestionId = question.Id,  // Now has Id
                    Text = opt.Text,
                    IsCorrect = opt.IsCorrect
                };
                await _context.Options.AddAsync(option);
            }
            await _questionRepository.SaveChangesAsync();  // Save options
            var subject = await _subjectRepository.GetByIdAsync(dto.SubjectId);
            await LogActivityAsync(userId, "CREATE", "Question", question.Id, $"Created question {question.Text}", "Success");
            return new QuestionDto { Id = question.Id, Text = question.Text, Subject = subject.Name, Options = dto.Options.Select(o => new OptionDto { Text = o.Text }).ToList(), CreatedAt = question.CreatedAt };
        }

        public async Task<List<QuestionDto>> GetQuestionsAsync(int? subjectId, int page)
        {
            var query = _context.Questions.Include(q => q.Options).Include(q => q.Subject).Where(q => !subjectId.HasValue || q.SubjectId == subjectId);
            var questions = await query.Skip((page - 1) * 10).Take(10).ToListAsync();
            return questions.Select(q => new QuestionDto
            {
                Id = q.Id,
                Text = q.Text,
                Subject = q.Subject.Name,
                Options = q.Options.Select(o => new OptionDto { Id = o.Id, Text = o.Text }).ToList(),
                CreatedAt = q.CreatedAt
            }).ToList();
        }

        public async Task<QuestionDto> UpdateQuestionAsync(int id, UpdateQuestionDto dto, int userId)
        {
            var question = await _context.Questions.Include(q => q.Options).FirstOrDefaultAsync(q => q.Id == id);
            if (question == null) throw new Exception("Question not found");
            question.SubjectId = dto.SubjectId;
            question.Text = dto.Text;
            // Update options
            _context.Options.RemoveRange(question.Options);
            foreach (var opt in dto.Options)
            {
                var option = new Option
                {
                    QuestionId = question.Id,
                    Text = opt.Text,
                    IsCorrect = opt.IsCorrect
                };
                await _context.Options.AddAsync(option);
            }
            await _questionRepository.UpdateAsync(question);
            await _questionRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "UPDATE", "Question", id, $"Updated question {question.Text}", "Success");
            return new QuestionDto { Id = question.Id, Text = question.Text, Subject = question.Subject.Name, Options = dto.Options.Select(o => new OptionDto { Text = o.Text }).ToList(), CreatedAt = question.CreatedAt };
        }

        public async Task<bool> DeleteQuestionAsync(int id, int userId)
        {
            var question = await _questionRepository.GetByIdAsync(id);
            if (question == null) return false;
            await _questionRepository.DeleteAsync(question);
            await _questionRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "DELETE", "Question", id, $"Deleted question {question.Text}", "Success");
            return true;
        }

        public async Task<string> BulkUploadQuestionsAsync(IFormFile file, int userId)
        {
            // Simple CSV parser placeholder
            using var reader = new StreamReader(file.OpenReadStream());
            var content = await reader.ReadToEndAsync();
            var lines = content.Split('\n');
            foreach (var line in lines.Skip(1))
            {
                var parts = line.Split(',');
                if (parts.Length >= 5)
                {
                    var question = new Question
                    {
                        SubjectId = int.Parse(parts[0]),
                        Text = parts[1]
                    };
                    await _questionRepository.AddAsync(question);
                    for (int i = 2; i < parts.Length; i += 2)
                    {
                        var option = new Option
                        {
                            QuestionId = question.Id,
                            Text = parts[i],
                            IsCorrect = parts[i + 1] == "1"
                        };
                        await _context.Options.AddAsync(option);
                    }
                }
            }
            await _questionRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "BULK_UPLOAD", "Question", null, $"Bulk uploaded questions from {file.FileName}", "Success");
            return "Uploaded";
        }

        public async Task<ExamDto> CreateExamAsync(CreateExamDto dto, int userId)
        {
            var exam = new Exam
            {
                Title = dto.Title,
                Description = dto.Description,
                SubjectId = dto.SubjectId,
                DurationMinutes = dto.DurationMinutes,
                StartTime = dto.StartTime,
                EndTime = dto.EndTime,
                TotalQuestions = dto.QuestionIds.Count,
                IsActive = true
            };
            await _context.Exams.AddAsync(exam);
            await _context.SaveChangesAsync(); // Save exam first to get Id and commit

            foreach (var qid in dto.QuestionIds)
            {
                var question = await _context.Questions.FindAsync(qid);
                if (question != null && question.SubjectId == exam.SubjectId)
                {
                    question.ExamId = exam.Id;
                    _context.Questions.Update(question);
                }
            }
            await _context.SaveChangesAsync(); // Save question updates

            var subject = await _subjectRepository.GetByIdAsync(exam.SubjectId);
            await LogActivityAsync(userId, "CREATE", "Exam", exam.Id, $"Created exam {exam.Title}", "Success");
            return new ExamDto
            {
                Id = exam.Id,
                Title = exam.Title,
                Description = exam.Description,
                Subject = subject.Name,
                DurationMinutes = exam.DurationMinutes,
                StartTime = exam.StartTime,
                EndTime = exam.EndTime,
                TotalQuestions = exam.TotalQuestions,
                CreatedAt = exam.CreatedAt
            };
        }

        public async Task<List<ExamDto>> GetExamsAsync()
        {
            var exams = await _context.Exams.Include(e => e.Subject).ToListAsync();
            return exams.Select(e => new ExamDto
            {
                Id = e.Id,
                Title = e.Title,
                Description = e.Description,
                Subject = e.Subject.Name,
                DurationMinutes = e.DurationMinutes,
                StartTime = e.StartTime,
                EndTime = e.EndTime,
                TotalQuestions = e.TotalQuestions,
                CreatedAt = e.CreatedAt
            }).ToList();
        }

        public async Task<ExamDto> UpdateExamAsync(int id, UpdateExamDto dto, int userId)
        {
            var exam = await _examRepository.GetByIdAsync(id);
            if (exam == null) throw new Exception("Exam not found");
            exam.Title = dto.Title;
            exam.Description = dto.Description;
            exam.SubjectId = dto.SubjectId;
            exam.DurationMinutes = dto.DurationMinutes;
            exam.StartTime = dto.StartTime;
            exam.EndTime = dto.EndTime;
            exam.TotalQuestions = dto.QuestionIds.Count;
            await _examRepository.UpdateAsync(exam);
            // Update questions
            var existingQuestions = await _context.Questions.Where(q => q.ExamId == id).ToListAsync();
            foreach (var q in existingQuestions)
            {
                q.ExamId = 0;
                await _questionRepository.UpdateAsync(q);
            }
            foreach (var qid in dto.QuestionIds)
            {
                var question = await _context.Questions.FirstOrDefaultAsync(q => q.Id == qid);
                if (question != null)
                {
                    question.ExamId = exam.Id;
                    await _questionRepository.UpdateAsync(question);
                }
            }
            await _examRepository.SaveChangesAsync();
            var subject = await _subjectRepository.GetByIdAsync(exam.SubjectId);
            await LogActivityAsync(userId, "UPDATE", "Exam", id, $"Updated exam {exam.Title}", "Success");
            return new ExamDto
            {
                Id = exam.Id,
                Title = exam.Title,
                Description = exam.Description,
                Subject = subject.Name,
                DurationMinutes = exam.DurationMinutes,
                StartTime = exam.StartTime,
                EndTime = exam.EndTime,
                TotalQuestions = exam.TotalQuestions,
                CreatedAt = exam.CreatedAt
            };
        }

        public async Task<bool> DeleteExamAsync(int id, int userId)
        {
            var exam = await _examRepository.GetByIdAsync(id);
            if (exam == null) return false;
            await _examRepository.DeleteAsync(exam);
            await _examRepository.SaveChangesAsync();
            await LogActivityAsync(userId, "DELETE", "Exam", id, $"Deleted exam {exam.Title}", "Success");
            return true;
        }

        public async Task<object> GetReportsAsync(int? examId, DateTime? startDate, DateTime? endDate)
        {
            var query = _context.Results.Where(r => (!examId.HasValue || r.ExamId == examId) &&
                             (!startDate.HasValue || r.CompletedAt >= startDate) &&
                             (!endDate.HasValue || r.CompletedAt <= endDate));
            var results = await query.ToListAsync();
            var avgScore = results.Any() ? results.Average(r => r.Score) : 0;
            var passRate = results.Any() ? (decimal)results.Count(r => r.Score >= 50) / results.Count * 100 : 0;
            return new { AvgScore = avgScore, PassRate = passRate, TotalResults = results.Count };
        }

        public async Task<byte[]> ExportResultsAsync(int? examId)
        {
            var results = await _context.Results.Include(r => r.Student).Include(r => r.Exam).Where(r => !examId.HasValue || r.ExamId == examId).ToListAsync();
            var csv = "Student,Exam,Score,Grade,CompletedAt\n";
            foreach (var r in results)
            {
                csv += $"{r.Student.Email},{r.Exam.Title},{r.Score},{r.Grade},{r.CompletedAt}\n";
            }
            return Encoding.UTF8.GetBytes(csv);
        }

        public async Task<List<LogDto>> GetLogsAsync()
        {
            var logDtos = await _context.Logs
                .OrderByDescending(l => l.CreatedAt)
                .Take(100)
                .Join(_context.Users, l => l.UserId, u => u.Id, (l, u) => new LogDto
                {
                    Id = l.Id,
                    UserId = l.UserId,
                    UserName = (u.FirstName ?? "") + " " + (u.LastName ?? ""),
                    Action = l.Action,
                    EntityType = l.EntityType,
                    EntityId = l.EntityId,
                    Description = l.Description ?? "",
                    Status = l.Status,
                    CreatedAt = l.CreatedAt
                })
                .ToListAsync();
            return logDtos;
        }

        public Task<SecuritySettingsDto> GetSecuritySettingsAsync()
        {
            // Placeholder
            return Task.FromResult(new SecuritySettingsDto { RateLimit = 100, AntiCheat = true });
        }

        public Task<bool> UpdateSecuritySettingsAsync(SecuritySettingsDto dto)
        {
            // Placeholder
            return Task.FromResult(true);
        }

        private async Task LogActivityAsync(int userId, string action, string entityType, int? entityId, string description, string status, string? details = null, string? ipAddress = null)
        {
            var log = new Log
            {
                UserId = userId,
                Action = action,
                EntityType = entityType,
                EntityId = entityId,
                Description = description,
                Status = status,
                Details = details,
                IpAddress = ipAddress,
                CreatedAt = DateTime.UtcNow
            };
            await _logRepository.AddAsync(log);
            await _logRepository.SaveChangesAsync();
        }
    }
}