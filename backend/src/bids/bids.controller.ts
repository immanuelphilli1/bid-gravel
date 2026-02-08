import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { BidsService } from './bids.service';
import { CreateBidDto } from './dto/create-bid.dto';

@Controller('bids')
export class BidsController {
  constructor(private bidsService: BidsService) {}

  @Post('auction/:auctionId')
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('auctionId') auctionId: string,
    @CurrentUser() user: any,
    @Body() dto: CreateBidDto,
  ) {
    return this.bidsService.create(auctionId, user.id, dto);
  }

  @Get('auction/:auctionId')
  async findByAuction(@Param('auctionId') auctionId: string) {
    return this.bidsService.findByAuction(auctionId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async findMyBids(@CurrentUser() user: any) {
    return this.bidsService.findByBidder(user.id);
  }
}
