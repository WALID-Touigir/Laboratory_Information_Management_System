/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LabRequest } from '../../types';

export function getPredefinedParameters(analysisType: string, productName: string) {
  switch (analysisType) {
    case 'Physico-Chemical Analysis':
      return [
        { name: 'Temperature at Intake', range: '2.0 - 6.0 °C', minVal: 2.0, maxVal: 6.0, isNumeric: true, unit: '°C', equipment: 'Digital Thermometer T-100', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'pH Level', range: '6.60 - 6.80', minVal: 6.60, maxVal: 6.80, isNumeric: true, unit: '', equipment: 'SevenCompact pH Meter', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Density at 15°C', range: '1.028 - 1.033 g/cm³', minVal: 1.028, maxVal: 1.033, isNumeric: true, unit: 'g/cm³', equipment: 'DMA 35 Density Meter', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Titratable Acidity', range: '0.14 - 0.16 %', minVal: 0.14, maxVal: 0.16, isNumeric: true, unit: '%', equipment: 'Automatic Titrator A-10', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
    case 'Microbiological Analysis':
      return [
        { name: 'Coliform Count', range: '0 - 10 CFU/g', minVal: 0, maxVal: 10, isNumeric: true, unit: 'CFU/g', equipment: 'Petrifilm Reader', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Escherichia coli', range: 'Absent', isNumeric: false, expectedText: 'Absent', unit: '', equipment: 'Incubator I-200', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Yeast & Mold Count', range: '0 - 100 CFU/g', minVal: 0, maxVal: 100, isNumeric: true, unit: 'CFU/g', equipment: 'Incubator I-200', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
    case 'Fat Analysis':
      let fatRange = '3.20 - 3.50 %';
      let fMin = 3.20, fMax = 3.50;
      if (productName === 'Butter') { fatRange = '80.0 - 82.5 %'; fMin = 80.0; fMax = 82.5; }
      else if (productName === 'Cream') { fatRange = '35.0 - 40.0 %'; fMin = 35.0; fMax = 40.0; }
      else if (productName === 'Cheese') { fatRange = '25.0 - 32.0 %'; fMin = 25.0; fMax = 32.0; }
      return [
        { name: 'Fat Content', range: fatRange, minVal: fMin, maxVal: fMax, isNumeric: true, unit: '%', equipment: 'Gerber Centrifuge G-01', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Moisture Level', range: productName === 'Butter' ? '15.0 - 16.0 %' : '40.0 - 55.0 %', minVal: productName === 'Butter' ? 15.0 : 40.0, maxVal: productName === 'Butter' ? 16.0 : 55.0, isNumeric: true, unit: '%', equipment: 'Moisture Analyzer M-30', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
    case 'Protein Analysis':
      let protRange = '3.0 - 3.5 %';
      let pMin = 3.0, pMax = 3.5;
      if (productName === 'Cheese') { protRange = '24.0 - 26.0 %'; pMin = 24.0; pMax = 26.0; }
      else if (productName === 'Yogurt') { protRange = '4.0 - 5.5 %'; pMin = 4.0; pMax = 5.5; }
      return [
        { name: 'Total Protein', range: protRange, minVal: pMin, maxVal: pMax, isNumeric: true, unit: '%', equipment: 'Kjeldahl Digester K-40', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'Casein Content', range: productName === 'Cheese' ? '18.0 - 22.0 %' : '2.4 - 3.2 %', minVal: productName === 'Cheese' ? 18.0 : 2.4, maxVal: productName === 'Cheese' ? 22.0 : 3.2, isNumeric: true, unit: '%', equipment: 'MilkoScan FT3', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
    case 'Acidity Analysis':
      return [
        { name: 'Titratable Acidity', range: '0.14 - 0.16 %', minVal: 0.14, maxVal: 0.16, isNumeric: true, unit: '%', equipment: 'Automatic Titrator A-10', measuredValue: '', status: 'Pending' as const, observation: '' },
        { name: 'pH Value', range: '6.60 - 6.80', minVal: 6.60, maxVal: 6.80, isNumeric: true, unit: '', equipment: 'SevenCompact pH Meter', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
    default:
      return [
        { name: 'Acidity Index', range: '0.10 - 0.20 %', minVal: 0.10, maxVal: 0.20, isNumeric: true, unit: '%', equipment: 'pH Indicator', measuredValue: '', status: 'Pending' as const, observation: '' }
      ];
  }
}

export function mapToDairyRequest(req: LabRequest): LabRequest {
  const dairyProducts = ['Whole Milk', 'Cheese', 'Butter', 'Yogurt', 'Cream'];
  const productPhases = ['Reception', 'Pasteurization', 'Packaging', 'Storage'];
  const analysisTypes = ['Physico-Chemical Analysis', 'Microbiological Analysis', 'Fat Analysis', 'Protein Analysis', 'Acidity Analysis'];
  const collectionPoints = ['Silo 1 Intake', 'Pasteurizer Outlet', 'Packaging Line A', 'Cold Room 3', 'Fermentation Vat 2'];
  const laboratories = ['Central Dairy Chemistry Lab', 'Main Microbiology Dept', 'Quality Control Division', 'Industrial Dairy Research'];

  const isDairy = dairyProducts.includes(req.productName);
  
  // Deterministic mapping based on ID hash
  const idHash = req.id.split('-').pop() || '1234';
  const idNum = parseInt(idHash, 10) || 1234;

  const mappedProduct = isDairy ? req.productName : dairyProducts[idNum % dairyProducts.length];
  
  const isDairyAnalysis = analysisTypes.includes(req.analysisTypeName || '');
  const mappedAnalysis = isDairyAnalysis ? (req.analysisTypeName || '') : analysisTypes[idNum % analysisTypes.length];
  
  const mappedBatch = req.batchNumber || `BT-2026-${idNum}`;
  const mappedPhase = req.productPhaseName || productPhases[idNum % productPhases.length];
  const mappedCollection = req.collectionPointName || collectionPoints[idNum % collectionPoints.length];
  const mappedLab = req.laboratory || laboratories[idNum % laboratories.length];

  let mappedStatus = req.status;
  if ((mappedStatus as any) === 'Queued') mappedStatus = 'PendingReception';
  if ((mappedStatus as any) === 'In Testing' || (mappedStatus as any) === 'Incubating') mappedStatus = 'InProgress';
  if ((mappedStatus as any) === 'Pending Reception') mappedStatus = 'PendingReception';
  if ((mappedStatus as any) === 'In Progress') mappedStatus = 'InProgress';

  const parameters = req.parameters || getPredefinedParameters(mappedAnalysis, mappedProduct);

  return {
    ...req,
    productName: mappedProduct,
    batchNumber: mappedBatch,
    productPhaseName: mappedPhase,
    analysisTypeName: mappedAnalysis,
    collectionPointName: mappedCollection,
    laboratory: mappedLab,
    status: mappedStatus as any,
    parameters: parameters
  };
}

export function getStatusStyles(status: string) {
  switch (status) {
    case 'Pending Reception':
      return 'bg-blue-50 text-blue-700 border border-blue-200';
    case 'Received':
      return 'bg-purple-50 text-purple-700 border border-purple-200';
    case 'In Progress':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'Completed':
      return 'bg-green-50 text-green-700 border border-green-200';
    case 'Rejected':
      return 'bg-red-50 text-red-700 border border-red-200';
    default:
      return 'bg-gray-50 text-gray-700 border border-gray-200';
  }
}

export const handleDownloadPDF = (req: LabRequest) => {
  const hasOutOfRange = (req.parameters || []).some(p => p.status === 'Requires New Measurement');
  const finalResultStatus = req.resultStatus || (hasOutOfRange ? 'Out of Range' : 'Within Range');
  const pdfContent = `%PDF-1.4
%
1 0 obj
<< /Title (Certificate of Analysis ${req.id})
   /Author (LIMS Enterprise Dairy Quality Control)
   /Subject (Analytical Compliance Audit) >>
endobj
2 0 obj
<< /Type /Catalog
   /Pages 3 0 R >>
endobj
3 0 obj
<< /Type /Pages
   /Kids [4 0 R]
   /Count 1 >>
endobj
4 0 obj
<< /Type /Page
   /Parent 3 0 R
   /MediaBox [0 0 595 842]
   /Resources << /Font << /F1 5 0 R >> >>
   /Contents 6 0 R >>
endobj
5 0 obj
<< /Type /Font
   /Subtype /Type1
   /BaseFont /Helvetica-Bold >>
endobj
6 0 obj
<< /Length 1500 >>
stream
BT
/F1 16 Tf
50 780 Td
(DAIRY QUALITY CONTROL - CERTIFICATE OF ANALYSIS) Tj
/F1 10 Tf
0 -30 Td
(Request Reference: ${req.id}) Tj
0 -18 Td
(Product Profile: ${req.productName} | Phase: ${req.productPhaseName || '—'}) Tj
0 -18 Td
(Analysis Protocol: ${req.analysisTypeName || '—'}) Tj
0 -18 Td
(Laboratory Division: ${req.laboratory || '—'}) Tj
0 -18 Td
(Collection Point: ${req.collectionPointName || '—'}) Tj
0 -18 Td
(Request Date: ${req.requestDate} ${req.receivedTime ? `| Reception Time: ${req.receivedTime}` : ''}) Tj
0 -18 Td
(Completion Date: ${req.completedDate || '2026-07-15'} | SLA Status: ${req.status}) Tj
0 -18 Td
(Result Status: ${finalResultStatus === 'Within Range' ? 'Within Range' : 'Out of Range'}) Tj
0 -25 Td
(------------------------------------------------------------------------------------) Tj
0 -20 Td
(MEASURED PARAMETERS WORKSHEET:) Tj
${(req.parameters || []).map((p, idx) => `0 -18 Td
(${idx + 1}. ${p.name}: ${p.measuredValue || 'N/A'} ${p.unit || ''} [Expected Range: ${p.range}] -> ${p.status === 'Requires New Measurement' ? 'Out of Range' : p.status} via ${p.equipment}) Tj`).join('\n')}
0 -30 Td
(------------------------------------------------------------------------------------) Tj
0 -20 Td
(Lead Analyst Authentication: John Smith) Tj
0 -15 Td
(Electronic Signature Code: SHA256-LIMS-VERIFIED-${req.id}) Tj
ET
endstream
endobj
xref
0 7
0000000000 65535 f 
0000000009 00000 n 
0000000120 00000 n 
0000000170 00000 n 
0000000230 00000 n 
0000000340 00000 n 
0000000410 00000 n 
trailer
<< /Size 7
   /Root 2 0 R >>
%%EOF`;

  const blob = new Blob([pdfContent], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Certificate_of_Analysis_${req.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

