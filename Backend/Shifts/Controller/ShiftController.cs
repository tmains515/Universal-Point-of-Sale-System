using Microsoft.AspNetCore.Mvc;
using RestaurantDashboard.Shifts.DTO;
using RestaurantDashboard.Shifts.Service;

namespace RestaurantDashboard.Shifts.Controller;

[ApiController]
[Route("api/shifts")]
public class ShiftController(ShiftService shiftService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetForDay([FromQuery] long storeId, [FromQuery] DateOnly date) =>
        Ok(await shiftService.GetForDay(storeId, date));

    [HttpGet("month")]
    public async Task<IActionResult> GetForMonth(
        [FromQuery] long storeId,
        [FromQuery] int year,
        [FromQuery] int month)
    {
        if (month is < 1 or > 12) return BadRequest("month must be between 1 and 12.");
        if (year is < 1 or > 9999) return BadRequest("year is out of range.");

        return Ok(await shiftService.GetForMonth(storeId, year, month));
    }

    /// <summary>Assigns hours to an employee for a day, replacing any hours already assigned.</summary>
    [HttpPost]
    public async Task<IActionResult> Assign([FromQuery] long storeId, [FromBody] AssignShiftDto dto)
    {
        if (!await shiftService.EmployeeInStore(dto.EmployeeId, storeId))
            return NotFound($"Employee {dto.EmployeeId} does not belong to store {storeId}.");

        if (dto.Hours <= 0)
        {
            await shiftService.Unassign(dto.EmployeeId, dto.Date);
            return NoContent();
        }

        return Ok(await shiftService.Assign(dto.EmployeeId, dto.Date, dto.Hours));
    }

    [HttpDelete]
    public async Task<IActionResult> Unassign([FromQuery] long employeeId, [FromQuery] DateOnly date) =>
        await shiftService.Unassign(employeeId, date) ? NoContent() : NotFound();
}
