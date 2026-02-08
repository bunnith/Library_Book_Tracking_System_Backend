import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ShelfService } from '../shelf/shelf.service';
import { ReadingTablesService } from '../reading-tables/reading-tables.service';
import * as fs from 'fs';
import * as path from 'path';

async function generateQRCodes() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const shelfService = app.get(ShelfService);
  const tableService = app.get(ReadingTablesService);

  // Create output directory
  const outputDir = path.join(process.cwd(), 'qr-codes');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  console.log('📁 Generating QR codes...\n');

  // Generate shelf QR codes
  const shelves = await shelfService.findAll();
  for (const shelf of shelves) {
    const qrCodeBuffer = await shelfService.getQRCodeBuffer(shelf.id);
    const filename = `shelf-${shelf.shelfCode}.png`;
    fs.writeFileSync(path.join(outputDir, filename), qrCodeBuffer);
    console.log(`✓ Generated: ${filename}`);
  }

  // Generate table QR codes
  const tables = await tableService.findAll();
  for (const table of tables) {
    const qrCodeBuffer = await tableService.getQRCodeBuffer(table.id);
    const filename = `table-${table.tableCode}.png`;
    fs.writeFileSync(path.join(outputDir, filename), qrCodeBuffer);
    console.log(`✓ Generated: ${filename}`);
  }

  console.log(`\n✅ All QR codes saved to: ${outputDir}`);

  await app.close();
}

generateQRCodes();