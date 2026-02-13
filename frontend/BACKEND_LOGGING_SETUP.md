# Backend Logging Implementation Guide

## Overview
The frontend expects the backend to persist and return system logs via the `/admin/logs` endpoint. Currently, this endpoint returns an empty array, and admin actions are not being logged.

## Frontend Status
✅ **Frontend is ready** to display logs once the backend implements logging.
- API endpoint: `GET /admin/logs` (with optional limit parameter)
- Frontend expects response format: `List<LogDto>`
- Mock logs are currently displayed as fallback for demonstration

## Backend Implementation Required

### 1. Create LogDto Model
```csharp
public class LogDto
{
    public int Id { get; set; }
    public string Type { get; set; }        // "system", "security", "auth"
    public string User { get; set; }        // Admin email who performed action
    public string Action { get; set; }      // Description of what happened
    public string Time { get; set; }        // Relative time (e.g., "2 minutes ago")
    public DateTime Timestamp { get; set; } // Actual timestamp
    public string Severity { get; set; }    // "success", "medium", "high"
}
```

### 2. Create ILogService Interface
```csharp
public interface ILogService
{
    Task LogAsync(string type, string user, string action, string severity = "success");
    Task<List<LogDto>> GetLogsAsync(int limit = 100);
    Task ClearOldLogsAsync(int daysOld = 30);
}
```

### 3. Implement LogService
```csharp
public class LogService : ILogService
{
    private readonly ApplicationDbContext _context;
    
    public LogService(ApplicationDbContext context)
    {
        _context = context;
    }
    
    public async Task LogAsync(string type, string user, string action, string severity = "success")
    {
        var log = new Log
        {
            Type = type,
            User = user,
            Action = action,
            Severity = severity,
            Timestamp = DateTime.UtcNow
        };
        
        _context.Logs.Add(log);
        await _context.SaveChangesAsync();
    }
    
    public async Task<List<LogDto>> GetLogsAsync(int limit = 100)
    {
        var logs = await _context.Logs
            .OrderByDescending(l => l.Timestamp)
            .Take(limit)
            .Select(l => new LogDto
            {
                Id = l.Id,
                Type = l.Type,
                User = l.User,
                Action = l.Action,
                Time = GetRelativeTime(l.Timestamp),
                Timestamp = l.Timestamp,
                Severity = l.Severity
            })
            .ToListAsync();
        
        return logs;
    }
    
    private string GetRelativeTime(DateTime dateTime)
    {
        var now = DateTime.UtcNow;
        var span = now.Subtract(dateTime);
        
        if (span.TotalSeconds < 60) return "just now";
        if (span.TotalMinutes < 60) return $"{(int)span.TotalMinutes} minutes ago";
        if (span.TotalHours < 24) return $"{(int)span.TotalHours} hours ago";
        if (span.TotalDays < 7) return $"{(int)span.TotalDays} days ago";
        
        return dateTime.ToString("MMM dd, yyyy");
    }
}
```

### 4. Register Service in Startup
```csharp
// In Program.cs or Startup.cs
services.AddScoped<ILogService, LogService>();
```

### 5. Inject and Use LogService in AdminController
```csharp
[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly ILogService _logService;
    private readonly IHttpContextAccessor _httpContextAccessor;
    
    public AdminController(ILogService logService, IHttpContextAccessor httpContextAccessor)
    {
        _logService = logService;
        _httpContextAccessor = httpContextAccessor;
    }
    
    private string GetCurrentAdminEmail()
    {
        return User?.FindFirst(ClaimTypes.Email)?.Value ?? "unknown@admin";
    }
    
    // Log admin actions
    
    // Create student
    [HttpPost("students")]
    public async Task<IActionResult> CreateStudent([FromBody] CreateStudentDto dto)
    {
        // ... student creation logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Created student: {dto.Email}", "success");
        return Ok(student);
    }
    
    // Delete student
    [HttpDelete("students/{studentId}")]
    public async Task<IActionResult> DeleteStudent(int studentId)
    {
        // ... deletion logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Deleted student with ID: {studentId}", "success");
        return Ok();
    }
    
    // Create exam
    [HttpPost("exams")]
    public async Task<IActionResult> CreateExam([FromBody] CreateExamDto dto)
    {
        // ... exam creation logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Created exam: {dto.Title}", "success");
        return Ok(exam);
    }
    
    // Update exam
    [HttpPut("exams/{examId}")]
    public async Task<IActionResult> UpdateExam(int examId, [FromBody] UpdateExamDto dto)
    {
        // ... update logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Updated exam with ID: {examId}", "success");
        return Ok(exam);
    }
    
    // Delete exam
    [HttpDelete("exams/{examId}")]
    public async Task<IActionResult> DeleteExam(int examId)
    {
        // ... deletion logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Deleted exam with ID: {examId}", "success");
        return Ok();
    }
    
    // Create question
    [HttpPost("questions")]
    public async Task<IActionResult> CreateQuestion([FromBody] CreateQuestionDto dto)
    {
        // ... creation logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Created question in {dto.SubjectId}", "success");
        return Ok(question);
    }
    
    // Bulk upload questions
    [HttpPost("questions/bulk-upload")]
    public async Task<IActionResult> BulkUploadQuestions([FromForm] IFormFile file)
    {
        // ... processing logic ...
        await _logService.LogAsync("system", GetCurrentAdminEmail(), 
            $"Bulk uploaded {uploadedCount} questions from file: {file.FileName}", "success");
        return Ok();
    }
    
    // Get logs (for admin logs page)
    [HttpGet("logs")]
    public async Task<IActionResult> GetLogs([FromQuery] int limit = 100)
    {
        var logs = await _logService.GetLogsAsync(limit);
        return Ok(logs);
    }
    
    // Log security events (anti-cheat violations)
    [HttpPost("logs/security-incident")]
    public async Task<IActionResult> LogSecurityIncident([FromBody] SecurityIncidentDto dto)
    {
        await _logService.LogAsync("security", dto.StudentEmail, 
            dto.Message, "high");
        return Ok();
    }
}
```

### 6. Log Failed Auth Attempts
```csharp
[HttpPost("auth/login")]
public async Task<IActionResult> Login([FromBody] LoginDto dto)
{
    var admin = await _context.Admins.FirstOrDefaultAsync(a => a.Email == dto.Email);
    
    if (admin == null || !VerifyPassword(dto.Password, admin.PasswordHash))
    {
        // Log failed login
        await _logService.LogAsync("auth", dto.Email, 
            $"Failed login attempt", "high");
        return Unauthorized();
    }
    
    // Log successful login
    await _logService.LogAsync("auth", admin.Email, 
        $"Admin login successful", "success");
    return Ok(new { token = GenerateToken(admin) });
}
```

### 7. Database Table Schema (if not already present)
```sql
CREATE TABLE Logs (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Type NVARCHAR(50) NOT NULL,           -- "system", "security", "auth"
    User NVARCHAR(255) NOT NULL,          -- Admin email
    Action NVARCHAR(500) NOT NULL,        -- Description
    Severity NVARCHAR(50) NOT NULL,       -- "success", "medium", "high"
    Timestamp DATETIME NOT NULL,
    CreatedAt DATETIME DEFAULT GETUTCDATE()
);

CREATE INDEX IX_Logs_Timestamp ON Logs(Timestamp DESC);
CREATE INDEX IX_Logs_Type ON Logs(Type);
```

## Frontend Expectations

### Response Format
The `/admin/logs` endpoint should return:
```json
{
  "data": [
    {
      "id": 1,
      "type": "system",
      "user": "admin@school.com",
      "action": "Created exam: Advanced Physics",
      "time": "2 minutes ago",
      "severity": "success"
    }
  ]
}
```

### Events to Log
- ✅ Create/Update/Delete Students
- ✅ Create/Update/Delete Exams
- ✅ Create/Update/Delete Questions
- ✅ Bulk Import Questions
- ✅ Create/Update/Delete Subjects
- ✅ Export Reports
- ✅ Security Settings Changes
- ✅ Failed Login Attempts
- ✅ Admin Login/Logout
- ✅ Anti-Cheat Incidents (fullscreen exit, tab switching, etc.)

## Testing Checklist
- [ ] Log table created in database
- [ ] ILogService implemented and registered
- [ ] Admin CRUD operations call LogAsync
- [ ] GET /admin/logs returns formatted logs
- [ ] Frontend displays logs correctly (no longer shows "No logs available")
- [ ] Log entries show correct timestamps and severity
- [ ] Old logs are cleaned up (older than 30 days)

## Quick Start
Once implemented, the frontend will:
1. ✅ Display system logs automatically
2. ✅ Show statistics (Critical Events, Successful Tasks, Total Logs)
3. ✅ Filter logs by severity
4. ✅ Display relative timestamps
5. ✅ Update every page refresh
