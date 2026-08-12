using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LIMS_Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAnalystToSampleRequest : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_SampleRequests_Users_UserId",
                table: "SampleRequests");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "SampleRequests",
                newName: "AnalystId");

            migrationBuilder.RenameIndex(
                name: "IX_SampleRequests_UserId",
                table: "SampleRequests",
                newName: "IX_SampleRequests_AnalystId");

            migrationBuilder.AddForeignKey(
                name: "FK_SampleRequests_Users_AnalystId",
                table: "SampleRequests",
                column: "AnalystId",
                principalTable: "Users",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_SampleRequests_Users_AnalystId",
                table: "SampleRequests");

            migrationBuilder.RenameColumn(
                name: "AnalystId",
                table: "SampleRequests",
                newName: "UserId");

            migrationBuilder.RenameIndex(
                name: "IX_SampleRequests_AnalystId",
                table: "SampleRequests",
                newName: "IX_SampleRequests_UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_SampleRequests_Users_UserId",
                table: "SampleRequests",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id");
        }
    }
}
