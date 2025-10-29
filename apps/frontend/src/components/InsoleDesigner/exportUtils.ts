import * as THREE from 'three';
import { InsoleParameters } from './types';
import { exportToSTL, exportToOBJ } from './geometry';
import jsPDF from 'jspdf';

export function exportToPDF(parameters: InsoleParameters, canvas: HTMLCanvasElement) {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // Add title
  pdf.setFontSize(20);
  pdf.text('OrtoCAD Insole Design Report', 20, 20);

  // Add date
  pdf.setFontSize(12);
  const date = new Date().toLocaleDateString();
  pdf.text(`Generated: ${date}`, 20, 30);

  // Add parameters section
  pdf.setFontSize(14);
  pdf.text('Design Parameters:', 20, 45);

  pdf.setFontSize(11);
  const paramList = [
    `Total Length: ${parameters.totalLength}mm`,
    `Height: ${parameters.height}mm`,
    `Toe Radius: ${parameters.toeRadius}mm`,
    `Heel Radius: ${parameters.heelRadius}mm`,
    `Inside Width: ${parameters.insideWidth}mm`,
    `Outside Width: ${parameters.outsideWidth}mm`,
    `Instep Offset: ${parameters.instepOffset}mm`,
    `Outstep Offset: ${parameters.outstepOffset}mm`,
    `Arch Support: ${parameters.adjustableArchSupport ? 'Yes' : 'No'}`,
  ];

  let yPos = 55;
  paramList.forEach((param) => {
    pdf.text(param, 25, yPos);
    yPos += 7;
  });

  // Add 3D view image
  if (canvas) {
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 150, 40, 120, 90);
  }

  // Add reference grid
  pdf.setDrawColor(200);
  pdf.setLineWidth(0.1);
  
  // Draw grid for scale reference
  const gridStartX = 20;
  const gridStartY = 140;
  const gridSize = 100;
  const gridStep = 10;

  for (let i = 0; i <= gridSize; i += gridStep) {
    pdf.line(gridStartX + i, gridStartY, gridStartX + i, gridStartY + gridSize);
    pdf.line(gridStartX, gridStartY + i, gridStartX + gridSize, gridStartY + i);
  }

  // Add scale
  pdf.setFontSize(10);
  pdf.text('Scale: 1:1 (10mm grid)', gridStartX, gridStartY - 5);

  // Add insole outline drawing
  drawInsoleOutline(pdf, parameters, gridStartX + 50, gridStartY + 50, 0.3);

  // Add footer
  pdf.setFontSize(9);
  pdf.text('OrtoCAD - Professional Orthopedic CAD Software', 20, 280);
  pdf.text('www.ortocad.com', 250, 280);

  // Save the PDF
  pdf.save(`insole-design-${Date.now()}.pdf`);
}

function drawInsoleOutline(
  pdf: jsPDF,
  parameters: InsoleParameters,
  centerX: number,
  centerY: number,
  scale: number
) {
  const {
    totalLength,
    toeRadius,
    heelRadius,
    insideWidth,
    outsideWidth,
    instepOffset,
    outstepOffset,
  } = parameters;

  // Scale all values
  const s = scale;
  const halfLength = (totalLength * s) / 2;

  pdf.setDrawColor(0);
  pdf.setLineWidth(0.5);

  // Draw simplified insole outline
  pdf.setFillColor(245, 222, 179, 50); // Light beige with transparency
  
  // Create path points
  const points: Array<[number, number]> = [];
  
  // Toe section
  for (let angle = 0; angle <= Math.PI; angle += Math.PI / 20) {
    const x = centerX + Math.cos(angle) * toeRadius * s * 0.8;
    const y = centerY - halfLength + Math.sin(angle) * toeRadius * s * 0.6;
    points.push([x, y]);
  }

  // Lateral side
  points.push([centerX + outsideWidth * s, centerY - instepOffset * s]);
  points.push([centerX + outsideWidth * s * 0.8, centerY]);
  points.push([centerX + heelRadius * s * 0.7, centerY + halfLength - heelRadius * s]);

  // Heel
  for (let angle = 0; angle <= Math.PI; angle += Math.PI / 20) {
    const x = centerX - Math.cos(angle) * heelRadius * s * 0.8;
    const y = centerY + halfLength - Math.sin(angle) * heelRadius * s * 0.6;
    points.push([x, y]);
  }

  // Medial side
  points.push([centerX - insideWidth * s * 0.6, centerY]);
  points.push([centerX - insideWidth * s, centerY - instepOffset * s]);

  // Draw the shape
  pdf.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    pdf.lineTo(points[i][0], points[i][1]);
  }
  pdf.closePath();
  pdf.fillStroke();

  // Add reference points
  pdf.setFillColor(139, 195, 74);
  const refPoints = [
    { label: 'P1', x: centerX, y: centerY - halfLength },
    { label: 'P2', x: centerX, y: centerY + halfLength },
    { label: 'P3', x: centerX - insideWidth * s, y: centerY - instepOffset * s },
    { label: 'P4', x: centerX + outsideWidth * s, y: centerY - instepOffset * s },
    { label: 'P5', x: centerX - 35 * s, y: centerY - outstepOffset * s },
    { label: 'P6', x: centerX + 35 * s, y: centerY - outstepOffset * s },
  ];

  refPoints.forEach((point) => {
    pdf.circle(point.x, point.y, 1.5, 'F');
    pdf.setFontSize(8);
    pdf.text(point.label, point.x + 3, point.y - 2);
  });

  // Draw datum line
  pdf.setDrawColor(255, 0, 0);
  pdf.setLineWidth(0.3);
  pdf.line(centerX, centerY - halfLength, centerX, centerY + halfLength);
}

export function downloadSTL(geometry: THREE.BufferGeometry, filename: string = 'insole.stl') {
  const buffer = exportToSTL(geometry);
  const blob = new Blob([buffer], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  
  URL.revokeObjectURL(url);
}

export function downloadOBJ(geometry: THREE.BufferGeometry, filename: string = 'insole.obj') {
  const objContent = exportToOBJ(geometry);
  const blob = new Blob([objContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  
  URL.revokeObjectURL(url);
}

export function downloadAMF(geometry: THREE.BufferGeometry, parameters: InsoleParameters, filename: string = 'insole.amf') {
  const positions = geometry.attributes.position.array;
  const indices = geometry.index ? geometry.index.array : [];
  
  let amf = '<?xml version="1.0" encoding="UTF-8"?>\n';
  amf += '<amf unit="millimeter" version="1.1">\n';
  amf += '  <metadata type="producer">OrtoCAD Insole Designer</metadata>\n';
  amf += `  <metadata type="created">${new Date().toISOString()}</metadata>\n`;
  
  // Add parameters as metadata
  Object.entries(parameters).forEach(([key, value]) => {
    amf += `  <metadata type="parameter:${key}">${value}</metadata>\n`;
  });
  
  amf += '  <object id="0">\n';
  amf += '    <mesh>\n';
  amf += '      <vertices>\n';
  
  // Add vertices
  for (let i = 0; i < positions.length; i += 3) {
    amf += `        <vertex>\n`;
    amf += `          <coordinates>\n`;
    amf += `            <x>${positions[i]}</x>\n`;
    amf += `            <y>${positions[i + 1]}</y>\n`;
    amf += `            <z>${positions[i + 2]}</z>\n`;
    amf += `          </coordinates>\n`;
    amf += `        </vertex>\n`;
  }
  
  amf += '      </vertices>\n';
  amf += '      <volume materialid="0">\n';
  
  // Add triangles
  for (let i = 0; i < indices.length; i += 3) {
    amf += `        <triangle>\n`;
    amf += `          <v1>${indices[i]}</v1>\n`;
    amf += `          <v2>${indices[i + 1]}</v2>\n`;
    amf += `          <v3>${indices[i + 2]}</v3>\n`;
    amf += `        </triangle>\n`;
  }
  
  amf += '      </volume>\n';
  amf += '    </mesh>\n';
  amf += '  </object>\n';
  
  // Add material
  amf += '  <material id="0">\n';
  amf += '    <metadata type="name">Insole Material</metadata>\n';
  amf += '    <color>\n';
  amf += '      <r>0.961</r>\n';
  amf += '      <g>0.871</g>\n';
  amf += '      <b>0.702</b>\n';
  amf += '    </color>\n';
  amf += '  </material>\n';
  
  amf += '</amf>';
  
  const blob = new Blob([amf], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  
  URL.revokeObjectURL(url);
}