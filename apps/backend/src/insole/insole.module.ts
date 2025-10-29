import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { InsoleService } from './insole.service';
import { InsoleController } from './insole.controller';
import { InsoleDesign } from './entities/insole-design.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([InsoleDesign]),
    MulterModule.register({
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
      },
    }),
  ],
  controllers: [InsoleController],
  providers: [InsoleService],
  exports: [InsoleService],
})
export class InsoleModule {}