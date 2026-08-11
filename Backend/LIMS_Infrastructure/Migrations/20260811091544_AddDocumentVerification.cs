using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LIMS_Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDocumentVerification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DocumentVerifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    VerificationToken = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    SampleRequestId = table.Column<int>(type: "int", nullable: false),
                    IssuedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsRevoked = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DocumentVerifications", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DocumentVerifications_SampleRequestId",
                table: "DocumentVerifications",
                column: "SampleRequestId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DocumentVerifications_VerificationToken",
                table: "DocumentVerifications",
                column: "VerificationToken",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DocumentVerifications");
        }
    }
}
