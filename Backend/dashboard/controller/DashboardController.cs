
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using RestaurantDashboard.dashboard.service;
using RestaurantDashboard.security.user;
using RestaurantDashboard.security.user.domain;
using RestaurantDashboard.security.user.dto;

namespace RestaurantDashboard.dashboard.controller;
[ApiController]
[Route("/api/stores")]
public class DashboardController(
    DashboardService dashboardService,
    UserManager<AppUser> userManager
    ) : ControllerBase
{
    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetUserStores()
    {
        var userId = userManager.GetUserId(User);
        if (userId == null)
        {
            return Unauthorized();
        }
        
        return Ok(await dashboardService.GetAllStores(userId));
    }

    [HttpPost]
    public async Task<IActionResult> AddNewStore([FromBody] StoreDto dto)
    {
        var user =  await userManager.GetUserAsync(User);
        if (user == null) return Unauthorized();
        
        var store = new Store{User = user, StoreName = dto.StoreName, City = dto.City, State = dto.State};
        return Ok(await dashboardService.AddNewStore(store));
    }


    [HttpDelete("delete/{storeId:int}")]
    public async Task<IActionResult> DeleteStore([FromRoute] int storeId)
    {
        return Ok(await dashboardService.DeleteStore(storeId));
    }
} 