using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.Employees.Domain;
using RestaurantDashboard.security.dbConfigs;

namespace RestaurantDashboard.Employees.Repository;

public class EmployeeRepository(AppDbContext db)
{
    public Task<List<Employee>> GetEmployeeByStoreId(int storeId) => db.Employees.Where(e => e.Store.Id == storeId).ToListAsync();
}