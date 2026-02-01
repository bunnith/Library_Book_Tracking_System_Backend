// src/reading-tables/reading-tables.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReadingTablesService } from './reading-tables.service';
import { TablesController } from './reading-tables.controller';
import { ReadingTables } from './entities/reading-tables.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ReadingTables])],
  controllers: [TablesController],
  providers: [ReadingTablesService],
  exports: [ReadingTablesService],
})
export class ReadingTablesModule {}