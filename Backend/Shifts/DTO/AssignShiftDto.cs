using System.ComponentModel.DataAnnotations;

namespace RestaurantDashboard.Shifts.DTO;

public class AssignShiftDto
{
    public required long EmployeeId { get; set; }

    public required DateTime StartDate { get; set; }
    
    public required DateTime EndDate { get; set; }
}
