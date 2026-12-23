using RestaurantDashboard.Employees.Domain;

namespace RestaurantDashboard.Shifts.Domain;

public class Shift
{
    public long Id { get; set; }
    public long EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;

    /// <summary>The calendar day worked. Stored as a date with no time component.</summary>
    public DateOnly ShiftDate { get; set; }

    public double Hours { get; set; }
}
