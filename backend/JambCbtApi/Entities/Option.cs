using System.ComponentModel.DataAnnotations;

namespace JambCbtApi.Entities
{
    public class Option
    {
        public int Id { get; set; }
        [Required]
        public string Text { get; set; }
        public int QuestionId { get; set; }
        public Question Question { get; set; }
        public bool IsCorrect { get; set; }
    }
}