using Microsoft.AspNetCore.Mvc;
using RestaurantDashboard.Employees.Domain;
using RestaurantDashboard.Employees.Repository;

namespace RestaurantDashboard.Employees.Service;


public class EmployeeService(EmployeeRepository repository)
{
    public Task<List<Employee>> GetAllEmployee(int storeId)
    {
        return repository.GetEmployeeByStoreId(storeId);
    }
}