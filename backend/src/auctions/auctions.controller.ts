import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuctionsService } from './auctions.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { FileUploadService } from './file-upload.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';

@Controller('auctions')
export class AuctionsController {
  constructor(
    private auctionsService: AuctionsService,
    private fileUploadService: FileUploadService,
  ) {}

  @Get()
  async findAll(
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
  ) {
    return this.auctionsService.findAll({ status, category, search });
  }

  @Get('featured')
  async findFeatured() {
    // Featured: active auctions ending soon (next 24 hours)
    const auctions = await this.auctionsService.findAll({ status: 'active' });
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    return auctions
      .filter((a) => {
        const endTime = new Date(a.endTime);
        return endTime <= tomorrow && endTime > now;
      })
      .slice(0, 10);
  }

  @Get('ending-soon')
  async findEndingSoon() {
    // Ending soon: active auctions ending in next 6 hours
    const auctions = await this.auctionsService.findAll({ status: 'active' });
    const now = new Date();
    const sixHoursLater = new Date(now.getTime() + 6 * 60 * 60 * 1000);

    return auctions
      .filter((a) => {
        const endTime = new Date(a.endTime);
        return endTime <= sixHoursLater && endTime > now;
      })
      .slice(0, 10);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.auctionsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FilesInterceptor('images', 5, {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadDir = process.env.UPLOAD_DEST || './uploads';
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          cb(null, true);
        } else {
          cb(new Error('Only image files are allowed'), false);
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async create(
    @CurrentUser() user: any,
    @Body() body: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    // Validate required fields
    if (!body.title || body.title.length < 3) {
      throw new BadRequestException('Title must be at least 3 characters');
    }
    if (!body.description || body.description.length < 10) {
      throw new BadRequestException('Description must be at least 10 characters');
    }
    if (!body.category) {
      throw new BadRequestException('Category is required');
    }
    if (!body.startingPrice || parseFloat(body.startingPrice) < 0.01) {
      throw new BadRequestException('Starting price must be at least $0.01');
    }
    if (!body.minIncrement || parseFloat(body.minIncrement) < 0.01) {
      throw new BadRequestException('Minimum increment must be at least $0.01');
    }
    if (!body.durationHours || parseFloat(body.durationHours) < 1) {
      throw new BadRequestException('Duration must be at least 1 hour');
    }

    // Handle file uploads - abstracted storage logic
    let imageUrls: string[] = [];
    
    if (files && files.length > 0) {
      if (files.length > 5) {
        throw new BadRequestException('Maximum 5 images allowed');
      }
      imageUrls = await this.fileUploadService.uploadFiles(files);
    }

    if (imageUrls.length === 0) {
      throw new BadRequestException('At least one image is required');
    }

    // Parse form data (multipart/form-data doesn't work with @Body() DTO)
    const dto: CreateAuctionDto = {
      title: body.title,
      description: body.description,
      category: body.category,
      startingPrice: parseFloat(body.startingPrice),
      minIncrement: parseFloat(body.minIncrement),
      durationHours: parseFloat(body.durationHours),
      images: imageUrls, // Will be replaced with uploaded URLs
    };

    return this.auctionsService.create(user.id, dto);
  }

  @Get('me/selling')
  @UseGuards(JwtAuthGuard)
  async findMySelling(@CurrentUser() user: any) {
    return this.auctionsService.findBySeller(user.id);
  }

  @Get('me/bidding')
  @UseGuards(JwtAuthGuard)
  async findMyBidding(@CurrentUser() user: any) {
    return this.auctionsService.findByBidder(user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @CurrentUser() user: any) {
    return this.auctionsService.delete(id, user.id);
  }
}
