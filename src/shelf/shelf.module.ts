// src/shelf/shelf.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShelfService } from './shelf.service';
import { ShelfController } from './shelf.controller';
import { Shelf } from './entities/shelf.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Shelf])],
  controllers: [ShelfController],
  providers: [ShelfService],
  exports: [ShelfService],
})
export class ShelfModule {}