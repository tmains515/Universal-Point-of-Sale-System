using RestaurantDashboard.security.user.domain;

namespace RestaurantDashboard.Employees.Domain;
public class Employee()
{
    public long Id { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public double Wage { get; set; }
    public Store Store { get; set; }
}