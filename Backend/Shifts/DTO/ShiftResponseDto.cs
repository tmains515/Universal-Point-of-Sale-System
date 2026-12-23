namespace RestaurantDashboard.Shifts.DTO;

public class ShiftResponseDto
{
    public long Id { get; set; }
    public long EmployeeId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public double Hours { get; set; }
}
