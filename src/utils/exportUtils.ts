import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AnalysisResult, EquivalenceResult } from '../types/logic';

function escapeCsvCell(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function exportTruthTableToCSV(
  analysis: AnalysisResult,
  includeIntermediates = false
): void {
  const headers: string[] = ['#', ...analysis.variables];
  if (includeIntermediates) {
    headers.push(...analysis.intermediateColumns.map((c) => c.label));
  }
  headers.push(analysis.normalizedExpression);

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const row of analysis.rows) {
    const cells: string[] = [String(row.rowIndex)];
    for (const v of analysis.variables) {
      cells.push(row.assignments[v] ? 'T' : 'F');
    }
    if (includeIntermediates) {
      for (const col of analysis.intermediateColumns) {
        cells.push(row.intermediates[col.label] ? 'T' : 'F');
      }
    }
    cells.push(row.result ? 'T' : 'F');
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  const csvContent = lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const safeName = analysis.normalizedExpression
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  triggerFileDownload(blob, `truth_table_${safeName || 'expression'}.csv`);
}

export function exportEquivalenceToCSV(equivalence: EquivalenceResult): void {
  const headers = [
    '#',
    ...equivalence.combinedVariables,
    equivalence.expr1.normalizedExpression,
    equivalence.expr2.normalizedExpression,
    'Match',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of equivalence.rows) {
    const cells = [
      String(row.rowIndex),
      ...equivalence.combinedVariables.map((v) => (row.assignments[v] ? 'T' : 'F')),
      row.expr1Value ? 'T' : 'F',
      row.expr2Value ? 'T' : 'F',
      row.matches ? 'MATCH' : 'DIFF',
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerFileDownload(blob, `equivalence_comparison_${Date.now()}.csv`);
}

export function exportAnalysisToPDF(analysis: AnalysisResult): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(12, 19, 40);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(9);
  doc.text('DISCRETE MATHEMATICS (UBA0422) · CAPSTONE ANALYSIS REPORT', 14, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('Automated Truth Table & Logical Expression Report', 14, 20);

  doc.setTextColor(180, 195, 220);
  doc.setFontSize(9);
  doc.text(
    `Generated: ${new Date(analysis.timestamp).toLocaleString()}   |   Authors: G.P.S. Harwesh & Abinesh`,
    14,
    28
  );

  let y = 44;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text('Expression Summary', 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [30, 41, 79], textColor: 255 },
    body: [
      ['Normalized Expression', analysis.normalizedExpression],
      ['Postfix Notation (RPN)', analysis.postfixExpression],
      ['Detected Variables', analysis.variables.join(', ') || 'None'],
      ['Total Rows (2^n)', `${analysis.totalRows} (n = ${analysis.variables.length})`],
      ['True / False Distribution', `${analysis.trueCount} True / ${analysis.falseCount} False`],
      ['Classification', analysis.classification],
    ],
  });

  const afterSummaryY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 50;
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const splitNote = doc.splitTextToSize(analysis.classificationExplanation, 182);
  doc.text(splitNote, 14, afterSummaryY + 8);

  const tableStartY = afterSummaryY + 12 + splitNote.length * 4.5;
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text('Complete Truth Table', 14, tableStartY);

  const headRow = ['#', ...analysis.variables, analysis.normalizedExpression];
  const bodyRows = analysis.rows.map((row) => [
    String(row.rowIndex),
    ...analysis.variables.map((v) => (row.assignments[v] ? 'T' : 'F')),
    row.result ? 'T' : 'F',
  ]);

  autoTable(doc, {
    startY: tableStartY + 4,
    head: [headRow],
    body: bodyRows,
    theme: 'striped',
    styles: { fontSize: 8.5, halign: 'center', cellPadding: 2.5 },
    headStyles: { fillColor: [15, 23, 46], textColor: [34, 211, 238] },
  });

  const safeName = analysis.normalizedExpression
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  doc.save(`logic_report_${safeName || 'expression'}.pdf`);
}

export function exportEquivalenceToPDF(equivalence: EquivalenceResult): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(12, 19, 40);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(9);
  doc.text('DISCRETE MATHEMATICS (UBA0422) · LOGICAL EQUIVALENCE REPORT', 14, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('Logical Equivalence Comparison Report', 14, 20);

  doc.setTextColor(180, 195, 220);
  doc.setFontSize(9);
  doc.text(
    `Generated: ${new Date(equivalence.timestamp).toLocaleString()}   |   Authors: G.P.S. Harwesh & Abinesh`,
    14,
    28
  );

  autoTable(doc, {
    startY: 42,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [30, 41, 79], textColor: 255 },
    body: [
      ['Expression 1', equivalence.expr1.normalizedExpression],
      ['Expression 2', equivalence.expr2.normalizedExpression],
      ['Combined Variables', equivalence.combinedVariables.join(', ')],
      ['Comparison Verdict', equivalence.isEquivalent ? 'EQUIVALENT' : 'NOT EQUIVALENT'],
      ['Differing Rows', `${equivalence.differingRows.length} of ${equivalence.totalRows}`],
    ],
  });

  const afterSummaryY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 95;
  const splitNote = doc.splitTextToSize(equivalence.explanation, 182);
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(splitNote, 14, afterSummaryY + 8);

  const tableY = afterSummaryY + 12 + splitNote.length * 4.5;
  autoTable(doc, {
    startY: tableY,
    head: [
      [
        '#',
        ...equivalence.combinedVariables,
        equivalence.expr1.normalizedExpression,
        equivalence.expr2.normalizedExpression,
        'Status',
      ],
    ],
    body: equivalence.rows.map((r) => [
      String(r.rowIndex),
      ...equivalence.combinedVariables.map((v) => (r.assignments[v] ? 'T' : 'F')),
      r.expr1Value ? 'T' : 'F',
      r.expr2Value ? 'T' : 'F',
      r.matches ? 'MATCH' : 'DIFF',
    ]),
    theme: 'striped',
    styles: { fontSize: 8.5, halign: 'center', cellPadding: 2.5 },
    headStyles: { fillColor: [15, 23, 46], textColor: [34, 211, 238] },
  });

  doc.save(`equivalence_report_${Date.now()}.pdf`);
}
