
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RestaurantDashboard.Employees.Domain;
using RestaurantDashboard.security.user;
using RestaurantDashboard.security.user.domain;
using RestaurantDashboard.Shifts.Domain;

namespace RestaurantDashboard.security.dbConfigs;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Store> Stores { get; set; }
    public DbSet<Employee> Employees { get; set; }
    public DbSet<Shift> Shifts { get; set; }
    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.HasDefaultSchema("rest_pos");

        // Shift times are wall-clock at the store, not instants: they map to `timestamp`,
        // not Npgsql's default `timestamptz`. Without this the provider wraps every read in
        // `AT TIME ZONE 'UTC'`, which silently shifts the calendar day a shift falls on.
        builder.Entity<Shift>().Property(s => s.ShiftStart).HasColumnType("timestamp without time zone");
        builder.Entity<Shift>().Property(s => s.ShiftEnd).HasColumnType("timestamp without time zone");

        // One shift row per employee per day; assigning again updates the existing row.
        builder.Entity<Shift>()
            .HasIndex(s => new { s.EmployeeId, s.ShiftStart })
            .IsUnique();

        builder.Entity<AppUser>().ToTable("asp_net_users");
        builder.Entity<IdentityRole>().ToTable("asp_net_roles");
        builder.Entity<IdentityUserClaim<string>>().ToTable("asp_net_user_claims");
        builder.Entity<IdentityUserRole<string>>().ToTable("asp_net_user_roles");
        builder.Entity<IdentityUserLogin<string>>().ToTable("asp_net_user_logins");
        builder.Entity<IdentityRoleClaim<string>>().ToTable("asp_net_role_claims");
        builder.Entity<IdentityUserToken<string>>().ToTable("asp_net_user_tokens");
    }
}