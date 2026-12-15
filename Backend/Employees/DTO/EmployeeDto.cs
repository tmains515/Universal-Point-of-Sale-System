using RestaurantDashboard.security.user.domain;

namespace RestaurantDashboard.Employees.DTO;

public class EmployeeDto
{
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public required double Wage { get; set; }
    public required Store Store { get; set; }
}