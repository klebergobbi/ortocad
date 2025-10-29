import { PartialType } from '@nestjs/swagger';
import { CreateInsoleDesignDto } from './create-insole-design.dto';

export class UpdateInsoleDesignDto extends PartialType(CreateInsoleDesignDto) {}