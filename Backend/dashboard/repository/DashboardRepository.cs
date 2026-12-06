
using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.security.dbConfigs;
using RestaurantDashboard.security.user.domain;

namespace RestaurantDashboard.dashboard.repository;
public class DashboardRepository(AppDbContext db)
{
    public Task<List<Store>> GetAllUserStores(string userId) => 
        db.Stores.AsNoTracking()
                 .Where(s => s.User.Id == userId).ToListAsync();

    public async Task<Store> AddStore(Store store)
    {
        db.Stores.Add(store);
        await db.SaveChangesAsync();
        return store;
    }
    
    public async Task<long> DeleteStore(long storeId)
    {
        db.Stores.Remove(db.Stores.Select(store => store).First(s => s.Id == storeId));
        await db.SaveChangesAsync();
        return storeId;
    }
    
}