using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Subject
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; }
        public string Description { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public ICollection<Question> Questions { get; set; }
        public ICollection<Exam> Exams { get; set; }
    }
}