using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Role
    {
        public int Id { get; set; }
        [Required]
        public string Name { get; set; } // Admin, Student

        // Navigation
        public ICollection<User> Users { get; set; }
    }
}