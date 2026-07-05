using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudyInEgyptMVC.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSelectedPackageToUser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SelectedPackage",
                table: "AspNetUsers",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SelectedPackage",
                table: "AspNetUsers");
        }
    }
}
