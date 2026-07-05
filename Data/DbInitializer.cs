using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using StudyInEgyptMVC.Models;
using System;
using System.Threading.Tasks;

namespace StudyInEgyptMVC.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();

            string[] roles = new[] { "Admin", "University", "PostGraduate" };
            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }

            // Admin user
            var adminEmail = "Admin@test.com";
            var admin = await userManager.FindByEmailAsync(adminEmail);
            if (admin == null)
            {
                admin = new ApplicationUser
                {
                    UserName = adminEmail,
                    Email = adminEmail,
                    EmailConfirmed = true,
                    FullName = "Site Admin",
                    UserType = "Admin"
                };
                var res = await userManager.CreateAsync(admin, "Admin@123");
                if (res.Succeeded)
                {
                    await userManager.AddToRoleAsync(admin, "Admin");
                }
            }

            // University student test user
            var stuEmail = "Student@test.com";
            var stu = await userManager.FindByEmailAsync(stuEmail);
            if (stu == null)
            {
                stu = new ApplicationUser
                {
                    UserName = stuEmail,
                    Email = stuEmail,
                    EmailConfirmed = true,
                    FullName = "Test Student",
                    UserType = "University"
                };
                var res = await userManager.CreateAsync(stu, "Student@123");
                if (res.Succeeded)
                {
                    await userManager.AddToRoleAsync(stu, "University");
                }
            }

            // Postgraduate test user
            var postEmail = "Postgrad@test.com";
            var post = await userManager.FindByEmailAsync(postEmail);
            if (post == null)
            {
                post = new ApplicationUser
                {
                    UserName = postEmail,
                    Email = postEmail,
                    EmailConfirmed = true,
                    FullName = "Test Postgrad",
                    UserType = "PostGraduate"
                };
                var res = await userManager.CreateAsync(post, "Postgrad@123");
                if (res.Succeeded)
                {
                    await userManager.AddToRoleAsync(post, "PostGraduate");
                }
            }
        }
    }
}
