namespace Shared.DTOs.Doctor
{
    public class DoctorFeesDTO
    {
        public int Id { get; set; }
        public int AppUserId { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public int Fees { get; set; }
    }
}
