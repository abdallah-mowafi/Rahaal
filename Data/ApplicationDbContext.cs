using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<ApplicationForm> Applications { get; set; }
        public DbSet<Page> Pages { get; set; }
        public DbSet<ContactMessage> ContactMessages { get; set; }
        public DbSet<GalleryImage> GalleryImages { get; set; }
        public DbSet<Testimonial> Testimonials { get; set; }
        public DbSet<StudentMessage> StudentMessages { get; set; }
        public DbSet<AdmissionRequest> AdmissionRequests { get; set; }
        
        // Admin hierarchy entities
        public DbSet<AdminPermission> AdminPermissions { get; set; }
        public DbSet<AdminAuditLog> AdminAuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Configure AdminPermission
            builder.Entity<AdminPermission>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.AdminId).IsRequired().HasMaxLength(450);
                entity.Property(e => e.GrantedByAdminId).IsRequired().HasMaxLength(450);
                entity.Property(e => e.Module).IsRequired().HasConversion<string>();
                entity.Property(e => e.Action).IsRequired().HasConversion<string>();
                entity.Property(e => e.Notes).HasMaxLength(500);
                
                // Composite unique index to prevent duplicate permissions
                entity.HasIndex(e => new { e.AdminId, e.Module, e.Action })
                    .IsUnique()
                    .HasDatabaseName("IX_AdminPermissions_AdminId_Module_Action");
                
                // Foreign key relationships
                entity.HasOne(e => e.Admin)
                    .WithMany(u => u.AdminPermissions)
                    .HasForeignKey(e => e.AdminId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.GrantedByAdmin)
                    .WithMany(u => u.GrantedPermissions)
                    .HasForeignKey(e => e.GrantedByAdminId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configure AdminAuditLog
            builder.Entity<AdminAuditLog>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.AdminId).IsRequired().HasMaxLength(450);
                entity.Property(e => e.Action).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Module).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Details).HasMaxLength(500);
                entity.Property(e => e.IpAddress).IsRequired().HasMaxLength(45);
                entity.Property(e => e.Timestamp).IsRequired();
                
                entity.HasOne(e => e.Admin)
                    .WithMany(u => u.AdminActions)
                    .HasForeignKey(e => e.AdminId)
                    .OnDelete(DeleteBehavior.Restrict);
                    
                // Performance indexes
                entity.HasIndex(e => new { e.AdminId, e.Timestamp });
                entity.HasIndex(e => e.Timestamp);
            });

            // Configure ApplicationUser admin hierarchy
            builder.Entity<ApplicationUser>(entity =>
            {
                entity.HasOne(u => u.CreatedByAdmin)
                    .WithMany(u => u.CreatedSubAdmins)
                    .HasForeignKey(u => u.CreatedByAdminId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
