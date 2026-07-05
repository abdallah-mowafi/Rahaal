using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StudyInEgyptMVC.Data.Migrations
{
    /// <inheritdoc />
    public partial class EnhanceGalleryImageModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "FileSize",
                table: "GalleryImages",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.AddColumn<int>(
                name: "Height",
                table: "GalleryImages",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "GalleryImages",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "ThumbnailPath",
                table: "GalleryImages",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "GalleryImages",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Width",
                table: "GalleryImages",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FileSize",
                table: "GalleryImages");

            migrationBuilder.DropColumn(
                name: "Height",
                table: "GalleryImages");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "GalleryImages");

            migrationBuilder.DropColumn(
                name: "ThumbnailPath",
                table: "GalleryImages");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "GalleryImages");

            migrationBuilder.DropColumn(
                name: "Width",
                table: "GalleryImages");
        }
    }
}
