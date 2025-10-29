import { Injectable, NotFoundException, ForbiddenException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInsoleDesignDto } from './dto/create-insole-design.dto';
import { UpdateInsoleDesignDto } from './dto/update-insole-design.dto';
import { InsoleDesign } from './entities/insole-design.entity';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class InsoleService {
  constructor(
    @InjectRepository(InsoleDesign)
    private readonly insoleDesignRepository: Repository<InsoleDesign>,
  ) {}

  async create(createInsoleDesignDto: CreateInsoleDesignDto, userId: string): Promise<InsoleDesign> {
    const referencePoints = this.calculateReferencePoints(createInsoleDesignDto);
    const geometryData = this.generateGeometryData(createInsoleDesignDto);

    const insoleDesign = this.insoleDesignRepository.create({
      ...createInsoleDesignDto,
      createdBy: userId,
      referencePoints,
      geometryData,
      status: 'draft',
    });

    return this.insoleDesignRepository.save(insoleDesign);
  }

  async findAll(
    page: number,
    limit: number,
    userId: string,
    patientId?: string,
    status?: string,
  ): Promise<{ data: InsoleDesign[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.insoleDesignRepository
      .createQueryBuilder('design')
      .where('design.createdBy = :userId', { userId })
      .leftJoinAndSelect('design.creator', 'creator')
      .leftJoinAndSelect('design.patient', 'patient')
      .orderBy('design.createdAt', 'DESC');

    if (patientId) {
      queryBuilder.andWhere('design.patientId = :patientId', { patientId });
    }

    if (status) {
      queryBuilder.andWhere('design.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, userId: string): Promise<InsoleDesign> {
    const insoleDesign = await this.insoleDesignRepository.findOne({
      where: { id, createdBy: userId },
      relations: ['creator', 'patient'],
    });

    if (!insoleDesign) {
      throw new NotFoundException('Insole design not found');
    }

    return insoleDesign;
  }

  async update(id: string, updateInsoleDesignDto: UpdateInsoleDesignDto, userId: string): Promise<InsoleDesign> {
    const insoleDesign = await this.findOne(id, userId);

    const referencePoints = this.calculateReferencePoints({ ...insoleDesign, ...updateInsoleDesignDto });
    const geometryData = this.generateGeometryData({ ...insoleDesign, ...updateInsoleDesignDto });

    Object.assign(insoleDesign, updateInsoleDesignDto, {
      referencePoints,
      geometryData,
    });

    return this.insoleDesignRepository.save(insoleDesign);
  }

  async remove(id: string, userId: string): Promise<void> {
    const insoleDesign = await this.findOne(id, userId);

    // Clean up associated files
    if (insoleDesign.modelFilePath) {
      this.deleteFile(insoleDesign.modelFilePath);
    }
    if (insoleDesign.previewImagePath) {
      this.deleteFile(insoleDesign.previewImagePath);
    }

    await this.insoleDesignRepository.remove(insoleDesign);
  }

  async generateModel(id: string, userId: string): Promise<{ modelPath: string; previewPath: string }> {
    const insoleDesign = await this.findOne(id, userId);

    // Generate 3D model file
    const modelPath = await this.create3DModel(insoleDesign);
    const previewPath = await this.generatePreviewImage(insoleDesign);

    insoleDesign.modelFilePath = modelPath;
    insoleDesign.previewImagePath = previewPath;
    insoleDesign.status = 'generated';

    await this.insoleDesignRepository.save(insoleDesign);

    return { modelPath, previewPath };
  }

  async uploadScan(id: string, file: Express.Multer.File, userId: string): Promise<{ message: string; filePath: string }> {
    const insoleDesign = await this.findOne(id, userId);

    const uploadsDir = path.join(process.cwd(), 'uploads', 'scans');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `${uuidv4()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, filename);

    fs.writeFileSync(filePath, file.buffer);

    // Process the scan file and update the design
    await this.processScanFile(insoleDesign, filePath);

    return { message: 'File uploaded successfully', filePath };
  }

  async exportDesign(id: string, format: string, userId: string): Promise<{
    filename: string;
    contentType: string;
    buffer?: Buffer;
    filePath?: string;
  }> {
    const insoleDesign = await this.findOne(id, userId);

    switch (format.toLowerCase()) {
      case 'stl':
        return this.exportSTL(insoleDesign);
      case 'obj':
        return this.exportOBJ(insoleDesign);
      case 'amf':
        return this.exportAMF(insoleDesign);
      case 'pdf':
        return this.exportPDF(insoleDesign);
      default:
        throw new HttpException('Unsupported export format', HttpStatus.BAD_REQUEST);
    }
  }

  async duplicate(id: string, userId: string): Promise<InsoleDesign> {
    const originalDesign = await this.findOne(id, userId);

    const { id: _, createdAt, updatedAt, modelFilePath, previewImagePath, ...designData } = originalDesign;

    const duplicatedDesign = this.insoleDesignRepository.create({
      ...designData,
      name: `${originalDesign.name} (Copy)`,
      status: 'draft',
      createdBy: userId,
    });

    return this.insoleDesignRepository.save(duplicatedDesign);
  }

  async getHistory(id: string, userId: string): Promise<any[]> {
    const insoleDesign = await this.findOne(id, userId);
    
    // Return mock history data - in real implementation, this would come from audit logs
    return [
      {
        id: '1',
        action: 'created',
        timestamp: insoleDesign.createdAt,
        user: insoleDesign.creator.name,
        changes: null,
      },
      {
        id: '2',
        action: 'updated',
        timestamp: insoleDesign.updatedAt,
        user: insoleDesign.creator.name,
        changes: ['toeRadius', 'heelRadius'],
      },
    ];
  }

  async generatePreview(id: string, userId: string): Promise<{ previewPath: string }> {
    const insoleDesign = await this.findOne(id, userId);
    const previewPath = await this.generatePreviewImage(insoleDesign);

    insoleDesign.previewImagePath = previewPath;
    await this.insoleDesignRepository.save(insoleDesign);

    return { previewPath };
  }

  private calculateReferencePoints(params: any): any {
    const { totalLength, insideWidth, outsideWidth, instepOffset, outstepOffset } = params;
    
    return {
      P1: { x: 0, y: totalLength / 2, z: 0, label: 'P1' },
      P2: { x: 0, y: -totalLength / 2, z: 0, label: 'P2' },
      P3: { x: -insideWidth, y: instepOffset, z: 0, label: 'P3' },
      P4: { x: outsideWidth, y: instepOffset, z: 0, label: 'P4' },
      P5: { x: -35, y: outstepOffset, z: 0, label: 'P5' },
      P6: { x: 35, y: outstepOffset, z: 0, label: 'P6' },
    };
  }

  private generateGeometryData(params: any): any {
    return {
      vertices: [],
      faces: [],
      normals: [],
      uvs: [],
      boundingBox: {
        min: { x: -params.outsideWidth, y: -params.totalLength / 2, z: 0 },
        max: { x: params.outsideWidth, y: params.totalLength / 2, z: params.height },
      },
    };
  }

  private async create3DModel(insoleDesign: InsoleDesign): Promise<string> {
    const modelsDir = path.join(process.cwd(), 'uploads', 'models');
    if (!fs.existsSync(modelsDir)) {
      fs.mkdirSync(modelsDir, { recursive: true });
    }

    const filename = `${insoleDesign.id}-${Date.now()}.stl`;
    const filePath = path.join(modelsDir, filename);

    // Generate STL content based on parameters
    const stlContent = this.generateSTLContent(insoleDesign);
    fs.writeFileSync(filePath, stlContent);

    return filePath;
  }

  private async generatePreviewImage(insoleDesign: InsoleDesign): Promise<string> {
    const previewsDir = path.join(process.cwd(), 'uploads', 'previews');
    if (!fs.existsSync(previewsDir)) {
      fs.mkdirSync(previewsDir, { recursive: true });
    }

    const filename = `${insoleDesign.id}-preview-${Date.now()}.png`;
    const filePath = path.join(previewsDir, filename);

    // Generate preview image (mock implementation)
    const mockImageBuffer = Buffer.from('Mock image data');
    fs.writeFileSync(filePath, mockImageBuffer);

    return filePath;
  }

  private generateSTLContent(insoleDesign: InsoleDesign): string {
    // Mock STL content generation
    return `solid ${insoleDesign.name || 'insole'}
facet normal 0.0 0.0 1.0
  outer loop
    vertex 0.0 0.0 0.0
    vertex 1.0 0.0 0.0
    vertex 0.0 1.0 0.0
  endloop
endfacet
endsolid`;
  }

  private async processScanFile(insoleDesign: InsoleDesign, filePath: string): Promise<void> {
    // Process the uploaded scan file and update the design parameters
    // This would involve 3D processing algorithms
    console.log(`Processing scan file: ${filePath} for design: ${insoleDesign.id}`);
  }

  private async exportSTL(insoleDesign: InsoleDesign): Promise<{
    filename: string;
    contentType: string;
    buffer: Buffer;
  }> {
    const content = this.generateSTLContent(insoleDesign);
    return {
      filename: `${insoleDesign.name || 'insole'}.stl`,
      contentType: 'application/octet-stream',
      buffer: Buffer.from(content),
    };
  }

  private async exportOBJ(insoleDesign: InsoleDesign): Promise<{
    filename: string;
    contentType: string;
    buffer: Buffer;
  }> {
    const content = `# OrtoCAD Insole Design
# ${insoleDesign.name}

v 0.0 0.0 0.0
v 1.0 0.0 0.0
v 0.0 1.0 0.0

f 1 2 3
`;

    return {
      filename: `${insoleDesign.name || 'insole'}.obj`,
      contentType: 'text/plain',
      buffer: Buffer.from(content),
    };
  }

  private async exportAMF(insoleDesign: InsoleDesign): Promise<{
    filename: string;
    contentType: string;
    buffer: Buffer;
  }> {
    const content = `<?xml version="1.0" encoding="UTF-8"?>
<amf unit="millimeter" version="1.1">
  <metadata type="producer">OrtoCAD</metadata>
  <metadata type="name">${insoleDesign.name}</metadata>
  <object id="0">
    <mesh>
      <vertices>
        <vertex><coordinates><x>0</x><y>0</y><z>0</z></coordinates></vertex>
        <vertex><coordinates><x>1</x><y>0</y><z>0</z></coordinates></vertex>
        <vertex><coordinates><x>0</x><y>1</y><z>0</z></coordinates></vertex>
      </vertices>
      <volume>
        <triangle><v1>0</v1><v2>1</v2><v3>2</v3></triangle>
      </volume>
    </mesh>
  </object>
</amf>`;

    return {
      filename: `${insoleDesign.name || 'insole'}.amf`,
      contentType: 'application/xml',
      buffer: Buffer.from(content),
    };
  }

  private async exportPDF(insoleDesign: InsoleDesign): Promise<{
    filename: string;
    contentType: string;
    buffer: Buffer;
  }> {
    // Generate PDF report
    const content = `PDF Report for ${insoleDesign.name}`;
    
    return {
      filename: `${insoleDesign.name || 'insole'}-report.pdf`,
      contentType: 'application/pdf',
      buffer: Buffer.from(content),
    };
  }

  private deleteFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error(`Error deleting file ${filePath}:`, error);
    }
  }
}