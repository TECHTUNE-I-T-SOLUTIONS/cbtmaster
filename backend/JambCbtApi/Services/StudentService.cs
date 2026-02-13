using JambCbtApi.Data;
using JambCbtApi.DTOs;
using JambCbtApi.Entities;
using JambCbtApi.Repositories;
using Microsoft.EntityFrameworkCore;

namespace JambCbtApi.Services
{
    public class StudentService : IStudentService
    {
        private readonly IRepository<Subject> _subjectRepository;
        private readonly IRepository<Exam> _examRepository;
        private readonly IRepository<StudentExam> _studentExamRepository;
        private readonly IRepository<Answer> _answerRepository;
        private readonly IRepository<Result> _resultRepository;
        private readonly IRepository<Analytics> _analyticsRepository;
        private readonly IRepository<User> _userRepository;
        private readonly AppDbContext _context;

        public StudentService(
            IRepository<Subject> subjectRepository,
            IRepository<Exam> examRepository,
            IRepository<StudentExam> studentExamRepository,
            IRepository<Answer> answerRepository,
            IRepository<Result> resultRepository,
            IRepository<Analytics> analyticsRepository,
            IRepository<User> userRepository,
            AppDbContext context)
        {
            _subjectRepository = subjectRepository;
            _examRepository = examRepository;
            _studentExamRepository = studentExamRepository;
            _answerRepository = answerRepository;
            _resultRepository = resultRepository;
            _analyticsRepository = analyticsRepository;
            _userRepository = userRepository;
            _context = context;
        }

        public async Task<List<JambCbtApi.DTOs.SubjectDto>> GetSubjectsAsync()
        {
            var subjects = await _context.Subjects.ToListAsync();
            return subjects.Select(s => new JambCbtApi.DTOs.SubjectDto
            {
                Id = s.Id,
                Name = s.Name,
                Description = s.Description,
                CreatedAt = s.CreatedAt
            }).ToList();
        }

        public async Task<List<JambCbtApi.DTOs.ExamDto>> GetExamsAsync(int limit)
        {
            var exams = await _context.Exams.Include(e => e.Subject).Where(e => e.IsActive && e.StartTime <= DateTime.UtcNow && e.EndTime > DateTime.UtcNow).Take(limit).ToListAsync();
            return exams.Select(e => new JambCbtApi.DTOs.ExamDto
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

        public async Task<JambCbtApi.Services.StudentExamDto> StartExamAsync(int examId, int studentId)
        {
            var exam = await _context.Exams.Include(e => e.Questions).ThenInclude(q => q.Options).FirstOrDefaultAsync(e => e.Id == examId);
            if (exam == null) throw new Exception("Exam not found");

            var existingSession = await _context.StudentExams.FirstOrDefaultAsync(se => se.StudentId == studentId && se.ExamId == examId);
            if (existingSession != null)
            {
                if (existingSession.IsCompleted)
                {
                    throw new Exception("Exam already completed");
                }
                // Resume existing session
                var dto = new JambCbtApi.Services.StudentExamDto
                {
                    Id = existingSession.Id,
                    ExamId = exam.Id,
                    Title = exam.Title,
                    Description = exam.Description,
                    DurationMinutes = exam.DurationMinutes,
                    RemainingTimeMinutes = existingSession.RemainingTimeMinutes,
                    StartedAt = existingSession.StartedAt,
                    Questions = exam.Questions.Select(q => new JambCbtApi.DTOs.QuestionDto
                    {
                        Id = q.Id,
                        Text = q.Text,
                        Options = q.Options.Select(o => new JambCbtApi.DTOs.OptionDto { Id = o.Id, Text = o.Text }).ToList()
                    }).ToList()
                };
                return dto;
            }

            // Check if exam is active and within time
            if (!exam.IsActive || exam.StartTime > DateTime.UtcNow || exam.EndTime < DateTime.UtcNow)
            {
                throw new Exception("Exam is not available");
            }

            var studentExam = new StudentExam
            {
                StudentId = studentId,
                ExamId = examId,
                StartedAt = DateTime.UtcNow,
                RemainingTimeMinutes = exam.DurationMinutes,
                IsCompleted = false
            };
            await _context.StudentExams.AddAsync(studentExam);
            await _context.SaveChangesAsync();

            var studentExamDto = new JambCbtApi.Services.StudentExamDto
            {
                Id = studentExam.Id,
                ExamId = exam.Id,
                Title = exam.Title,
                Description = exam.Description,
                DurationMinutes = exam.DurationMinutes,
                RemainingTimeMinutes = studentExam.RemainingTimeMinutes,
                StartedAt = studentExam.StartedAt,
                Questions = exam.Questions.Select(q => new JambCbtApi.DTOs.QuestionDto
                {
                    Id = q.Id,
                    Text = q.Text,
                    Options = q.Options.Select(o => new JambCbtApi.DTOs.OptionDto { Id = o.Id, Text = o.Text }).ToList()
                }).ToList()
            };

            return studentExamDto;
        }

        public async Task SubmitAnswerAsync(int studentExamId, JambCbtApi.DTOs.SubmitAnswerDto dto, int studentId)
        {
            var studentExam = await _studentExamRepository.GetByIdAsync(studentExamId);
            if (studentExam == null || studentExam.StudentId != studentId) throw new Exception("Invalid session");

            var existingAnswer = await _context.Answers.Where(a => a.StudentExamId == studentExamId && a.QuestionId == dto.QuestionId).ToListAsync();
            var answer = existingAnswer.FirstOrDefault();
            if (answer == null)
            {
                answer = new Answer
                {
                    StudentExamId = studentExamId,
                    QuestionId = dto.QuestionId,
                    SelectedOptionId = dto.SelectedOptionId,
                    AnsweredAt = DateTime.UtcNow
                };
                await _answerRepository.AddAsync(answer);
            }
            else
            {
                answer.SelectedOptionId = dto.SelectedOptionId;
                answer.AnsweredAt = DateTime.UtcNow;
                await _answerRepository.UpdateAsync(answer);
            }
            await _answerRepository.SaveChangesAsync();

            // Analytics
            var analytics = new Analytics
            {
                StudentId = studentId,
                ExamId = studentExam.ExamId,
                QuestionId = dto.QuestionId,
                TimeSpent = TimeSpan.Zero, // Placeholder, calculate if needed
                IsCorrect = false, // Will be set on submit
                RecordedAt = DateTime.UtcNow
            };
            await _analyticsRepository.AddAsync(analytics);
            await _analyticsRepository.SaveChangesAsync();
        }

        public async Task<JambCbtApi.DTOs.ResultDto> SubmitExamAsync(int examId, int studentId)
        {
            var studentExam = await _context.StudentExams.FirstOrDefaultAsync(se => se.ExamId == examId && se.StudentId == studentId);
            if (studentExam == null)
            {
                throw new Exception("Invalid session");
            }
            if (studentExam.IsCompleted)
            {
                throw new Exception("Exam already submitted");
            }

            // Mark as completed
            studentExam.IsCompleted = true;
            studentExam.SubmittedAt = DateTime.UtcNow;

            // Calculate score
            var answers = await _context.Answers.Where(a => a.StudentExamId == studentExam.Id).Include(a => a.SelectedOption).ToListAsync();
            var exam = await _context.Exams.FindAsync(studentExam.ExamId);
            var totalQuestions = exam?.TotalQuestions ?? 0;
            var correctAnswers = answers.Count(a => a.SelectedOption.IsCorrect);
            var wrongAnswers = totalQuestions - correctAnswers;
            var score = totalQuestions > 0 ? (correctAnswers * 100.0 / totalQuestions) : 0;
            var grade = score >= 70 ? "A" : score >= 60 ? "B" : score >= 50 ? "C" : "F";

            var result = new Result
            {
                StudentId = studentId,
                ExamId = examId,
                Score = (decimal)score,
                Grade = grade,
                CorrectAnswers = correctAnswers,
                WrongAnswers = wrongAnswers,
                TotalQuestions = totalQuestions,
                CompletedAt = DateTime.UtcNow
            };
            await _context.Results.AddAsync(result);
            await _context.SaveChangesAsync();

            await LogActivityAsync(studentId, "EXAM_SUBMITTED", "Exam", examId, $"Submitted exam with score {score:F2}%", "Success");

            return new JambCbtApi.DTOs.ResultDto
            {
                Id = result.Id,
                ExamId = result.ExamId,
                Score = result.Score,
                Grade = result.Grade,
                CorrectAnswers = result.CorrectAnswers,
                WrongAnswers = result.WrongAnswers,
                TotalQuestions = result.TotalQuestions,
                CompletedAt = result.CompletedAt
            };
        }

        public async Task<List<JambCbtApi.DTOs.ResultDto>> GetResultsAsync(int studentId, int? examId, int limit)
        {
            var query = _context.Results.Include(r => r.Exam).Where(r => r.StudentId == studentId && (!examId.HasValue || r.ExamId == examId.Value));
            var results = await query.Take(limit).ToListAsync();
            return results.Select(r => new JambCbtApi.DTOs.ResultDto
            {
                Id = r.Id,
                ExamId = r.ExamId,
                Score = r.Score,
                Grade = r.Grade,
                CorrectAnswers = r.CorrectAnswers,
                WrongAnswers = r.WrongAnswers,
                TotalQuestions = r.TotalQuestions,
                CompletedAt = r.CompletedAt
            }).ToList();
        }

        public async Task<JambCbtApi.Services.AnalyticsDto> GetAnalyticsAsync(int studentId, int? examId)
        {
            var query = _context.Analytics.Include(a => a.Exam).Include(a => a.Question).Where(a => a.StudentId == studentId && (!examId.HasValue || a.ExamId == examId.Value));
            var analytics = await query.ToListAsync();
            
            // Calculate aggregates for analytics
            var totalExams = analytics.Select(a => a.ExamId).Distinct().Count();
            var completedExams = analytics.Count(a => a.IsCorrect);
            var averageScore = totalExams > 0 ? (completedExams * 100.0 / totalExams) : 0;

            // Example logic for subject performance
            var subjectPerformance = analytics.GroupBy(a => a.Question.Subject)
                .Select(g => new
                {
                    Subject = g.Key,
                    ExamsTaken = g.Count(),
                    AverageScore = g.Average(a => a.IsCorrect ? 1.0 : 0.0) * 100
                }).ToList();

            // Determine best grade
            var bestGrade = await _context.Results.Where(r => r.StudentId == studentId).OrderByDescending(r => r.Score).Select(r => r.Grade).FirstOrDefaultAsync();

            return new JambCbtApi.Services.AnalyticsDto
            {
                TotalExams = totalExams,
                CompletedExams = completedExams,
                AverageScore = averageScore,
                BestGrade = bestGrade,
                SubjectPerformance = subjectPerformance.Select(sp => new JambCbtApi.Services.SubjectPerformanceDto
                {
                    Subject = sp.Subject.Name,
                    ExamsTaken = sp.ExamsTaken,
                    AverageScore = sp.AverageScore
                }).ToList()
            };
        }

        public async Task<JambCbtApi.DTOs.UserDto> UpdateSettingsAsync(int userId, JambCbtApi.DTOs.UpdateUserDto updateUserDto)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null) throw new Exception("User not found");

            user.FirstName = updateUserDto.FirstName ?? user.FirstName;
            user.LastName = updateUserDto.LastName ?? user.LastName;
            user.PhoneNumber = updateUserDto.PhoneNumber ?? user.PhoneNumber;
            user.DateOfBirth = updateUserDto.DateOfBirth ?? user.DateOfBirth;

            await _userRepository.UpdateAsync(user);
            await _userRepository.SaveChangesAsync();

            return new JambCbtApi.DTOs.UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                DateOfBirth = user.DateOfBirth,
                PhoneNumber = user.PhoneNumber,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            };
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
            _context.Logs.Add(log);
            await _context.SaveChangesAsync();
        }
    }
}