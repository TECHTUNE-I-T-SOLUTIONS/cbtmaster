using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Log
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        [Required]
        public string Action { get; set; } // CREATE, UPDATE, DELETE, LOGIN, etc.
        [Required]
        public string EntityType { get; set; } // Student, Question, Exam, etc.
        public int? EntityId { get; set; }
        public string Description { get; set; }
        [Required]
        public string Status { get; set; } // Success, Failed, Error
        public string? Details { get; set; } // JSON details
        public string? IpAddress { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}