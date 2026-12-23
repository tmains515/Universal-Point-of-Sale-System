using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.security.dbConfigs;
using RestaurantDashboard.Shifts.Domain;
using RestaurantDashboard.Shifts.DTO;

namespace RestaurantDashboard.Shifts.Repository;

public class ShiftRepository(AppDbContext db)
{
    public Task<List<Shift>> GetByStoreAndDate(long storeId, DateOnly date) =>
        db.Shifts
            .Where(s => s.Employee.Store.Id == storeId && s.ShiftDate == date)
            .ToListAsync();

    /// <summary>Per-day staffing totals over a half-open range [from, toExclusive).</summary>
    public Task<List<DayTotalDto>> GetDayTotals(long storeId, DateOnly from, DateOnly toExclusive) =>
        db.Shifts
            .Where(s => s.Employee.Store.Id == storeId
                        && s.ShiftDate >= from
                        && s.ShiftDate < toExclusive)
            .GroupBy(s => s.ShiftDate)
            .Select(g => new DayTotalDto
            {
                Date = g.Key,
                TotalHours = g.Sum(s => s.Hours),
                StaffCount = g.Count()
            })
            .ToListAsync();

    public Task<bool> EmployeeInStore(long employeeId, long storeId) =>
        db.Employees.AnyAsync(e => e.Id == employeeId && e.Store.Id == storeId);

    public Task<Shift?> Find(long employeeId, DateOnly date) =>
        db.Shifts.FirstOrDefaultAsync(s => s.EmployeeId == employeeId && s.ShiftDate == date);

    /// <summary>One shift per employee per day: an existing row is updated rather than duplicated.</summary>
    public async Task<Shift> Upsert(long employeeId, DateOnly date, double hours)
    {
        var shift = await Find(employeeId, date);

        if (shift is null)
        {
            shift = new Shift { EmployeeId = employeeId, ShiftDate = date, Hours = hours };
            db.Shifts.Add(shift);
        }
        else
        {
            shift.Hours = hours;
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
