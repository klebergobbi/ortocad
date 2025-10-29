import { PatientData, InsoleDesign, ProjectData, ManufacturingOrder } from '../../types/orthopedic';
import * as THREE from 'three';

export interface ValidationRule {
  id: string;
  name: string;
  category: 'patient' | 'design' | 'manufacturing' | 'safety' | 'regulatory';
  severity: 'error' | 'warning' | 'info';
  description: string;
  validator: (data: any) => ValidationIssue[];
}

export interface ValidationIssue {
  ruleId: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  field?: string;
  value?: any;
  suggestion?: string;
  code?: string;
}

export interface SystemValidationResult {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
  summary: {
    totalIssues: number;
    criticalErrors: number;
    warnings: number;
    infos: number;
  };
  validationDate: Date;
  validatorVersion: string;
}

export class SystemValidator {
  private rules: Map<string, ValidationRule> = new Map();
  private version = '1.0.0';

  constructor() {
    this.initializeValidationRules();
  }

  // Main validation methods
  async validatePatient(patient: PatientData): Promise<SystemValidationResult> {
    const issues: ValidationIssue[] = [];
    
    // Get patient-specific rules
    const patientRules = Array.from(this.rules.values())
      .filter(rule => rule.category === 'patient');

    // Run validation rules
    for (const rule of patientRules) {
      try {
        const ruleIssues = rule.validator(patient);
        issues.push(...ruleIssues);
      } catch (error) {
        issues.push({
          ruleId: rule.id,
          severity: 'error',
          message: `Validation rule failed: ${error}`,
          code: 'RULE_EXECUTION_ERROR'
        });
      }
    }

    return this.buildValidationResult(issues);
  }

  async validateDesign(design: InsoleDesign, patient?: PatientData): Promise<SystemValidationResult> {
    const issues: ValidationIssue[] = [];
    
    // Get design-specific rules
    const designRules = Array.from(this.rules.values())
      .filter(rule => rule.category === 'design' || rule.category === 'safety');

    // Create validation context
    const context = { design, patient };

    // Run validation rules
    for (const rule of designRules) {
      try {
        const ruleIssues = rule.validator(context);
        issues.push(...ruleIssues);
      } catch (error) {
        issues.push({
          ruleId: rule.id,
          severity: 'error',
          message: `Design validation failed: ${error}`,
          code: 'DESIGN_VALIDATION_ERROR'
        });
      }
    }

    // Additional geometry validation
    if (design.geometry3D) {
      const geometryIssues = await this.validateGeometry(design.geometry3D);
      issues.push(...geometryIssues);
    }

    return this.buildValidationResult(issues);
  }

  async validateProject(project: ProjectData): Promise<SystemValidationResult> {
    const issues: ValidationIssue[] = [];

    // Basic project validation
    if (!project.name || project.name.trim().length === 0) {
      issues.push({
        ruleId: 'project_name_required',
        severity: 'error',
        message: 'Project name is required',
        field: 'name',
        suggestion: 'Provide a descriptive project name'
      });
    }

    if (!project.patientId) {
      issues.push({
        ruleId: 'patient_id_required',
        severity: 'error',
        message: 'Patient ID is required',
        field: 'patientId'
      });
    }

    if (project.dueDate && project.dueDate < new Date()) {
      issues.push({
        ruleId: 'due_date_past',
        severity: 'warning',
        message: 'Due date is in the past',
        field: 'dueDate',
        suggestion: 'Update due date to reflect current timeline'
      });
    }

    // Budget validation
    if (project.budget && project.budget.estimated <= 0) {
      issues.push({
        ruleId: 'budget_positive',
        severity: 'warning',
        message: 'Budget should be greater than zero',
        field: 'budget.estimated'
      });
    }

    return this.buildValidationResult(issues);
  }

  async validateManufacturingOrder(order: ManufacturingOrder, design?: InsoleDesign): Promise<SystemValidationResult> {
    const issues: ValidationIssue[] = [];

    // Get manufacturing rules
    const manufacturingRules = Array.from(this.rules.values())
      .filter(rule => rule.category === 'manufacturing');

    // Create validation context
    const context = { order, design };

    // Run validation rules
    for (const rule of manufacturingRules) {
      try {
        const ruleIssues = rule.validator(context);
        issues.push(...ruleIssues);
      } catch (error) {
        issues.push({
          ruleId: rule.id,
          severity: 'error',
          message: `Manufacturing validation failed: ${error}`,
          code: 'MANUFACTURING_VALIDATION_ERROR'
        });
      }
    }

    return this.buildValidationResult(issues);
  }

  // Comprehensive system validation
  async validateSystem(data: {
    patients?: PatientData[];
    designs?: InsoleDesign[];
    projects?: ProjectData[];
    orders?: ManufacturingOrder[];
  }): Promise<{
    overall: SystemValidationResult;
    patients: SystemValidationResult[];
    designs: SystemValidationResult[];
    projects: SystemValidationResult[];
    orders: SystemValidationResult[];
  }> {
    const results = {
      overall: {} as SystemValidationResult,
      patients: [] as SystemValidationResult[],
      designs: [] as SystemValidationResult[],
      projects: [] as SystemValidationResult[],
      orders: [] as SystemValidationResult[]
    };

    // Validate patients
    if (data.patients) {
      for (const patient of data.patients) {
        const result = await this.validatePatient(patient);
        results.patients.push(result);
      }
    }

    // Validate designs
    if (data.designs) {
      for (const design of data.designs) {
        const patient = data.patients?.find(p => p.id === design.patientId);
        const result = await this.validateDesign(design, patient);
        results.designs.push(result);
      }
    }

    // Validate projects
    if (data.projects) {
      for (const project of data.projects) {
        const result = await this.validateProject(project);
        results.projects.push(result);
      }
    }

    // Validate manufacturing orders
    if (data.orders) {
      for (const order of data.orders) {
        const design = data.designs?.find(d => d.id === order.designId);
        const result = await this.validateManufacturingOrder(order, design);
        results.orders.push(result);
      }
    }

    // Combine all results for overall summary
    const allIssues: ValidationIssue[] = [];
    [...results.patients, ...results.designs, ...results.projects, ...results.orders]
      .forEach(result => {
        allIssues.push(...result.errors, ...result.warnings, ...result.info);
      });

    results.overall = this.buildValidationResult(allIssues);

    return results;
  }

  // Regulatory compliance validation
  async validateRegulatoryCompliance(design: InsoleDesign): Promise<{
    fda: boolean;
    ce: boolean;
    iso13485: boolean;
    issues: ValidationIssue[];
    requiredDocuments: string[];
  }> {
    const issues: ValidationIssue[] = [];
    const requiredDocuments: string[] = [];

    // FDA validation
    let fdaCompliant = true;
    if (!design.specifications.materials.primary.includes('biocompatible')) {
      fdaCompliant = false;
      issues.push({
        ruleId: 'fda_biocompatible_material',
        severity: 'error',
        message: 'FDA requires biocompatible materials for medical devices',
        field: 'specifications.materials.primary'
      });
      requiredDocuments.push('FDA 510(k) Premarket Notification');
    }

    // CE marking validation
    let ceCompliant = true;
    if (!this.validateCERequirements(design)) {
      ceCompliant = false;
      issues.push({
        ruleId: 'ce_marking_requirements',
        severity: 'error',
        message: 'Design does not meet CE marking requirements',
        code: 'CE_NON_COMPLIANT'
      });
      requiredDocuments.push('CE Declaration of Conformity');
    }

    // ISO 13485 validation
    let iso13485Compliant = true;
    if (!this.validateISO13485(design)) {
      iso13485Compliant = false;
      issues.push({
        ruleId: 'iso13485_compliance',
        severity: 'error',
        message: 'Design does not meet ISO 13485 requirements',
        code: 'ISO13485_NON_COMPLIANT'
      });
      requiredDocuments.push('ISO 13485 Quality Management Certificate');
    }

    return {
      fda: fdaCompliant,
      ce: ceCompliant,
      iso13485: iso13485Compliant,
      issues,
      requiredDocuments
    };
  }

  // Custom validation rules management
  addValidationRule(rule: ValidationRule): void {
    this.rules.set(rule.id, rule);
  }

  removeValidationRule(ruleId: string): boolean {
    return this.rules.delete(ruleId);
  }

  updateValidationRule(ruleId: string, updates: Partial<ValidationRule>): boolean {
    const rule = this.rules.get(ruleId);
    if (!rule) return false;

    const updatedRule = { ...rule, ...updates };
    this.rules.set(ruleId, updatedRule);
    return true;
  }

  getValidationRules(category?: ValidationRule['category']): ValidationRule[] {
    const rules = Array.from(this.rules.values());
    return category ? rules.filter(rule => rule.category === category) : rules;
  }

  // Batch validation
  async validateBatch(items: any[], validator: (item: any) => Promise<SystemValidationResult>): Promise<{
    results: SystemValidationResult[];
    summary: {
      total: number;
      valid: number;
      invalid: number;
      totalErrors: number;
      totalWarnings: number;
    };
  }> {
    const results: SystemValidationResult[] = [];
    
    for (const item of items) {
      try {
        const result = await validator(item);
        results.push(result);
      } catch (error) {
        results.push({
          isValid: false,
          errors: [{
            ruleId: 'batch_validation_error',
            severity: 'error',
            message: `Batch validation failed: ${error}`,
            code: 'BATCH_ERROR'
          }],
          warnings: [],
          info: [],
          summary: { totalIssues: 1, criticalErrors: 1, warnings: 0, infos: 0 },
          validationDate: new Date(),
          validatorVersion: this.version
        });
      }
    }

    const summary = {
      total: results.length,
      valid: results.filter(r => r.isValid).length,
      invalid: results.filter(r => !r.isValid).length,
      totalErrors: results.reduce((sum, r) => sum + r.errors.length, 0),
      totalWarnings: results.reduce((sum, r) => sum + r.warnings.length, 0)
    };

    return { results, summary };
  }

  // Private helper methods
  private async validateGeometry(geometry: { vertices: Float32Array; faces: Uint32Array }): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    // Check for degenerate triangles
    const vertices = geometry.vertices;
    const faces = geometry.faces;

    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i] * 3;
      const b = faces[i + 1] * 3;
      const c = faces[i + 2] * 3;

      const v1 = new THREE.Vector3(vertices[a], vertices[a + 1], vertices[a + 2]);
      const v2 = new THREE.Vector3(vertices[b], vertices[b + 1], vertices[b + 2]);
      const v3 = new THREE.Vector3(vertices[c], vertices[c + 1], vertices[c + 2]);

      const area = new THREE.Vector3()
        .crossVectors(v2.clone().sub(v1), v3.clone().sub(v1))
        .length() / 2;

      if (area < 0.001) {
        issues.push({
          ruleId: 'degenerate_triangle',
          severity: 'warning',
          message: `Degenerate triangle detected at face ${i / 3}`,
          code: 'GEOMETRY_DEGENERATE'
        });
      }
    }

    // Check for manifold geometry
    if (!this.isManifold(geometry)) {
      issues.push({
        ruleId: 'non_manifold_geometry',
        severity: 'error',
        message: 'Geometry is not manifold - may cause manufacturing issues',
        code: 'GEOMETRY_NON_MANIFOLD',
        suggestion: 'Repair non-manifold geometry before manufacturing'
      });
    }

    return issues;
  }

  private isManifold(geometry: { vertices: Float32Array; faces: Uint32Array }): boolean {
    // Simplified manifold check - in practice would be more comprehensive
    const edges = new Map<string, number>();
    const faces = geometry.faces;

    for (let i = 0; i < faces.length; i += 3) {
      const edges_in_face = [
        [faces[i], faces[i + 1]],
        [faces[i + 1], faces[i + 2]],
        [faces[i + 2], faces[i]]
      ];

      for (const edge of edges_in_face) {
        const key = edge.sort().join('-');
        const count = edges.get(key) || 0;
        edges.set(key, count + 1);
      }
    }

    // Check if any edge is shared by more than 2 faces
    for (const count of edges.values()) {
      if (count > 2) {
        return false;
      }
    }

    return true;
  }

  private validateCERequirements(design: InsoleDesign): boolean {
    // Simplified CE validation - would include comprehensive checks
    return design.specifications.materials.primary.includes('CE approved');
  }

  private validateISO13485(design: InsoleDesign): boolean {
    // Simplified ISO 13485 validation
    return design.specifications.features.includes('quality_controlled');
  }

  private buildValidationResult(issues: ValidationIssue[]): SystemValidationResult {
    const errors = issues.filter(i => i.severity === 'error');
    const warnings = issues.filter(i => i.severity === 'warning');
    const info = issues.filter(i => i.severity === 'info');

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      info,
      summary: {
        totalIssues: issues.length,
        criticalErrors: errors.length,
        warnings: warnings.length,
        infos: info.length
      },
      validationDate: new Date(),
      validatorVersion: this.version
    };
  }

  private initializeValidationRules(): void {
    // Patient validation rules
    this.rules.set('patient_name_required', {
      id: 'patient_name_required',
      name: 'Patient Name Required',
      category: 'patient',
      severity: 'error',
      description: 'Patient must have a valid name',
      validator: (patient: PatientData) => {
        const issues: ValidationIssue[] = [];
        if (!patient.personalInfo.name || patient.personalInfo.name.trim().length === 0) {
          issues.push({
            ruleId: 'patient_name_required',
            severity: 'error',
            message: 'Patient name is required',
            field: 'personalInfo.name'
          });
        }
        return issues;
      }
    });

    this.rules.set('patient_age_valid', {
      id: 'patient_age_valid',
      name: 'Valid Patient Age',
      category: 'patient',
      severity: 'warning',
      description: 'Patient age should be reasonable',
      validator: (patient: PatientData) => {
        const issues: ValidationIssue[] = [];
        const age = new Date().getFullYear() - new Date(patient.personalInfo.dateOfBirth).getFullYear();
        if (age < 0 || age > 120) {
          issues.push({
            ruleId: 'patient_age_valid',
            severity: 'warning',
            message: 'Patient age appears to be invalid',
            field: 'personalInfo.dateOfBirth',
            value: age,
            suggestion: 'Verify date of birth is correct'
          });
        }
        return issues;
      }
    });

    // Design validation rules
    this.rules.set('design_dimensions_valid', {
      id: 'design_dimensions_valid',
      name: 'Valid Design Dimensions',
      category: 'design',
      severity: 'error',
      description: 'Design dimensions must be within acceptable ranges',
      validator: (context: { design: InsoleDesign; patient?: PatientData }) => {
        const issues: ValidationIssue[] = [];
        const { design } = context;
        
        if (design.specifications.dimensions.length < 100 || design.specifications.dimensions.length > 400) {
          issues.push({
            ruleId: 'design_dimensions_valid',
            severity: 'error',
            message: 'Insole length outside acceptable range (100-400mm)',
            field: 'specifications.dimensions.length',
            value: design.specifications.dimensions.length
          });
        }

        if (design.specifications.dimensions.width < 50 || design.specifications.dimensions.width > 200) {
          issues.push({
            ruleId: 'design_dimensions_valid',
            severity: 'error',
            message: 'Insole width outside acceptable range (50-200mm)',
            field: 'specifications.dimensions.width',
            value: design.specifications.dimensions.width
          });
        }

        return issues;
      }
    });

    // Manufacturing validation rules
    this.rules.set('manufacturing_material_available', {
      id: 'manufacturing_material_available',
      name: 'Material Availability Check',
      category: 'manufacturing',
      severity: 'warning',
      description: 'Required materials should be available for manufacturing',
      validator: (context: { order: ManufacturingOrder; design?: InsoleDesign }) => {
        const issues: ValidationIssue[] = [];
        // Mock validation - would check actual material inventory
        return issues;
      }
    });

    // Safety validation rules
    this.rules.set('safety_biocompatible_materials', {
      id: 'safety_biocompatible_materials',
      name: 'Biocompatible Materials Only',
      category: 'safety',
      severity: 'error',
      description: 'Only biocompatible materials should be used for medical devices',
      validator: (context: { design: InsoleDesign; patient?: PatientData }) => {
        const issues: ValidationIssue[] = [];
        const { design } = context;
        
        const biocompatibleMaterials = ['EVA', 'PU', 'TPU', 'Silicone'];
        const material = design.specifications.materials.primary;
        
        if (!biocompatibleMaterials.includes(material)) {
          issues.push({
            ruleId: 'safety_biocompatible_materials',
            severity: 'error',
            message: `Material ${material} may not be biocompatible`,
            field: 'specifications.materials.primary',
            value: material,
            suggestion: 'Use certified biocompatible materials'
          });
        }

        return issues;
      }
    });

    // Regulatory validation rules
    this.rules.set('regulatory_documentation_complete', {
      id: 'regulatory_documentation_complete',
      name: 'Complete Regulatory Documentation',
      category: 'regulatory',
      severity: 'error',
      description: 'All required regulatory documentation must be present',
      validator: (data: any) => {
        const issues: ValidationIssue[] = [];
        // Mock validation - would check actual documentation
        return issues;
      }
    });
  }
}

export default SystemValidator;