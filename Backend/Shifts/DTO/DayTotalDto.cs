namespace RestaurantDashboard.Shifts.DTO;

public class DayTotalDto
{
    public DateOnly Date { get; set; }
    public double TotalHours { get; set; }
    public int StaffCount { get; set; }
}
