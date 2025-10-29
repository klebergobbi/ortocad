import { IsNumber, IsBoolean, IsOptional, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInsoleDesignDto {
  @ApiProperty({ description: 'Toe radius in millimeters', minimum: 20, maximum: 60 })
  @IsNumber()
  @Min(20)
  @Max(60)
  toeRadius: number;

  @ApiProperty({ description: 'Inside width in millimeters', minimum: 30, maximum: 70 })
  @IsNumber()
  @Min(30)
  @Max(70)
  insideWidth: number;

  @ApiProperty({ description: 'Outside width in millimeters', minimum: 30, maximum: 70 })
  @IsNumber()
  @Min(30)
  @Max(70)
  outsideWidth: number;

  @ApiProperty({ description: 'Instep offset in millimeters', minimum: 20, maximum: 50 })
  @IsNumber()
  @Min(20)
  @Max(50)
  instepOffset: number;

  @ApiProperty({ description: 'Outstep offset in millimeters', minimum: 20, maximum: 50 })
  @IsNumber()
  @Min(20)
  @Max(50)
  outstepOffset: number;

  @ApiProperty({ description: 'Heel radius in millimeters', minimum: 20, maximum: 60 })
  @IsNumber()
  @Min(20)
  @Max(60)
  heelRadius: number;

  @ApiProperty({ description: 'Total length in millimeters', minimum: 200, maximum: 320 })
  @IsNumber()
  @Min(200)
  @Max(320)
  totalLength: number;

  @ApiProperty({ description: 'Height in millimeters', minimum: 150, maximum: 200 })
  @IsNumber()
  @Min(150)
  @Max(200)
  height: number;

  @ApiProperty({ description: 'Whether arch support is adjustable', default: false })
  @IsBoolean()
  adjustableArchSupport: boolean;

  @ApiProperty({ description: 'Patient ID', required: false })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiProperty({ description: 'Design name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Design notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}