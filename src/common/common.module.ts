import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QRCodeService } from './services/qr-code.service';
import { ScannerService } from './services/scanner.service';
import { Shelf } from '../shelf/entities/shelf.entity';
import { ReadingTables } from '../reading-tables/entities/reading-tables.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Shelf, ReadingTables])],
  providers: [QRCodeService, ScannerService],
  exports: [QRCodeService, ScannerService],
})
export class CommonModule {}