import { InsoleDesign, QualityReport, ValidationResult, ManufacturingOrder } from '../../types/orthopedic';
import * as THREE from 'three';

export interface QualityStandard {
  id: string;
  name: string;
  type: 'ISO' | 'ASTM' | 'FDA' | 'CE' | 'custom';
  category: 'dimensional' | 'material' | 'functional' | 'safety' | 'biocompatibility';
  parameters: {
    name: string;
    target: number;
    tolerance: number;
    unit: string;
    testMethod: string;
    criticality: 'critical' | 'major' | 'minor';
  }[];
  description: string;
  version: string;
}

export interface QualityCheck {
  id: string;
  name: string;
  type: 'automated' | 'manual' | 'hybrid';
  stage: 'design' | 'pre_production' | 'production' | 'post_production';
  parameters: Record<string, any>;
  acceptanceCriteria: {
    parameter: string;
    operator: '>' | '<' | '=' | '>=' | '<=';
    value: number;
    unit: string;
  }[];
}

export interface QualityMetrics {
  dimensional: {
    length: { measured: number; tolerance: number; passed: boolean };
    width: { measured: number; tolerance: number; passed: boolean };
    thickness: { measured: number; tolerance: number; passed: boolean };
    symmetry: { leftRight: number; threshold: number; passed: boolean };
    surfaceRoughness: { ra: number; limit: number; passed: boolean };
  };
  geometric: {
    archHeight: { measured: number; target: number; tolerance: number; passed: boolean };
    heelCup: { depth: number; angle: number; passed: boolean };
    toeBox: { clearance: number; passed: boolean };
    contour: { deviation: number; limit: number; passed: boolean };
  };
  material: {
    hardness: { shore: number; specification: string; passed: boolean };
    density: { measured: number; target: number; tolerance: number; passed: boolean };
    compression: { resistance: number; specification: number; passed: boolean };
    durability: { cycles: number; requirement: number; passed: boolean };
  };
  functional: {
    pressureDistribution: { uniformity: number; target: number; passed: boolean };
    stabilityIndex: { value: number; minimum: number; passed: boolean };
    comfortScore: { rating: number; minimum: number; passed: boolean };
    biomechanicalPerformance: { efficiency: number; target: number; passed: boolean };
  };
  safety: {
    biocompatibility: { tested: boolean; passed: boolean };
    allergenFree: { certified: boolean; passed: boolean };
    edgeSmooth: { rating: number; minimum: number; passed: boolean };
    noSharpEdges: { verified: boolean; passed: boolean };
  };
}

export class QualityAssurance {
  private standards: Map<string, QualityStandard> = new Map();
  private qualityChecks: QualityCheck[] = [];

  constructor() {
    this.initializeStandards();
    this.initializeQualityChecks();
  }

  // Design Validation
  async validateDesign(design: InsoleDesign): Promise<ValidationResult> {
    const validationResults: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    try {
      // Dimensional validation
      const dimensionalCheck = await this.validateDimensions(design);
      this.mergeValidationResults(validationResults, dimensionalCheck);

      // Geometric validation
      const geometricCheck = await this.validateGeometry(design);
      this.mergeValidationResults(validationResults, geometricCheck);

      // Material validation
      const materialCheck = await this.validateMaterials(design);
      this.mergeValidationResults(validationResults, materialCheck);

      // Biomechanical validation
      const biomechanicalCheck = await this.validateBiomechanics(design);
      this.mergeValidationResults(validationResults, biomechanicalCheck);

      // Manufacturing feasibility
      const manufacturingCheck = await this.validateManufacturability(design);
      this.mergeValidationResults(validationResults, manufacturingCheck);

      // Safety validation
      const safetyCheck = await this.validateSafety(design);
      this.mergeValidationResults(validationResults, safetyCheck);

      // Overall validation status
      validationResults.isValid = validationResults.errors.length === 0;

      // Generate recommendations
      validationResults.recommendations = await this.generateRecommendations(validationResults);

    } catch (error) {
      validationResults.isValid = false;
      validationResults.errors.push(`Validation failed: ${error}`);
    }

    return validationResults;
  }

  // Manufacturing Quality Control
  async performQualityControl(order: ManufacturingOrder, stage: 'pre_production' | 'production' | 'post_production'): Promise<QualityReport> {
    const report: QualityReport = {
      id: this.generateReportId(),
      orderId: order.id,
      designId: order.designId,
      projectId: order.projectId,
      patientId: order.patientId,
      reportNumber: this.generateReportNumber(),
      inspector: 'QA_System',
      inspectionDate: new Date(),
      type: stage === 'post_production' ? 'final_inspection' : 'in_process',
      standards: ['ISO_13485', 'ISO_22523', 'ASTM_F1883'],
      measurements: await this.performMeasurements(order, stage),
      defects: [],
      overallGrade: 'A',
      approved: false,
      certifications: [],
      recommendations: [],
      attachments: []
    };

    // Perform stage-specific checks
    const checksForStage = this.qualityChecks.filter(check => check.stage === stage);
    
    for (const check of checksForStage) {
      const checkResult = await this.performQualityCheck(check, order, report);
      if (!checkResult.passed) {
        report.defects.push({
          type: check.name,
          severity: checkResult.severity,
          location: checkResult.location,
          description: checkResult.description,
          correctionRequired: checkResult.severity !== 'minor'
        });
      }
    }

    // Calculate overall grade
    report.overallGrade = this.calculateOverallGrade(report);
    report.approved = report.overallGrade !== 'F' && report.defects.filter(d => d.severity === 'critical').length === 0;

    // Generate recommendations
    report.recommendations = this.generateQualityRecommendations(report);

    return report;
  }

  // Automated Inspection
  async performAutomatedInspection(geometry: THREE.BufferGeometry, specifications: any): Promise<QualityMetrics> {
    const metrics: QualityMetrics = {
      dimensional: await this.measureDimensions(geometry, specifications),
      geometric: await this.analyzeGeometry(geometry, specifications),
      material: await this.analyzeMaterial(specifications),
      functional: await this.analyzeFunctionalPerformance(geometry, specifications),
      safety: await this.analyzeSafety(geometry, specifications)
    };

    return metrics;
  }

  // Batch Quality Analysis
  async analyzeBatchQuality(orders: ManufacturingOrder[]): Promise<{
    batchId: string;
    totalItems: number;
    passRate: number;
    commonDefects: { type: string; frequency: number }[];
    trends: { parameter: string; trend: 'improving' | 'declining' | 'stable' }[];
    recommendations: string[];
  }> {
    const batchId = `batch_${Date.now()}`;
    let passedItems = 0;
    const defectCounts = new Map<string, number>();
    
    // Process each order
    for (const order of orders) {
      const report = await this.performQualityControl(order, 'post_production');
      if (report.approved) {
        passedItems++;
      }
      
      // Count defects
      for (const defect of report.defects) {
        const count = defectCounts.get(defect.type) || 0;
        defectCounts.set(defect.type, count + 1);
      }
    }

    // Analyze trends
    const trends = await this.analyzeTrends(orders);

    // Generate recommendations
    const recommendations = await this.generateBatchRecommendations(orders, defectCounts, trends);

    return {
      batchId,
      totalItems: orders.length,
      passRate: (passedItems / orders.length) * 100,
      commonDefects: Array.from(defectCounts.entries())
        .map(([type, frequency]) => ({ type, frequency }))
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 5),
      trends,
      recommendations
    };
  }

  // Process Capability Analysis
  async analyzeProcessCapability(parameter: string, measurements: number[], specifications: {
    target: number;
    upperLimit: number;
    lowerLimit: number;
  }): Promise<{
    cp: number; // Process Capability
    cpk: number; // Process Capability Index
    sigma: number; // Process sigma level
    defectRate: number; // Expected defect rate
    recommendation: string;
  }> {
    // Statistical calculations
    const mean = measurements.reduce((sum, val) => sum + val, 0) / measurements.length;
    const variance = measurements.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (measurements.length - 1);
    const standardDeviation = Math.sqrt(variance);

    // Calculate process capability indices
    const cp = (specifications.upperLimit - specifications.lowerLimit) / (6 * standardDeviation);
    const cpupper = (specifications.upperLimit - mean) / (3 * standardDeviation);
    const cplower = (mean - specifications.lowerLimit) / (3 * standardDeviation);
    const cpk = Math.min(cpupper, cplower);

    // Calculate sigma level (simplified)
    const sigma = cpk * 3;

    // Estimate defect rate (parts per million)
    const defectRate = this.calculateDefectRate(cpk);

    // Generate recommendation
    let recommendation: string;
    if (cpk >= 1.67) {
      recommendation = 'Process is excellent, maintain current controls';
    } else if (cpk >= 1.33) {
      recommendation = 'Process is adequate, monitor closely';
    } else if (cpk >= 1.0) {
      recommendation = 'Process needs improvement, investigate sources of variation';
    } else {
      recommendation = 'Process is inadequate, immediate corrective action required';
    }

    return {
      cp,
      cpk,
      sigma,
      defectRate,
      recommendation
    };
  }

  // Calibration Management
  async calibrateInstrument(instrumentId: string, referenceStandards: any[]): Promise<{
    instrumentId: string;
    calibrationDate: Date;
    nextCalibrationDue: Date;
    deviations: { parameter: string; deviation: number; withinTolerance: boolean }[];
    certificateNumber: string;
    passed: boolean;
  }> {
    const calibrationResults = {
      instrumentId,
      calibrationDate: new Date(),
      nextCalibrationDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      deviations: [] as { parameter: string; deviation: number; withinTolerance: boolean }[],
      certificateNumber: `CAL_${Date.now()}`,
      passed: true
    };

    // Perform calibration checks against reference standards
    for (const standard of referenceStandards) {
      const measuredValue = await this.measureWithInstrument(instrumentId, standard.reference);
      const deviation = Math.abs(measuredValue - standard.trueValue);
      const withinTolerance = deviation <= standard.tolerance;

      calibrationResults.deviations.push({
        parameter: standard.parameter,
        deviation,
        withinTolerance
      });

      if (!withinTolerance) {
        calibrationResults.passed = false;
      }
    }

    // Log calibration results
    await this.logCalibrationResults(calibrationResults);

    return calibrationResults;
  }

  // Private Methods

  private async validateDimensions(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Check minimum/maximum dimensions
    if (design.specifications.dimensions.length < 180 || design.specifications.dimensions.length > 350) {
      result.errors.push('Insole length outside acceptable range (180-350mm)');
      result.isValid = false;
    }

    if (design.specifications.dimensions.width < 60 || design.specifications.dimensions.width > 150) {
      result.errors.push('Insole width outside acceptable range (60-150mm)');
      result.isValid = false;
    }

    if (design.specifications.dimensions.height < 5 || design.specifications.dimensions.height > 50) {
      result.warnings.push('Insole height may cause fitting issues (recommended: 5-50mm)');
    }

    return result;
  }

  private async validateGeometry(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Check for sharp edges, undercuts, etc.
    if (design.geometry3D) {
      const geometry = new THREE.BufferGeometry();
      // Set vertices from design data
      geometry.setAttribute('position', new THREE.BufferAttribute(design.geometry3D.vertices, 3));
      geometry.computeVertexNormals();

      // Analyze geometry for manufacturing issues
      const issues = await this.analyzeGeometryIssues(geometry);
      result.warnings.push(...issues);
    }

    return result;
  }

  private async validateMaterials(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Validate material compatibility
    const material = design.specifications.materials.primary;
    const hardness = design.specifications.materials.hardness;

    if (hardness < 20 || hardness > 80) {
      result.warnings.push(`Material hardness (${hardness} Shore) may not be optimal for orthopedic use`);
    }

    // Check for biocompatibility
    const biocompatibleMaterials = ['EVA', 'PU', 'TPU', 'PE'];
    if (!biocompatibleMaterials.includes(material)) {
      result.errors.push(`Material ${material} may not be biocompatible`);
      result.isValid = false;
    }

    return result;
  }

  private async validateBiomechanics(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Analyze correction effectiveness
    for (const correction of design.specifications.corrections) {
      if (correction.parameters.intensity > 0.8) {
        result.warnings.push(`Correction ${correction.id} has high intensity, may cause discomfort`);
      }
    }

    return result;
  }

  private async validateManufacturability(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Check for manufacturing constraints
    const minWallThickness = 2.0; // mm
    if (design.specifications.dimensions.thickness && design.specifications.dimensions.thickness < minWallThickness) {
      result.errors.push(`Minimum wall thickness (${minWallThickness}mm) not met`);
      result.isValid = false;
    }

    return result;
  }

  private async validateSafety(design: InsoleDesign): Promise<ValidationResult> {
    const result: ValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      metrics: {},
      recommendations: []
    };

    // Check for safety hazards
    // This would include checks for sharp edges, toxic materials, etc.

    return result;
  }

  private mergeValidationResults(target: ValidationResult, source: ValidationResult): void {
    target.errors.push(...source.errors);
    target.warnings.push(...source.warnings);
    target.recommendations.push(...source.recommendations);
    Object.assign(target.metrics, source.metrics);
    target.isValid = target.isValid && source.isValid;
  }

  private async generateRecommendations(validation: ValidationResult): Promise<string[]> {
    const recommendations: string[] = [];

    if (validation.errors.length > 0) {
      recommendations.push('Address critical errors before proceeding to manufacturing');
    }

    if (validation.warnings.length > 3) {
      recommendations.push('Consider design review to reduce potential issues');
    }

    return recommendations;
  }

  private async performMeasurements(order: ManufacturingOrder, stage: string): Promise<QualityReport['measurements']> {
    // Mock implementation - would interface with actual measurement equipment
    return {
      dimensional: [],
      surface: {
        roughness: 1.2,
        finish: 'smooth',
        defects: []
      },
      material: {
        hardness: 45,
        density: 0.3,
        composition: { EVA: 100 }
      },
      functional: {
        pressureDistribution: [1, 2, 3, 4, 5],
        comfortRating: 8.5,
        durabilityScore: 85,
        biomechanicalMetrics: { efficiency: 92 }
      }
    };
  }

  private async performQualityCheck(check: QualityCheck, order: ManufacturingOrder, report: QualityReport): Promise<{
    passed: boolean;
    severity: 'minor' | 'major' | 'critical';
    location: string;
    description: string;
  }> {
    // Mock implementation - would perform actual quality checks
    return {
      passed: true,
      severity: 'minor',
      location: 'surface',
      description: 'Minor surface irregularity'
    };
  }

  private calculateOverallGrade(report: QualityReport): 'A' | 'B' | 'C' | 'D' | 'F' {
    const criticalDefects = report.defects.filter(d => d.severity === 'critical').length;
    const majorDefects = report.defects.filter(d => d.severity === 'major').length;
    const minorDefects = report.defects.filter(d => d.severity === 'minor').length;

    if (criticalDefects > 0) return 'F';
    if (majorDefects > 2) return 'D';
    if (majorDefects > 0 || minorDefects > 5) return 'C';
    if (minorDefects > 2) return 'B';
    return 'A';
  }

  private generateQualityRecommendations(report: QualityReport): string[] {
    const recommendations: string[] = [];

    if (report.defects.length > 0) {
      recommendations.push('Review manufacturing process to reduce defects');
    }

    if (report.overallGrade === 'F') {
      recommendations.push('Item requires rework or rejection');
    }

    return recommendations;
  }

  private async measureDimensions(geometry: THREE.BufferGeometry, specifications: any): Promise<QualityMetrics['dimensional']> {
    // Mock implementation - would perform actual measurements
    return {
      length: { measured: 250, tolerance: 2, passed: true },
      width: { measured: 95, tolerance: 1.5, passed: true },
      thickness: { measured: 12, tolerance: 0.5, passed: true },
      symmetry: { leftRight: 0.2, threshold: 0.5, passed: true },
      surfaceRoughness: { ra: 1.2, limit: 2.0, passed: true }
    };
  }

  private async analyzeGeometry(geometry: THREE.BufferGeometry, specifications: any): Promise<QualityMetrics['geometric']> {
    return {
      archHeight: { measured: 25, target: 24, tolerance: 2, passed: true },
      heelCup: { depth: 15, angle: 12, passed: true },
      toeBox: { clearance: 8, passed: true },
      contour: { deviation: 0.5, limit: 1.0, passed: true }
    };
  }

  private async analyzeMaterial(specifications: any): Promise<QualityMetrics['material']> {
    return {
      hardness: { shore: 45, specification: '40-50 Shore A', passed: true },
      density: { measured: 0.3, target: 0.35, tolerance: 0.05, passed: true },
      compression: { resistance: 150, specification: 120, passed: true },
      durability: { cycles: 100000, requirement: 50000, passed: true }
    };
  }

  private async analyzeFunctionalPerformance(geometry: THREE.BufferGeometry, specifications: any): Promise<QualityMetrics['functional']> {
    return {
      pressureDistribution: { uniformity: 85, target: 80, passed: true },
      stabilityIndex: { value: 92, minimum: 80, passed: true },
      comfortScore: { rating: 8.5, minimum: 7.0, passed: true },
      biomechanicalPerformance: { efficiency: 88, target: 85, passed: true }
    };
  }

  private async analyzeSafety(geometry: THREE.BufferGeometry, specifications: any): Promise<QualityMetrics['safety']> {
    return {
      biocompatibility: { tested: true, passed: true },
      allergenFree: { certified: true, passed: true },
      edgeSmooth: { rating: 9, minimum: 7, passed: true },
      noSharpEdges: { verified: true, passed: true }
    };
  }

  private async analyzeGeometryIssues(geometry: THREE.BufferGeometry): Promise<string[]> {
    const issues: string[] = [];
    // Mock analysis - would perform actual geometric analysis
    return issues;
  }

  private async analyzeTrends(orders: ManufacturingOrder[]): Promise<{ parameter: string; trend: 'improving' | 'declining' | 'stable' }[]> {
    // Mock implementation - would analyze historical data
    return [
      { parameter: 'dimensional_accuracy', trend: 'improving' },
      { parameter: 'surface_quality', trend: 'stable' },
      { parameter: 'production_time', trend: 'improving' }
    ];
  }

  private async generateBatchRecommendations(
    orders: ManufacturingOrder[], 
    defectCounts: Map<string, number>, 
    trends: any[]
  ): Promise<string[]> {
    const recommendations: string[] = [];

    if (defectCounts.size > 0) {
      const mostCommonDefect = Array.from(defectCounts.entries()).sort((a, b) => b[1] - a[1])[0];
      recommendations.push(`Address recurring ${mostCommonDefect[0]} issues (${mostCommonDefect[1]} occurrences)`);
    }

    return recommendations;
  }

  private calculateDefectRate(cpk: number): number {
    // Simplified calculation - would use statistical tables
    if (cpk >= 2.0) return 0.002;
    if (cpk >= 1.67) return 0.6;
    if (cpk >= 1.33) return 64;
    if (cpk >= 1.0) return 2700;
    return 66810;
  }

  private async measureWithInstrument(instrumentId: string, reference: any): Promise<number> {
    // Mock measurement - would interface with actual instruments
    return reference + (Math.random() - 0.5) * 0.1;
  }

  private async logCalibrationResults(results: any): Promise<void> {
    console.log('Calibration logged:', results.instrumentId);
  }

  private generateReportId(): string {
    return `QR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateReportNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const sequence = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
    return `QR${year}${month}${day}-${sequence}`;
  }

  private initializeStandards(): void {
    // Initialize quality standards - would load from database
    const isoStandard: QualityStandard = {
      id: 'ISO_13485',
      name: 'Medical devices - Quality management systems',
      type: 'ISO',
      category: 'safety',
      parameters: [
        {
          name: 'biocompatibility',
          target: 1,
          tolerance: 0,
          unit: 'boolean',
          testMethod: 'ISO 10993',
          criticality: 'critical'
        }
      ],
      description: 'Requirements for quality management systems for medical devices',
      version: '2016'
    };

    this.standards.set(isoStandard.id, isoStandard);
  }

  private initializeQualityChecks(): void {
    // Initialize quality checks - would load from database
    this.qualityChecks = [
      {
        id: 'dimensional_check',
        name: 'Dimensional Accuracy Check',
        type: 'automated',
        stage: 'production',
        parameters: { tolerance: 0.1 },
        acceptanceCriteria: [
          { parameter: 'length', operator: '<=', value: 2, unit: 'mm' },
          { parameter: 'width', operator: '<=', value: 1.5, unit: 'mm' }
        ]
      }
    ];
  }
}

export default QualityAssurance;