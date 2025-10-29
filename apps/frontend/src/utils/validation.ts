// Validações para o sistema de medidas de palmilhas

export interface MeasurementValidation {
  isValid: boolean;
  error?: string;
  warning?: string;
}

export interface CustomMeasurements {
  length: number;
  width: number;
  height: number;
}

// Limites realistas para palmilhas ortopédicas
const MEASUREMENT_LIMITS = {
  length: { min: 150, max: 400 }, // mm
  width: { min: 50, max: 150 },   // mm
  height: { min: 3, max: 30 },    // mm
};

// Proporções anatômicas típicas do pé
const ANATOMICAL_RATIOS = {
  widthToLength: { min: 0.25, max: 0.45 }, // Largura = 25-45% do comprimento
  heightToLength: { min: 0.015, max: 0.08 }, // Altura = 1.5-8% do comprimento
};

export function validateLength(length: number): MeasurementValidation {
  if (!Number.isInteger(length) || length <= 0) {
    return {
      isValid: false,
      error: 'Comprimento deve ser um número inteiro positivo'
    };
  }
  
  if (length < MEASUREMENT_LIMITS.length.min) {
    return {
      isValid: false,
      error: `Comprimento mínimo: ${MEASUREMENT_LIMITS.length.min}mm`
    };
  }
  
  if (length > MEASUREMENT_LIMITS.length.max) {
    return {
      isValid: false,
      error: `Comprimento máximo: ${MEASUREMENT_LIMITS.length.max}mm`
    };
  }
  
  // Avisos para valores extremos
  if (length < 180) {
    return {
      isValid: true,
      warning: 'Comprimento muito pequeno para pé adulto'
    };
  }
  
  if (length > 320) {
    return {
      isValid: true,
      warning: 'Comprimento muito grande - verificar medição'
    };
  }
  
  return { isValid: true };
}

export function validateWidth(width: number, length?: number): MeasurementValidation {
  if (!Number.isInteger(width) || width <= 0) {
    return {
      isValid: false,
      error: 'Largura deve ser um número inteiro positivo'
    };
  }
  
  if (width < MEASUREMENT_LIMITS.width.min) {
    return {
      isValid: false,
      error: `Largura mínima: ${MEASUREMENT_LIMITS.width.min}mm`
    };
  }
  
  if (width > MEASUREMENT_LIMITS.width.max) {
    return {
      isValid: false,
      error: `Largura máxima: ${MEASUREMENT_LIMITS.width.max}mm`
    };
  }
  
  // Validação proporcional se o comprimento foi fornecido
  if (length) {
    const ratio = width / length;
    
    if (ratio < ANATOMICAL_RATIOS.widthToLength.min) {
      return {
        isValid: true,
        warning: 'Largura muito pequena em relação ao comprimento'
      };
    }
    
    if (ratio > ANATOMICAL_RATIOS.widthToLength.max) {
      return {
        isValid: true,
        warning: 'Largura muito grande em relação ao comprimento'
      };
    }
  }
  
  return { isValid: true };
}

export function validateHeight(height: number, length?: number): MeasurementValidation {
  if (!Number.isInteger(height) || height <= 0) {
    return {
      isValid: false,
      error: 'Altura deve ser um número inteiro positivo'
    };
  }
  
  if (height < MEASUREMENT_LIMITS.height.min) {
    return {
      isValid: false,
      error: `Altura mínima: ${MEASUREMENT_LIMITS.height.min}mm`
    };
  }
  
  if (height > MEASUREMENT_LIMITS.height.max) {
    return {
      isValid: false,
      error: `Altura máxima: ${MEASUREMENT_LIMITS.height.max}mm`
    };
  }
  
  // Validação proporcional se o comprimento foi fornecido
  if (length) {
    const ratio = height / length;
    
    if (ratio < ANATOMICAL_RATIOS.heightToLength.min) {
      return {
        isValid: true,
        warning: 'Altura muito baixa - palmilha pode ser ineficaz'
      };
    }
    
    if (ratio > ANATOMICAL_RATIOS.heightToLength.max) {
      return {
        isValid: true,
        warning: 'Altura muito alta - pode causar desconforto'
      };
    }
  }
  
  return { isValid: true };
}

export function validateCustomMeasurements(measurements: CustomMeasurements): {
  length: MeasurementValidation;
  width: MeasurementValidation;
  height: MeasurementValidation;
  overall: MeasurementValidation;
} {
  const lengthValidation = validateLength(measurements.length);
  const widthValidation = validateWidth(measurements.width, measurements.length);
  const heightValidation = validateHeight(measurements.height, measurements.length);
  
  // Validação geral
  let overall: MeasurementValidation = { isValid: true };
  
  if (!lengthValidation.isValid || !widthValidation.isValid || !heightValidation.isValid) {
    overall = {
      isValid: false,
      error: 'Corrigir medidas inválidas antes de continuar'
    };
  } else if (lengthValidation.warning || widthValidation.warning || heightValidation.warning) {
    overall = {
      isValid: true,
      warning: 'Verificar avisos nas medidas'
    };
  }
  
  return {
    length: lengthValidation,
    width: widthValidation,
    height: heightValidation,
    overall
  };
}

// Converter tamanho BR para medidas aproximadas
export function brSizeToMeasurements(brSize: number): CustomMeasurements {
  // Fórmula base: comprimento (mm) = (tamanho BR + 2) * 6.67
  const length = Math.round((brSize + 2) * 6.67);
  
  // Largura aproximada: 33% do comprimento
  const width = Math.round(length * 0.33);
  
  // Altura padrão para palmilhas
  const height = 6;
  
  return { length, width, height };
}

// Sugerir medidas baseadas no comprimento
export function suggestMeasurementsFromLength(length: number): CustomMeasurements {
  const width = Math.round(length * 0.33); // 33% do comprimento
  const height = Math.max(3, Math.min(8, Math.round(length * 0.025))); // 2.5% do comprimento, entre 3-8mm
  
  return { length, width, height };
}