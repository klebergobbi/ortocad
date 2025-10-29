import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  UploadedFile,
  UseInterceptors,
  HttpException,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InsoleService } from './insole.service';
import { CreateInsoleDesignDto } from './dto/create-insole-design.dto';
import { UpdateInsoleDesignDto } from './dto/update-insole-design.dto';
import { InsoleDesign } from './entities/insole-design.entity';

@ApiTags('insole')
@Controller('insole')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InsoleController {
  constructor(private readonly insoleService: InsoleService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new insole design' })
  @ApiResponse({ status: 201, description: 'Insole design created successfully', type: InsoleDesign })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() createInsoleDesignDto: CreateInsoleDesignDto,
    @Request() req: any,
  ): Promise<InsoleDesign> {
    return this.insoleService.create(createInsoleDesignDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all insole designs' })
  @ApiResponse({ status: 200, description: 'List of insole designs', type: [InsoleDesign] })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
    @Request() req: any,
  ): Promise<{ data: InsoleDesign[]; total: number; page: number; limit: number }> {
    return this.insoleService.findAll(page, limit, req.user.id, patientId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get insole design by ID' })
  @ApiResponse({ status: 200, description: 'Insole design found', type: InsoleDesign })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async findOne(@Param('id') id: string, @Request() req: any): Promise<InsoleDesign> {
    return this.insoleService.findOne(id, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update insole design' })
  @ApiResponse({ status: 200, description: 'Insole design updated successfully', type: InsoleDesign })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async update(
    @Param('id') id: string,
    @Body() updateInsoleDesignDto: UpdateInsoleDesignDto,
    @Request() req: any,
  ): Promise<InsoleDesign> {
    return this.insoleService.update(id, updateInsoleDesignDto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete insole design' })
  @ApiResponse({ status: 200, description: 'Insole design deleted successfully' })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async remove(@Param('id') id: string, @Request() req: any): Promise<{ message: string }> {
    await this.insoleService.remove(id, req.user.id);
    return { message: 'Insole design deleted successfully' };
  }

  @Post(':id/generate-model')
  @ApiOperation({ summary: 'Generate 3D model for insole design' })
  @ApiResponse({ status: 200, description: '3D model generated successfully' })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async generateModel(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<{ modelPath: string; previewPath: string }> {
    return this.insoleService.generateModel(id, req.user.id);
  }

  @Post(':id/upload-scan')
  @ApiOperation({ summary: 'Upload foot scan file for insole design' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @ApiResponse({ status: 200, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file format' })
  async uploadScan(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ): Promise<{ message: string; filePath: string }> {
    if (!file) {
      throw new HttpException('No file uploaded', HttpStatus.BAD_REQUEST);
    }

    const allowedMimeTypes = [
      'application/octet-stream', // STL files
      'text/plain', // OBJ files
      'application/xml', // AMF files
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new HttpException('Invalid file format', HttpStatus.BAD_REQUEST);
    }

    return this.insoleService.uploadScan(id, file, req.user.id);
  }

  @Get(':id/export/:format')
  @ApiOperation({ summary: 'Export insole design in specified format' })
  @ApiResponse({ status: 200, description: 'File exported successfully' })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async export(
    @Param('id') id: string,
    @Param('format') format: 'stl' | 'obj' | 'amf' | 'pdf',
    @Request() req: any,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.insoleService.exportDesign(id, format, req.user.id);
    
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    
    if (result.buffer) {
      res.send(result.buffer);
    } else {
      res.sendFile(result.filePath);
    }
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate insole design' })
  @ApiResponse({ status: 201, description: 'Insole design duplicated successfully', type: InsoleDesign })
  @ApiResponse({ status: 404, description: 'Insole design not found' })
  async duplicate(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<InsoleDesign> {
    return this.insoleService.duplicate(id, req.user.id);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get insole design history' })
  @ApiResponse({ status: 200, description: 'Design history retrieved successfully' })
  async getHistory(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<any[]> {
    return this.insoleService.getHistory(id, req.user.id);
  }

  @Post(':id/preview')
  @ApiOperation({ summary: 'Generate preview image for insole design' })
  @ApiResponse({ status: 200, description: 'Preview generated successfully' })
  async generatePreview(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<{ previewPath: string }> {
    return this.insoleService.generatePreview(id, req.user.id);
  }
}