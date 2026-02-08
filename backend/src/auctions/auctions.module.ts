import { Module } from '@nestjs/common';
import { AuctionsController } from './auctions.controller';
import { AuctionsService } from './auctions.service';
import { FileUploadService } from './file-upload.service';

@Module({
  controllers: [AuctionsController],
  providers: [AuctionsService, FileUploadService],
  exports: [AuctionsService],
})
export class AuctionsModule {}
