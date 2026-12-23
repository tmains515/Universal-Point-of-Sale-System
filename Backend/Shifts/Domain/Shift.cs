using RestaurantDashboard.Employees.Domain;

namespace RestaurantDashboard.Shifts.Domain;

public class Shift
{
    public long Id { get; set; }
    public long EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    
    public DateTime ShiftStart { get; set; }
    
    public DateTime ShiftEnd { get; set; }

    public TimeSpan Hours => ShiftEnd - ShiftStart;
}
