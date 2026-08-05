using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LIMS_Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AuditingAnalysisType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "AnalysisTypes",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<int>(
                name: "CreatedBy",
                table: "AnalysisTypes",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "AnalysisTypes",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "UpdatedBy",
                table: "AnalysisTypes",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "AnalysisTypes");

            migrationBuilder.DropColumn(
                name: "CreatedBy",
                table: "AnalysisTypes");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "AnalysisTypes");

            migrationBuilder.DropColumn(
                name: "UpdatedBy",
                table: "AnalysisTypes");
        }
    }
}
