namespace RestaurantDashboard.Shifts.DTO;

/// <summary>One calendar day's staffing summary, used to mark up the month view.</summary>
public class DayTotalDto
{
    public DateOnly Date { get; set; }
    public double TotalHours { get; set; }
    public int StaffCount { get; set; }
}
