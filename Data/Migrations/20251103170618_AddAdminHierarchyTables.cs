using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudyInEgyptMVC.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddAdminHierarchyTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AdminAuditLogs_AspNetUsers_ApplicationUserId",
                table: "AdminAuditLogs");

            migrationBuilder.DropForeignKey(
                name: "FK_AdminPermissions_AspNetUsers_ApplicationUserId",
                table: "AdminPermissions");

            migrationBuilder.DropForeignKey(
                name: "FK_AdminPermissions_AspNetUsers_ApplicationUserId1",
                table: "AdminPermissions");

            migrationBuilder.DropForeignKey(
                name: "FK_AspNetUsers_AspNetUsers_CreatedByAdminId",
                table: "AspNetUsers");

            migrationBuilder.DropIndex(
                name: "IX_AdminPermissions_ApplicationUserId",
                table: "AdminPermissions");

            migrationBuilder.DropIndex(
                name: "IX_AdminPermissions_ApplicationUserId1",
                table: "AdminPermissions");

            migrationBuilder.DropIndex(
                name: "IX_AdminAuditLogs_ApplicationUserId",
                table: "AdminAuditLogs");

            migrationBuilder.DropColumn(
                name: "ApplicationUserId",
                table: "AdminPermissions");

            migrationBuilder.DropColumn(
                name: "ApplicationUserId1",
                table: "AdminPermissions");

            migrationBuilder.DropColumn(
                name: "ApplicationUserId",
                table: "AdminAuditLogs");

            migrationBuilder.AlterColumn<string>(
                name: "Details",
                table: "AdminAuditLogs",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_AspNetUsers_AspNetUsers_CreatedByAdminId",
                table: "AspNetUsers",
                column: "CreatedByAdminId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AspNetUsers_AspNetUsers_CreatedByAdminId",
                table: "AspNetUsers");

            migrationBuilder.AddColumn<string>(
                name: "ApplicationUserId",
                table: "AdminPermissions",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApplicationUserId1",
                table: "AdminPermissions",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Details",
                table: "AdminAuditLogs",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(500)",
                oldMaxLength: 500,
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApplicationUserId",
                table: "AdminAuditLogs",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AdminPermissions_ApplicationUserId",
                table: "AdminPermissions",
                column: "ApplicationUserId");

            migrationBuilder.CreateIndex(
                name: "IX_AdminPermissions_ApplicationUserId1",
                table: "AdminPermissions",
                column: "ApplicationUserId1");

            migrationBuilder.CreateIndex(
                name: "IX_AdminAuditLogs_ApplicationUserId",
                table: "AdminAuditLogs",
                column: "ApplicationUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_AdminAuditLogs_AspNetUsers_ApplicationUserId",
                table: "AdminAuditLogs",
                column: "ApplicationUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_AdminPermissions_AspNetUsers_ApplicationUserId",
                table: "AdminPermissions",
                column: "ApplicationUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_AdminPermissions_AspNetUsers_ApplicationUserId1",
                table: "AdminPermissions",
                column: "ApplicationUserId1",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_AspNetUsers_AspNetUsers_CreatedByAdminId",
                table: "AspNetUsers",
                column: "CreatedByAdminId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }
    }
}
