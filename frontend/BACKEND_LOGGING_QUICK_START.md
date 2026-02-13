# Quick Reference: Admin Logging Implementation

## TL;DR - What to do right now

### Step 1: Create Log Model (2 min)
In your `Models` folder:

```csharp
public class Log
{
    public int Id { get; set; }
    public string Type { get; set; }        // "system", "security", "auth"
    public string User { get; set; }        // Admin email
    public string Action { get; set; }      // What happened
    public string Severity { get; set; }    // "success", "medium", "high"
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
```

### Step 2: Create LogService (5 min)
```csharp
public interface ILogService
{
    Task LogAsync(string type, string user, string action, string severity = "success");
    Task<List<LogDto>> GetLogsAsync(int limit = 100);
}

public class LogService : ILogService
{
    private readonly ApplicationDbContext _context;
    
    public LogService(ApplicationDbContext context) => _context = context;
    
    public async Task LogAsync(string type, string user, string action, string severity = "success")
    {
        _context.Logs.Add(new Log { Type = type, User = user, Action = action, Severity = severity });
        await _context.SaveChangesAsync();
    }
    
    public async Task<List<LogDto>> GetLogsAsync(int limit = 100)
    {
        return await _context.Logs
            .OrderByDescending(l => l.Timestamp)
            .Take(limit)
            .Select(l => new LogDto { Id = l.Id, Type = l.Type, User = l.User, Action = l.Action, 
                Time = TimeAgo(l.Timestamp), Severity = l.Severity })
            .ToListAsync();
    }
    
    private string TimeAgo(DateTime dt)
    {
        var span = DateTime.UtcNow - dt;
        if (span.TotalMinutes < 60) return $"{(int)span.TotalMinutes}m ago";
        if (span.TotalHours < 24) return $"{(int)span.TotalHours}h ago";
        if (span.TotalDays < 7) return $"{(int)span.TotalDays}d ago";
        return dt.ToString("MMM dd");
    }
}

public class LogDto
{
    public int Id { get; set; }
    public string Type { get; set; }
    public string User { get; set; }
    public string Action { get; set; }
    public string Time { get; set; }
    public string Severity { get; set; }
}
```

### Step 3: Register Service (1 min)
In `Program.cs`:
```csharp
services.AddScoped<ILogService, LogService>();
```

### Step 4: Add DbSet (1 min)  
In `ApplicationDbContext.cs`:
```csharp
public DbSet<Log> Logs { get; set; }
```

### Step 5: Add Logs Endpoint (2 min)
In `AdminController`:
```csharp
[HttpGet("logs")]
public async Task<IActionResult> GetLogs([FromQuery] int limit = 100)
{
    var logs = await _logService.GetLogsAsync(limit);
    return Ok(logs);
}
```

### Step 6: Create Logs (Examples) (5 min)
Inject `ILogService _logService` into `AdminController`, then:

```csharp
[HttpPost("exams")]
public async Task<IActionResult> CreateExam([FromBody] CreateExamDto dto)
{
    var exam = new Exam { Title = dto.Title, /* ... */ };
    _context.Exams.Add(exam);
    await _context.SaveChangesAsync();
    
    await _logService.LogAsync("system", User.FindFirst(ClaimTypes.Email)?.Value, 
        $"Created exam: {dto.Title}", "success");
    
    return Ok(exam);
}

[HttpDelete("exams/{id}")]
public async Task<IActionResult> DeleteExam(int id)
{
    var exam = await _context.Exams.FindAsync(id);
    _context.Exams.Remove(exam);
    await _context.SaveChangesAsync();
    
    await _logService.LogAsync("system", User.FindFirst(ClaimTypes.Email)?.Value, 
        $"Deleted exam: {exam.Title}", "success");
    
    return Ok();
}
```

### Step 7: Create Migration (2 min)
```bash
dotnet ef migrations add AddLogsTable
dotnet ef database update
```

### Step 8: Test (2 min)
- Call `POST /api/admin/exams` (create exam)
- Call `GET /api/admin/logs`
- Should see new log entry

---

## Response Format

Once implemented, `/admin/logs` returns:
```json
[
  {
    "id": 1,
    "type": "system",
    "user": "admin@school.com",
    "action": "Created exam: Physics 101",
    "time": "2 minutes ago",
    "severity": "success"
  }
]
```

---

## Log Types & Severities

### Types
- **system**: Create/Update/Delete operations, Bulk imports
- **security**: Settings changes, IP whitelist updates
- **auth**: Login/logout, Failed attempts

### Severities  
- **success**: ✅ Successful operations
- **medium**: ⚠️ Important changes, warnings
- **high**: 🔴 Security incidents, violations, failed auth

---

## Events to Log

Where to add logs in AdminController:

| Method | Log Type | Severity |
|--------|----------|----------|
| CreateStudent | system | success |
| UpdateStudent | system | success |
| DeleteStudent | system | success |
| CreateExam | system | success |
| UpdateExam | system | success |
| DeleteExam | system | success |
| CreateQuestion | system | success |
| BulkUploadQuestions | system | success |
| UpdateSecuritySettings | security | medium |
| FailedLogin | auth | high |

---

## Frontend Already Handles

✅ Data retrieval from `/admin/logs`  
✅ Display with colors/icons  
✅ Timestamp formatting  
✅ Severity badges  
✅ Mock data fallback  

**You only need to implement backend logging!**

---

## Estimated Time: 15-20 minutes total

1. Paste Log model (2 min)
2. Paste LogService (3 min)
3. Register service (1 min)
4. Add DbSet (1 min)
5. Add endpoint (2 min)
6. Add logs to 3-4 methods (5 min)
7. Migration (2 min)
8. Test (2 min)

**Total: ~20 minutes**

---

## Troubleshooting

**Logs not appearing?**
- Check logs table exists: `SELECT * FROM Logs`
- Check endpoint returns data: `GET /api/admin/logs` in Postman
- Check UseAuthStore email matches logged email

**Empty response array?**
- Ensure LogService.LogAsync is being called
- Check database writes (add `Console.WriteLine` before Save)

**Frontend shows mock data instead of real?**
- Add log entry first: Create an exam
- Refresh page
- If still shows mock, check browser console for errors

---

## Database Migration

If adding to existing project:

```bash
# Generate migration
dotnet ef migrations add AddLogsTable

# Check migration
dotnet ef migrations list

# Apply to database
dotnet ef database update

# Rollback if needed
dotnet ef database update "PreviousMigrationName"
```

Or run SQL directly:
```sql
CREATE TABLE Logs (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Type NVARCHAR(50),
    User NVARCHAR(255),
    Action NVARCHAR(MAX),
    Severity NVARCHAR(50),
    Timestamp DATETIME DEFAULT GETUTCDATE()
);
```

---

**Next Step:** Follow the 8 steps above to implement. Frontend will automatically display real logs once backend returns them!
