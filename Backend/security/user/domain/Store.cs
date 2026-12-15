using RestaurantDashboard.Employees.Domain;

namespace RestaurantDashboard.security.user.domain;
public class Store()
{
    public long Id { get; set; }
    public required AppUser User { get; set; }
    public string StoreName { get; set; }
    public string City { get; set; }
    public string State { get; set; }
    //public string Configuration { get; set; }
    public List<Employee> Employees { get; set; } = new();
    // public DateTime CreatedAt { get; set; }
    // public DateTime UpdatedAt { get; set; }
}