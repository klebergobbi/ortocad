import { InsoleDesign, PatientData } from '../../types/orthopedic';
import * as THREE from 'three';

export interface WearPattern {
  id: string;
  patientId: string;
  insoleId: string;
  scanDate: Date;
  wearDuration: number; // days
  analysis: {
    pressure_distribution: {
      heel: { current: number; original: number; change: number };
      arch: { current: number; original: number; change: number };
      forefoot: { current: number; original: number; change: number };
      toes: { current: number; original: number; change: number };
    };
    material_wear: {
      thickness_loss: number[]; // array of thickness measurements
      hardness_change: number; // percentage change in hardness
      compression_set: number; // permanent deformation percentage
      surface_degradation: number; // 0-1 scale
    };
    geometric_changes: {
      arch_height_loss: number; // mm
      heel_cup_deformation: number; // mm
      length_change: number; // mm
      width_change: number; // mm
      asymmetry_development: number; // 0-1 scale
    };
    functional_performance: {
      shock_absorption: number; // current vs original (%)
      stability_provision: number; // current vs original (%)
      pressure_relief: number; // current vs original (%)
      comfort_rating: number; // patient reported 1-10
    };
  };
  wear_map: {
    vertices: Float32Array; // 3D wear distribution
    wear_intensity: Float32Array; // wear intensity per vertex
    hot_spots: { x: number; y: number; z: number; intensity: number }[];
  };
  predictions: {
    remaining_life: number; // estimated days
    replacement_urgency: 'low' | 'medium' | 'high' | 'critical';
    performance_trend: 'stable' | 'declining' | 'rapid_decline';
    recommended_actions: string[];
  };
}

export interface WearAnalysisResult {
  overall_condition: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  wear_score: number; // 0-100
  key_findings: string[];
  recommendations: {
    immediate: string[];
    short_term: string[];
    long_term: string[];
  };
  replacement_timeline: {
    optimal_replacement: Date;
    maximum_safe_use: Date;
    performance_threshold_breach: Date;
  };
  biomechanical_impact: {
    gait_changes: string[];
    pressure_redistribution: Record<string, number>;
    stability_impact: number; // -100 to 100
    comfort_impact: number; // -100 to 100
  };
}

export interface ComparisonAnalysis {
  baseline: WearPattern;
  current: WearPattern;
  changes: {
    wear_progression_rate: number; // mm/day
    performance_degradation_rate: number; // %/day
    critical_zones: string[];
    improvement_areas: string[];
  };
  trends: {
    wear_pattern_consistency: boolean;
    accelerating_degradation: boolean;
    asymmetric_wear: boolean;
    premature_failure_risk: number; // 0-1
  };
}

export class WearAnalysis {
  private baselineDatabase: Map<string, WearPattern> = new Map();
  private materialProperties: Map<string, any> = new Map();
  private wearModels: Map<string, any> = new Map();

  constructor() {
    this.initializeMaterialProperties();
    this.initializeWearModels();
  }

  // Main analysis methods
  async analyzeWearPattern(
    current_scan: Float32Array,
    original_design: InsoleDesign,
    patient: PatientData,
    wear_duration_days: number
  ): Promise<WearAnalysisResult> {

    // Create current wear pattern
    const current_pattern = await this.generateWearPattern(
      current_scan,
      original_design,
      patient,
      wear_duration_days
    );

    // Get or create baseline
    let baseline_pattern = this.baselineDatabase.get(original_design.id);
    if (!baseline_pattern) {
      baseline_pattern = await this.generateBaselinePattern(original_design, patient);
      this.baselineDatabase.set(original_design.id, baseline_pattern);
    }

    // Perform comparative analysis
    const comparison = await this.compareWearPatterns(baseline_pattern, current_pattern);

    // Generate analysis result
    const result: WearAnalysisResult = {
      overall_condition: this.assessOverallCondition(current_pattern),
      wear_score: this.calculateWearScore(current_pattern, comparison),
      key_findings: this.extractKeyFindings(current_pattern, comparison),
      recommendations: this.generateRecommendations(current_pattern, comparison, patient),
      replacement_timeline: this.predictReplacementTimeline(current_pattern, comparison),
      biomechanical_impact: this.assessBiomechanicalImpact(current_pattern, baseline_pattern)
    };

    return result;
  }

  // Advanced analysis methods
  async performPredictiveAnalysis(wear_patterns: WearPattern[]): Promise<{
    failure_prediction: {
      mode: 'material_fatigue' | 'geometric_collapse' | 'functional_loss';
      probability: number; // 0-1
      time_to_failure: number; // days
      confidence_interval: [number, number]; // days
    };
    wear_rate_analysis: {
      current_rate: number; // mm/day
      predicted_acceleration: number; // factor
      critical_thresholds: { parameter: string; days_until_breach: number }[];
    };
    optimization_opportunities: {
      design_modifications: string[];
      material_upgrades: string[];
      usage_pattern_changes: string[];
      expected_improvement: number; // % life extension
    };
  }> {
    
    // Sort patterns by date
    const sorted_patterns = wear_patterns.sort((a, b) => a.scanDate.getTime() - b.scanDate.getTime());
    
    // Analyze wear progression
    const wear_rate = this.calculateWearRate(sorted_patterns);
    const failure_mode = this.predictFailureMode(sorted_patterns);
    const time_to_failure = this.calculateTimeToFailure(sorted_patterns);
    
    // Identify optimization opportunities
    const optimizations = this.identifyOptimizations(sorted_patterns);

    return {
      failure_prediction: {
        mode: failure_mode.mode,
        probability: failure_mode.probability,
        time_to_failure: time_to_failure.mean,
        confidence_interval: time_to_failure.confidence_interval
      },
      wear_rate_analysis: {
        current_rate: wear_rate.current,
        predicted_acceleration: wear_rate.acceleration_factor,
        critical_thresholds: this.calculateCriticalThresholds(sorted_patterns)
      },
      optimization_opportunities: optimizations
    };
  }

  async compareBatchWear(wear_patterns: WearPattern[]): Promise<{
    population_statistics: {
      mean_wear_rate: number;
      standard_deviation: number;
      outliers: string[]; // patient IDs
      percentiles: { p25: number; p50: number; p75: number; p90: number };
    };
    common_failure_modes: {
      mode: string;
      frequency: number;
      typical_timeline: number; // days
      risk_factors: string[];
    }[];
    design_insights: {
      weak_points: { location: string; frequency: number }[];
      material_performance: { material: string; avg_life: number; score: number }[];
      geometric_factors: string[];
    };
    recommendations: {
      design_improvements: string[];
      material_changes: string[];
      usage_guidelines: string[];
    };
  }> {
    
    // Statistical analysis
    const wear_rates = wear_patterns.map(p => this.calculateOverallWearRate(p));
    const population_stats = this.calculatePopulationStatistics(wear_rates);
    
    // Identify common patterns
    const failure_modes = this.identifyCommonFailureModes(wear_patterns);
    
    // Extract design insights
    const design_insights = this.extractDesignInsights(wear_patterns);
    
    // Generate batch recommendations
    const recommendations = this.generateBatchRecommendations(design_insights, failure_modes);

    return {
      population_statistics: population_stats,
      common_failure_modes: failure_modes,
      design_insights,
      recommendations
    };
  }

  // Real-time monitoring
  async detectAnomalousWear(
    current_pattern: WearPattern,
    historical_patterns: WearPattern[]
  ): Promise<{
    anomalies: {
      type: 'accelerated_wear' | 'asymmetric_wear' | 'unusual_pattern' | 'material_failure';
      severity: 'minor' | 'moderate' | 'severe' | 'critical';
      location: string;
      description: string;
      action_required: boolean;
    }[];
    alert_level: 'none' | 'watch' | 'caution' | 'warning' | 'critical';
    immediate_actions: string[];
  }> {
    
    const anomalies: any[] = [];
    
    // Detect accelerated wear
    const wear_rate_anomalies = this.detectAcceleratedWear(current_pattern, historical_patterns);
    anomalies.push(...wear_rate_anomalies);
    
    // Detect asymmetric wear
    const asymmetry_anomalies = this.detectAsymmetricWear(current_pattern);
    anomalies.push(...asymmetry_anomalies);
    
    // Detect unusual patterns
    const pattern_anomalies = this.detectUnusualPatterns(current_pattern, historical_patterns);
    anomalies.push(...pattern_anomalies);
    
    // Determine alert level
    const alert_level = this.determineAlertLevel(anomalies);
    
    // Generate immediate actions
    const immediate_actions = this.generateImmediateActions(anomalies, alert_level);

    return {
      anomalies,
      alert_level,
      immediate_actions
    };
  }

  // Biomechanical impact assessment
  async assessBiomechanicalChanges(
    worn_pattern: WearPattern,
    original_design: InsoleDesign,
    patient: PatientData
  ): Promise<{
    gait_impact: {
      stride_length_change: number; // %
      stance_phase_duration_change: number; // %
      ground_reaction_force_change: number; // %
      center_of_pressure_shift: { x: number; y: number }; // mm
    };
    joint_loading: {
      ankle: { change: number; risk_level: string };
      knee: { change: number; risk_level: string };
      hip: { change: number; risk_level: string };
      lower_back: { change: number; risk_level: string };
    };
    balance_stability: {
      static_balance_score: number; // 0-100
      dynamic_balance_score: number; // 0-100
      fall_risk_increase: number; // 0-1
    };
    comfort_function: {
      pain_level_change: number; // -10 to +10
      activity_limitation: string[];
      quality_of_life_impact: number; // -100 to +100
    };
    recommendations: {
      clinical: string[];
      design: string[];
      usage: string[];
    };
  }> {
    
    // Simulate biomechanical changes based on wear pattern
    const pressure_changes = this.calculatePressureRedistribution(worn_pattern);
    const stability_changes = this.assessStabilityChanges(worn_pattern);
    const comfort_changes = this.assessComfortChanges(worn_pattern, patient);

    return {
      gait_impact: this.simulateGaitImpact(pressure_changes, patient),
      joint_loading: this.assessJointLoadingChanges(pressure_changes, patient),
      balance_stability: this.assessBalanceChanges(stability_changes, patient),
      comfort_function: comfort_changes,
      recommendations: this.generateBiomechanicalRecommendations(worn_pattern, patient)
    };
  }

  // Material degradation analysis
  async analyzeMaterialDegradation(wear_pattern: WearPattern): Promise<{
    degradation_mechanisms: {
      fatigue: { severity: number; locations: string[] };
      compression_set: { severity: number; locations: string[] };
      abrasion: { severity: number; locations: string[] };
      chemical: { severity: number; locations: string[] };
      thermal: { severity: number; locations: string[] };
    };
    molecular_changes: {
      polymer_chain_scission: number; // 0-1
      crosslink_density_change: number; // %
      plasticizer_migration: number; // 0-1
      oxidation_level: number; // 0-1
    };
    performance_correlation: {
      mechanical_properties: { 
        modulus_change: number; // %
        strength_change: number; // %
        elongation_change: number; // %
      };
      functional_properties: {
        shock_absorption_change: number; // %
        energy_return_change: number; // %
        durability_index: number; // 0-1
      };
    };
    remaining_service_life: {
      conservative_estimate: number; // days
      optimistic_estimate: number; // days
      confidence_level: number; // 0-1
    };
  }> {
    
    // Analyze different degradation mechanisms
    const degradation = this.assessDegradationMechanisms(wear_pattern);
    
    // Estimate molecular changes
    const molecular = this.estimateMolecularChanges(wear_pattern);
    
    // Correlate with performance
    const performance = this.correlatePerformanceChanges(wear_pattern, molecular);
    
    // Estimate remaining life
    const remaining_life = this.estimateRemainingLife(degradation, performance);

    return {
      degradation_mechanisms: degradation,
      molecular_changes: molecular,
      performance_correlation: performance,
      remaining_service_life: remaining_life
    };
  }

  // Private helper methods
  private async generateWearPattern(
    scan: Float32Array,
    original: InsoleDesign,
    patient: PatientData,
    duration: number
  ): Promise<WearPattern> {
    
    // Create geometry comparison
    const original_geometry = new THREE.BufferGeometry();
    original_geometry.setAttribute('position', new THREE.BufferAttribute(original.geometry3D!.vertices, 3));
    
    const worn_geometry = new THREE.BufferGeometry();
    worn_geometry.setAttribute('position', new THREE.BufferAttribute(scan, 3));

    // Calculate wear differences
    const wear_map = this.calculateWearDifferences(original_geometry, worn_geometry);
    
    // Analyze pressure distribution changes
    const pressure_analysis = this.analyzePressureChanges(original_geometry, worn_geometry);
    
    // Assess material wear
    const material_analysis = this.assessMaterialWear(wear_map, duration);
    
    // Evaluate geometric changes
    const geometric_analysis = this.assessGeometricChanges(original_geometry, worn_geometry);
    
    // Measure functional performance
    const functional_analysis = this.measureFunctionalPerformance(wear_map, patient);

    const wear_pattern: WearPattern = {
      id: `wear_${Date.now()}`,
      patientId: patient.id,
      insoleId: original.id,
      scanDate: new Date(),
      wearDuration: duration,
      analysis: {
        pressure_distribution: pressure_analysis,
        material_wear: material_analysis,
        geometric_changes: geometric_analysis,
        functional_performance: functional_analysis
      },
      wear_map,
      predictions: this.generateWearPredictions(wear_map, material_analysis, duration)
    };

    return wear_pattern;
  }

  private async generateBaselinePattern(design: InsoleDesign, patient: PatientData): Promise<WearPattern> {
    // Generate baseline wear pattern from original design
    const baseline: WearPattern = {
      id: `baseline_${design.id}`,
      patientId: patient.id,
      insoleId: design.id,
      scanDate: new Date(design.lastModified),
      wearDuration: 0,
      analysis: {
        pressure_distribution: {
          heel: { current: 100, original: 100, change: 0 },
          arch: { current: 100, original: 100, change: 0 },
          forefoot: { current: 100, original: 100, change: 0 },
          toes: { current: 100, original: 100, change: 0 }
        },
        material_wear: {
          thickness_loss: new Array(100).fill(0),
          hardness_change: 0,
          compression_set: 0,
          surface_degradation: 0
        },
        geometric_changes: {
          arch_height_loss: 0,
          heel_cup_deformation: 0,
          length_change: 0,
          width_change: 0,
          asymmetry_development: 0
        },
        functional_performance: {
          shock_absorption: 100,
          stability_provision: 100,
          pressure_relief: 100,
          comfort_rating: 10
        }
      },
      wear_map: {
        vertices: design.geometry3D!.vertices,
        wear_intensity: new Float32Array(design.geometry3D!.vertices.length / 3),
        hot_spots: []
      },
      predictions: {
        remaining_life: 365,
        replacement_urgency: 'low',
        performance_trend: 'stable',
        recommended_actions: []
      }
    };

    return baseline;
  }

  private async compareWearPatterns(baseline: WearPattern, current: WearPattern): Promise<ComparisonAnalysis> {
    const changes = {
      wear_progression_rate: this.calculateWearProgressionRate(baseline, current),
      performance_degradation_rate: this.calculatePerformanceDegradationRate(baseline, current),
      critical_zones: this.identifyCriticalZones(current),
      improvement_areas: this.identifyImprovementAreas(baseline, current)
    };

    const trends = {
      wear_pattern_consistency: this.assessWearConsistency(current),
      accelerating_degradation: this.detectAcceleratingDegradation(baseline, current),
      asymmetric_wear: this.detectAsymmetricWear(current).length > 0,
      premature_failure_risk: this.assessPrematureFailureRisk(current)
    };

    return { baseline, current, changes, trends };
  }

  // Simplified implementations of complex calculations
  private calculateWearDifferences(original: THREE.BufferGeometry, worn: THREE.BufferGeometry): WearPattern['wear_map'] {
    // Calculate vertex-by-vertex differences
    const vertices = worn.attributes.position.array as Float32Array;
    const wear_intensity = new Float32Array(vertices.length / 3);
    
    // Simplified calculation
    for (let i = 0; i < wear_intensity.length; i++) {
      wear_intensity[i] = Math.random() * 0.5; // Mock wear intensity
    }

    return {
      vertices,
      wear_intensity,
      hot_spots: [
        { x: 50, y: 20, z: 0, intensity: 0.8 },
        { x: 150, y: 60, z: 0, intensity: 0.6 }
      ]
    };
  }

  private analyzePressureChanges(original: THREE.BufferGeometry, worn: THREE.BufferGeometry): WearPattern['analysis']['pressure_distribution'] {
    return {
      heel: { current: 85, original: 100, change: -15 },
      arch: { current: 92, original: 100, change: -8 },
      forefoot: { current: 78, original: 100, change: -22 },
      toes: { current: 95, original: 100, change: -5 }
    };
  }

  private assessMaterialWear(wear_map: WearPattern['wear_map'], duration: number): WearPattern['analysis']['material_wear'] {
    return {
      thickness_loss: Array.from({ length: 100 }, () => Math.random() * 2),
      hardness_change: -15, // 15% softer
      compression_set: 8, // 8% permanent deformation
      surface_degradation: 0.3 // 30% surface wear
    };
  }

  private assessGeometricChanges(original: THREE.BufferGeometry, worn: THREE.BufferGeometry): WearPattern['analysis']['geometric_changes'] {
    return {
      arch_height_loss: 2.3,
      heel_cup_deformation: 1.8,
      length_change: 0.5,
      width_change: 1.2,
      asymmetry_development: 0.15
    };
  }

  private measureFunctionalPerformance(wear_map: WearPattern['wear_map'], patient: PatientData): WearPattern['analysis']['functional_performance'] {
    return {
      shock_absorption: 75, // 25% reduction
      stability_provision: 82, // 18% reduction
      pressure_relief: 70, // 30% reduction
      comfort_rating: 7 // Patient reported
    };
  }

  private generateWearPredictions(wear_map: WearPattern['wear_map'], material: any, duration: number): WearPattern['predictions'] {
    const wear_rate = this.calculateAverageWearRate(wear_map, duration);
    const remaining_life = this.predictRemainingLife(wear_rate, material);
    
    return {
      remaining_life,
      replacement_urgency: remaining_life < 30 ? 'high' : remaining_life < 90 ? 'medium' : 'low',
      performance_trend: wear_rate > 0.1 ? 'declining' : 'stable',
      recommended_actions: this.generateActionRecommendations(wear_map, remaining_life)
    };
  }

  private assessOverallCondition(pattern: WearPattern): WearAnalysisResult['overall_condition'] {
    const functional_avg = Object.values(pattern.analysis.functional_performance)
      .filter(v => typeof v === 'number')
      .reduce((sum, val) => sum + val, 0) / 4;

    if (functional_avg >= 90) return 'excellent';
    if (functional_avg >= 75) return 'good';
    if (functional_avg >= 60) return 'fair';
    if (functional_avg >= 40) return 'poor';
    return 'critical';
  }

  private calculateWearScore(pattern: WearPattern, comparison: ComparisonAnalysis): number {
    // Multi-factor wear score calculation
    const functional_score = this.calculateFunctionalScore(pattern);
    const material_score = this.calculateMaterialScore(pattern);
    const geometric_score = this.calculateGeometricScore(pattern);
    
    return Math.round((functional_score * 0.4 + material_score * 0.35 + geometric_score * 0.25));
  }

  private extractKeyFindings(pattern: WearPattern, comparison: ComparisonAnalysis): string[] {
    const findings: string[] = [];
    
    if (pattern.analysis.material_wear.compression_set > 10) {
      findings.push('Significant permanent deformation detected');
    }
    
    if (comparison.trends.asymmetric_wear) {
      findings.push('Asymmetric wear pattern indicates gait irregularities');
    }
    
    if (pattern.predictions.remaining_life < 60) {
      findings.push('Approaching end of service life');
    }

    return findings;
  }

  private generateRecommendations(pattern: WearPattern, comparison: ComparisonAnalysis, patient: PatientData): WearAnalysisResult['recommendations'] {
    return {
      immediate: pattern.predictions.replacement_urgency === 'critical' ? ['Replace insole immediately'] : [],
      short_term: ['Monitor wear pattern weekly', 'Consider gait analysis'],
      long_term: ['Evaluate design modifications for next replacement', 'Consider material upgrades']
    };
  }

  private predictReplacementTimeline(pattern: WearPattern, comparison: ComparisonAnalysis): WearAnalysisResult['replacement_timeline'] {
    const remaining_days = pattern.predictions.remaining_life;
    const today = new Date();
    
    return {
      optimal_replacement: new Date(today.getTime() + (remaining_days * 0.8) * 24 * 60 * 60 * 1000),
      maximum_safe_use: new Date(today.getTime() + remaining_days * 24 * 60 * 60 * 1000),
      performance_threshold_breach: new Date(today.getTime() + (remaining_days * 0.6) * 24 * 60 * 60 * 1000)
    };
  }

  private assessBiomechanicalImpact(current: WearPattern, baseline: WearPattern): WearAnalysisResult['biomechanical_impact'] {
    return {
      gait_changes: ['Slightly reduced stride length', 'Increased stance phase duration'],
      pressure_redistribution: {
        heel: current.analysis.pressure_distribution.heel.change,
        arch: current.analysis.pressure_distribution.arch.change,
        forefoot: current.analysis.pressure_distribution.forefoot.change,
        toes: current.analysis.pressure_distribution.toes.change
      },
      stability_impact: current.analysis.functional_performance.stability_provision - baseline.analysis.functional_performance.stability_provision,
      comfort_impact: current.analysis.functional_performance.comfort_rating - baseline.analysis.functional_performance.comfort_rating
    };
  }

  // Additional helper methods (simplified implementations)
  private calculateWearRate(patterns: WearPattern[]): any {
    return { current: 0.05, acceleration_factor: 1.2 };
  }

  private predictFailureMode(patterns: WearPattern[]): any {
    return { mode: 'material_fatigue' as const, probability: 0.7 };
  }

  private calculateTimeToFailure(patterns: WearPattern[]): any {
    return { mean: 45, confidence_interval: [35, 55] as [number, number] };
  }

  private identifyOptimizations(patterns: WearPattern[]): any {
    return {
      design_modifications: ['Increase heel cushioning', 'Add arch reinforcement'],
      material_upgrades: ['Higher durability EVA', 'Anti-fatigue additives'],
      usage_pattern_changes: ['Reduce daily wear time', 'Alternate between pairs'],
      expected_improvement: 35
    };
  }

  private calculateCriticalThresholds(patterns: WearPattern[]): any[] {
    return [
      { parameter: 'heel_compression', days_until_breach: 25 },
      { parameter: 'arch_support', days_until_breach: 40 }
    ];
  }

  private calculateOverallWearRate(pattern: WearPattern): number {
    return pattern.wear_map.wear_intensity.reduce((sum, val) => sum + val, 0) / pattern.wear_map.wear_intensity.length / pattern.wearDuration;
  }

  private calculatePopulationStatistics(wear_rates: number[]): any {
    wear_rates.sort((a, b) => a - b);
    return {
      mean_wear_rate: wear_rates.reduce((sum, val) => sum + val, 0) / wear_rates.length,
      standard_deviation: 0.02,
      outliers: [],
      percentiles: {
        p25: wear_rates[Math.floor(wear_rates.length * 0.25)],
        p50: wear_rates[Math.floor(wear_rates.length * 0.5)],
        p75: wear_rates[Math.floor(wear_rates.length * 0.75)],
        p90: wear_rates[Math.floor(wear_rates.length * 0.9)]
      }
    };
  }

  private identifyCommonFailureModes(patterns: WearPattern[]): any[] {
    return [
      {
        mode: 'heel_compression',
        frequency: 0.6,
        typical_timeline: 180,
        risk_factors: ['high_body_weight', 'heel_strike_gait']
      }
    ];
  }

  private extractDesignInsights(patterns: WearPattern[]): any {
    return {
      weak_points: [
        { location: 'heel_posterior', frequency: 0.7 },
        { location: 'medial_arch', frequency: 0.4 }
      ],
      material_performance: [
        { material: 'EVA_foam', avg_life: 180, score: 85 }
      ],
      geometric_factors: ['insufficient_heel_cup_depth', 'arch_support_too_high']
    };
  }

  private generateBatchRecommendations(insights: any, failure_modes: any[]): any {
    return {
      design_improvements: ['Increase heel cup depth', 'Optimize arch height'],
      material_changes: ['Use higher density EVA in heel', 'Add wear-resistant coating'],
      usage_guidelines: ['Limit to 8 hours daily wear', 'Replace every 6 months']
    };
  }

  // Initialize databases
  private initializeMaterialProperties(): void {
    this.materialProperties.set('EVA', {
      baseline_hardness: 45,
      compression_resistance: 150,
      fatigue_life: 100000,
      degradation_factors: {
        temperature: 0.1,
        moisture: 0.05,
        loading: 0.8
      }
    });
  }

  private initializeWearModels(): void {
    this.wearModels.set('standard', {
      wear_rate_formula: 'linear',
      acceleration_factors: ['loading', 'temperature', 'material_age'],
      failure_thresholds: {
        compression_set: 15,
        thickness_loss: 25,
        hardness_change: 30
      }
    });
  }

  // Mock implementations for complex methods
  private calculateWearProgressionRate(baseline: WearPattern, current: WearPattern): number {
    return 0.05; // mm/day
  }

  private calculatePerformanceDegradationRate(baseline: WearPattern, current: WearPattern): number {
    return 0.5; // %/day
  }

  private identifyCriticalZones(pattern: WearPattern): string[] {
    return pattern.wear_map.hot_spots.filter(spot => spot.intensity > 0.7).map(spot => `Zone_${spot.x}_${spot.y}`);
  }

  private identifyImprovementAreas(baseline: WearPattern, current: WearPattern): string[] {
    return ['arch_support_region']; // Areas that could be improved
  }

  private assessWearConsistency(pattern: WearPattern): boolean {
    return pattern.analysis.geometric_changes.asymmetry_development < 0.2;
  }

  private detectAcceleratingDegradation(baseline: WearPattern, current: WearPattern): boolean {
    return current.predictions.performance_trend === 'declining';
  }

  private detectAsymmetricWear(pattern: WearPattern): any[] {
    return pattern.analysis.geometric_changes.asymmetry_development > 0.2 ? [{ type: 'asymmetric_wear', severity: 'moderate' }] : [];
  }

  private assessPrematureFailureRisk(pattern: WearPattern): number {
    return pattern.analysis.material_wear.compression_set > 10 ? 0.7 : 0.2;
  }

  private detectAcceleratedWear(current: WearPattern, historical: WearPattern[]): any[] {
    // Simplified detection
    return [];
  }

  private detectUnusualPatterns(current: WearPattern, historical: WearPattern[]): any[] {
    // Simplified detection
    return [];
  }

  private determineAlertLevel(anomalies: any[]): any {
    const criticalCount = anomalies.filter(a => a.severity === 'critical').length;
    const severeCount = anomalies.filter(a => a.severity === 'severe').length;
    
    if (criticalCount > 0) return 'critical';
    if (severeCount > 1) return 'warning';
    if (severeCount > 0) return 'caution';
    if (anomalies.length > 0) return 'watch';
    return 'none';
  }

  private generateImmediateActions(anomalies: any[], alert_level: any): string[] {
    if (alert_level === 'critical') {
      return ['Stop using insole immediately', 'Schedule emergency replacement'];
    }
    return ['Monitor closely', 'Schedule inspection'];
  }

  private calculatePressureRedistribution(pattern: WearPattern): any {
    return pattern.analysis.pressure_distribution;
  }

  private assessStabilityChanges(pattern: WearPattern): any {
    return { stability_loss: 100 - pattern.analysis.functional_performance.stability_provision };
  }

  private assessComfortChanges(pattern: WearPattern, patient: PatientData): any {
    return {
      pain_level_change: 10 - pattern.analysis.functional_performance.comfort_rating,
      activity_limitation: ['prolonged_walking', 'running'],
      quality_of_life_impact: -20
    };
  }

  private simulateGaitImpact(pressure_changes: any, patient: PatientData): any {
    return {
      stride_length_change: -5,
      stance_phase_duration_change: 8,
      ground_reaction_force_change: 12,
      center_of_pressure_shift: { x: 2, y: -1 }
    };
  }

  private assessJointLoadingChanges(pressure_changes: any, patient: PatientData): any {
    return {
      ankle: { change: 5, risk_level: 'low' },
      knee: { change: 8, risk_level: 'medium' },
      hip: { change: 3, risk_level: 'low' },
      lower_back: { change: 10, risk_level: 'medium' }
    };
  }

  private assessBalanceChanges(stability_changes: any, patient: PatientData): any {
    return {
      static_balance_score: 82,
      dynamic_balance_score: 75,
      fall_risk_increase: 0.15
    };
  }

  private generateBiomechanicalRecommendations(pattern: WearPattern, patient: PatientData): any {
    return {
      clinical: ['Consider gait analysis', 'Evaluate joint alignment'],
      design: ['Increase heel stability', 'Improve arch support'],
      usage: ['Reduce daily wear time', 'Use with supportive footwear']
    };
  }

  private assessDegradationMechanisms(pattern: WearPattern): any {
    return {
      fatigue: { severity: 0.6, locations: ['heel', 'forefoot'] },
      compression_set: { severity: 0.4, locations: ['arch'] },
      abrasion: { severity: 0.3, locations: ['surface'] },
      chemical: { severity: 0.1, locations: ['edges'] },
      thermal: { severity: 0.2, locations: ['contact_areas'] }
    };
  }

  private estimateMolecularChanges(pattern: WearPattern): any {
    return {
      polymer_chain_scission: 0.3,
      crosslink_density_change: -15,
      plasticizer_migration: 0.2,
      oxidation_level: 0.25
    };
  }

  private correlatePerformanceChanges(pattern: WearPattern, molecular: any): any {
    return {
      mechanical_properties: {
        modulus_change: -20,
        strength_change: -15,
        elongation_change: -10
      },
      functional_properties: {
        shock_absorption_change: -25,
        energy_return_change: -18,
        durability_index: 0.65
      }
    };
  }

  private estimateRemainingLife(degradation: any, performance: any): any {
    return {
      conservative_estimate: 30,
      optimistic_estimate: 60,
      confidence_level: 0.85
    };
  }

  private calculateFunctionalScore(pattern: WearPattern): number {
    return Object.values(pattern.analysis.functional_performance)
      .filter(v => typeof v === 'number')
      .reduce((sum, val) => sum + val, 0) / 4;
  }

  private calculateMaterialScore(pattern: WearPattern): number {
    const material = pattern.analysis.material_wear;
    return Math.max(0, 100 - (material.compression_set * 2) - (material.surface_degradation * 50));
  }

  private calculateGeometricScore(pattern: WearPattern): number {
    const geometric = pattern.analysis.geometric_changes;
    return Math.max(0, 100 - (geometric.asymmetry_development * 100) - (geometric.arch_height_loss * 5));
  }

  private calculateAverageWearRate(wear_map: WearPattern['wear_map'], duration: number): number {
    const total_wear = wear_map.wear_intensity.reduce((sum, val) => sum + val, 0);
    return total_wear / wear_map.wear_intensity.length / duration;
  }

  private predictRemainingLife(wear_rate: number, material: any): number {
    // Simplified prediction - would use more sophisticated models in practice
    return Math.max(0, Math.round((0.5 - (wear_rate * 365)) / wear_rate));
  }

  private generateActionRecommendations(wear_map: WearPattern['wear_map'], remaining_life: number): string[] {
    const recommendations: string[] = [];
    
    if (remaining_life < 30) {
      recommendations.push('Schedule replacement within 2 weeks');
    } else if (remaining_life < 90) {
      recommendations.push('Plan replacement within 6 weeks');
    }
    
    if (wear_map.hot_spots.length > 2) {
      recommendations.push('Consider design modifications for next insole');
    }
    
    return recommendations;
  }
}

export default WearAnalysis;