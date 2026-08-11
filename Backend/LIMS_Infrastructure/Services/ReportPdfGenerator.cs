using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Application.Reports.Interfaces;
using QRCoder;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LIMS_Infrastructure.Services
{
    public class ReportPdfGenerator : IReportPdfGenerator
    {
        public byte[] Generate(ReportDetailsDto report,string verificationUrl,Guid verificationToken)
        {
            var qrCodeBytes = GenerateQrCode(verificationUrl);

            return Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);

                    page.Margin(35);

                    page.DefaultTextStyle(
                        x => x.FontSize(9));

                    page.Header()
                        .Element(header =>
                            BuildHeader(
                                header,
                                report));

                    page.Content()
                        .Element(content =>
                            BuildContent(
                                content,
                                report));

                    page.Footer()
                        .Element(footer =>
                            BuildFooter(
                                footer,
                                qrCodeBytes,
                                verificationToken));
                });
            })
            .GeneratePdf();
        }

        private static byte[] GenerateQrCode(string verificationUrl)
        {
            using var generator =
                new QRCodeGenerator();

            using var qrData =
                generator.CreateQrCode(
                    verificationUrl,
                    QRCodeGenerator.ECCLevel.Q);

            var qrCode =
                new PngByteQRCode(qrData);

            return qrCode.GetGraphic(10);
        }

        private static void BuildHeader(IContainer container,ReportDetailsDto report)
        {
            container.Column(column =>
            {
                column.Item()
                    .AlignCenter()
                    .Text("LABORATORY INFORMATION")
                    .FontSize(18)
                    .Bold();

                column.Item()
                    .AlignCenter()
                    .Text("MANAGEMENT SYSTEM")
                    .FontSize(14)
                    .Bold();

                column.Item()
                    .PaddingTop(5)
                    .AlignCenter()
                    .Text("LABORATORY ANALYSIS REPORT")
                    .FontSize(11);

                column.Item()
                    .PaddingTop(12)
                    .LineHorizontal(1);

                column.Item()
                    .PaddingTop(8)
                    .AlignCenter()
                    .Text(report.ReportNumber)
                    .FontSize(13)
                    .Bold();
            });
        }

        private static void BuildContent(IContainer container,ReportDetailsDto report)
        {
            container.Column(column =>
            {
                // ========================================================
                // GENERAL INFORMATION
                // ========================================================

                column.Item()
                    .PaddingTop(15)
                    .Text("Report Information")
                    .FontSize(12)
                    .Bold();

                column.Item()
                    .PaddingTop(6)
                    .Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn();
                            columns.RelativeColumn();
                        });

                        AddInfoRow(
                            table,
                            "Report Number",
                            report.ReportNumber);

                        AddInfoRow(
                            table,
                            "Requester",
                            report.RequesterName);

                        AddInfoRow(
                            table,
                            "Laboratory",
                            report.LaboratoryName);

                        AddInfoRow(
                            table,
                            "Product",
                            report.ProductName);

                        AddInfoRow(
                            table,
                            "Product Phase",
                            report.ProductPhaseName);

                        AddInfoRow(
                            table,
                            "Analysis Type",
                            report.AnalysisTypeName);

                        AddInfoRow(
                            table,
                            "Priority",
                            report.Priority.ToString());

                        AddInfoRow(
                            table,
                            "Status",
                            report.Status.ToString());

                        AddInfoRow(
                            table,
                            "Request Date",
                            FormatDate(report.RequestDate));

                        AddInfoRow(
                            table,
                            "Completion Date",
                            report.CompletionDate.HasValue
                                ? FormatDate(
                                    report.CompletionDate.Value)
                                : "N/A");
                    });

                // ========================================================
                // RESULTS SUMMARY
                // ========================================================

                column.Item()
                    .PaddingTop(18)
                    .Text("Results Summary")
                    .FontSize(12)
                    .Bold();

                column.Item()
                    .PaddingTop(5)
                    .Text(report.ResultsSummary);

                // ========================================================
                // ANALYSIS PARAMETERS
                // ========================================================

                column.Item()
                    .PaddingTop(18)
                    .Text("Analysis Results")
                    .FontSize(12)
                    .Bold();

                column.Item()
                    .PaddingTop(6)
                    .Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(2.2f);
                            columns.RelativeColumn(1.3f);
                            columns.RelativeColumn(1.5f);
                            columns.RelativeColumn(1f);
                        });

                        table.Header(header =>
                        {
                            header.Cell()
                                .Element(TableHeader)
                                .Text("Parameter");

                            header.Cell()
                                .Element(TableHeader)
                                .Text("Result");

                            header.Cell()
                                .Element(TableHeader)
                                .Text("Reference Range");

                            header.Cell()
                                .Element(TableHeader)
                                .Text("Status");
                        });

                        foreach (var parameter in report.Parameters)
                        {
                            table.Cell()
                                .Element(TableCell)
                                .Text(parameter.ParameterName);

                            table.Cell()
                                .Element(TableCell)
                                .Text(parameter.Result);

                            table.Cell()
                                .Element(TableCell)
                                .Text(parameter.ReferenceRange);

                            table.Cell()
                                .Element(TableCell)
                                .Text(parameter.Status);
                        }
                    });

                // ========================================================
                // DECLARATION
                // ========================================================

                column.Item()
                    .PaddingTop(25)
                    .Text(
                        "This document was electronically generated " +
                        "by the Laboratory Information Management System.")
                    .FontSize(8);
            });
        }

        private static void AddInfoRow(TableDescriptor table, string label, string value)
        {
            table.Cell()
                .Element(TableCell)
                .Text(label)
                .Bold();

            table.Cell()
                .Element(TableCell)
                .Text(value);
        }

        private static IContainer TableHeader(IContainer container)
        {
            return container
                .Background(Colors.Grey.Lighten2)
                .Border(1)
                .BorderColor(Colors.Grey.Medium)
                .Padding(5);
        }

        private static IContainer TableCell(IContainer container)
        {
            return container
                .Border(1)
                .BorderColor(Colors.Grey.Lighten2)
                .Padding(5);
        }

        private static void BuildFooter( IContainer container,byte[] qrCodeBytes,Guid verificationToken)
        {
            container.Row(row =>
            {
                row.RelativeItem()
                    .Column(column =>
                    {
                        column.Item()
                            .Text(
                                "Document Verification")
                            .Bold()
                            .FontSize(9);

                        column.Item()
                            .PaddingTop(3)
                            .Text(
                                "Scan the QR code to verify " +
                                "the authenticity of this document.")
                            .FontSize(7);

                        column.Item()
                            .PaddingTop(3)
                            .Text(
                                $"Verification ID: {verificationToken}")
                            .FontSize(6);
                    });

                row.ConstantItem(65)
                    .Height(65)
                    .Image(qrCodeBytes);
            });
        }

        private static string FormatDate(DateTime date)
        {
            return date.ToString(
                "yyyy-MM-dd HH:mm:ss");
        }
    }
}
