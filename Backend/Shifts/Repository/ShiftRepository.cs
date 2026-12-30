using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.security.dbConfigs;
using RestaurantDashboard.Shifts.Domain;
using RestaurantDashboard.Shifts.DTO;

namespace RestaurantDashboard.Shifts.Repository;

public class ShiftRepository(AppDbContext db)
{
    public Task<List<Shift>> GetByStoreAndDate(long storeId, DateOnly date)
    {
        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);

        return db.Shifts
            .Where(s => s.Employee.Store.Id == storeId
                        && s.ShiftStart >= dayStart
                        && s.ShiftStart < dayEnd)
            .ToListAsync();
    }

    public async Task<List<DayTotalDto>> GetDayTotals(long storeId, DateOnly from, DateOnly toExclusive)
    {
        var fromTs = from.ToDateTime(TimeOnly.MinValue);
        var toTs = toExclusive.ToDateTime(TimeOnly.MinValue);

        var shifts = await db.Shifts
            .Where(s => s.Employee.Store.Id == storeId
                        && s.ShiftStart >= fromTs
                        && s.ShiftStart < toTs)
            .Select(s => new { s.EmployeeId, s.ShiftStart, s.ShiftEnd })
            .ToListAsync();

        return shifts
            .GroupBy(s => DateOnly.FromDateTime(s.ShiftStart))
            .Select(g => new DayTotalDto
            {
                Date = g.Key,
                TotalHours = g.Sum(s => (s.ShiftEnd - s.ShiftStart).TotalHours),
                StaffCount = g.Select(s => s.EmployeeId).Distinct().Count()
            })
            .OrderBy(d => d.Date)
            .ToList();
    }

    public Task<bool> EmployeeInStore(long employeeId, long storeId) =>
        db.Employees.AnyAsync(e => e.Id == employeeId && e.Store.Id == storeId);

    public Task<Shift?> Find(long employeeId, DateOnly date)
    {
        // Half-open day range rather than CAST(shift_start AS date): same meaning, but it can
        // seek the (employee_id, shift_start) index instead of scanning every row to cast it.
        var dayStart = date.ToDateTime(TimeOnly.MinValue);
        var dayEnd = dayStart.AddDays(1);

        return db.Shifts.FirstOrDefaultAsync(s => s.EmployeeId == employeeId
                                                 && s.ShiftStart >= dayStart
                                                 && s.ShiftStart < dayEnd);
    }

    public async Task<Shift> AssignShift(long employeeId, DateTime start, DateTime end)
    {
        var shift = await Find(employeeId, DateOnly.FromDateTime(start));
        
        if (shift is not null)
        {
            db.Shifts.Remove(shift);
        }
        shift = new Shift { EmployeeId = employeeId, ShiftStart = start,  ShiftEnd = end };
        db.Shifts.Add(shift);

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
