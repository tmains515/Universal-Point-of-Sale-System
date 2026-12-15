
using Microsoft.AspNetCore.Mvc;
using RestaurantDashboard.Employees.Service;

namespace RestaurantDashboard.Employees.Controller;

[ApiController]
[Route("api/employee")]
public class EmployeeController(EmployeeService employeeService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAllEmployees([FromQuery] int storeId)
    {
        return Ok( await employeeService.GetAllEmployee(storeId));
    }
}