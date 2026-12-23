namespace RestaurantDashboard.Shifts.DTO;

public class ShiftResponseDto
{
    public long Id { get; set; }
    public long EmployeeId { get; set; }
    public DateOnly Date { get; set; }
    public double Hours { get; set; }
}
