using System.ComponentModel.DataAnnotations;

namespace RestaurantDashboard.Shifts.DTO;

public class AssignShiftDto
{
    public required long EmployeeId { get; set; }

    public required DateOnly Date { get; set; }

    /// <summary>Hours worked on <see cref="Date"/>. Zero removes the assignment.</summary>
    [Range(0, 24)]
    public required double Hours { get; set; }
}
