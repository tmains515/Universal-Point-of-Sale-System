using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.security.dbConfigs;
using RestaurantDashboard.Shifts.Domain;
using RestaurantDashboard.Shifts.DTO;

namespace RestaurantDashboard.Shifts.Repository;

public class ShiftRepository(AppDbContext db)
{
    public Task<List<Shift>> GetByStoreAndDate(long storeId, DateOnly date) =>
        db.Shifts
            .Where(s => s.Employee.Store.Id == storeId && DateOnly.FromDateTime(s.ShiftStart) ==  date)
            .ToListAsync();

    public Task<List<DayTotalDto>> GetDayTotals(long storeId, DateOnly from, DateOnly toExclusive) =>
        db.Shifts
            .Where(s => s.Employee.Store.Id == storeId
                        && DateOnly.FromDateTime(s.ShiftStart) >= from
                        && DateOnly.FromDateTime(s.ShiftEnd) < toExclusive)
            .GroupBy(s => s.ShiftStart)
            .Select(g => new DayTotalDto
            {
                Date = DateOnly.FromDateTime(g.Key),
                TotalHours = g.Sum(s => s.Hours.TotalHours),
                StaffCount = g.Count()
            })
            .ToListAsync();

    public Task<bool> EmployeeInStore(long employeeId, long storeId) =>
        db.Employees.AnyAsync(e => e.Id == employeeId && e.Store.Id == storeId);

    public Task<Shift?> Find(long employeeId, DateOnly date) =>
        db.Shifts.FirstOrDefaultAsync(s => s.EmployeeId == employeeId && DateOnly.FromDateTime(s.ShiftStart) ==  date);

    public async Task<Shift> AssignShift(long employeeId, DateTime start, DateTime end)
    {
        var shift = await Find(employeeId, DateOnly.FromDateTime(start));
    
        if (shift is null)
        {
            shift = new Shift { EmployeeId = employeeId, ShiftStart = start,  ShiftEnd = end };
            db.Shifts.Add(shift);
        }
    
        await db.SaveChangesAsync();
        return shift;
    }

    public async Task<bool> Delete(long employeeId, DateOnly date)
    {
        var shift = await Find(employeeId, date);
        if (shift is null) return false;

        db.Shifts.Remove(shift);
        await db.SaveChangesAsync();
        return true;
    }
}
