using RestaurantDashboard.Shifts.Domain;
using RestaurantDashboard.Shifts.DTO;
using RestaurantDashboard.Shifts.Repository;

namespace RestaurantDashboard.Shifts.Service;

public class ShiftService(ShiftRepository repository)
{
    public async Task<List<ShiftResponseDto>> GetForDay(long storeId, DateOnly date) =>
        (await repository.GetByStoreAndDate(storeId, date)).Select(Map).ToList();

    public Task<List<DayTotalDto>> GetForMonth(long storeId, int year, int month)
    {
        var from = new DateOnly(year, month, 1);
        return repository.GetDayTotals(storeId, from, from.AddMonths(1));
    }

    public Task<bool> EmployeeInStore(long employeeId, long storeId) =>
        repository.EmployeeInStore(employeeId, storeId);

    public async Task<ShiftResponseDto> Assign(long employeeId, DateTime start, DateTime end){
        return Map(await repository.AssignShift(employeeId, start, end));
    }
    

    public Task<bool> Unassign(long employeeId, DateOnly date) =>
        repository.Delete(employeeId, date);

    private static ShiftResponseDto Map(Shift shift) => new()
    {
        Id = shift.Id,
        EmployeeId = shift.EmployeeId,
        StartDate = shift.ShiftStart,
        EndDate =  shift.ShiftEnd,
        Hours = shift.Hours.TotalHours
    };
}
