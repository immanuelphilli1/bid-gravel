import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBidDto } from './dto/create-bid.dto';

@Injectable()
export class BidsService {
  constructor(private prisma: PrismaService) {}

  async create(auctionId: string, bidderId: string, dto: CreateBidDto) {
    // Use transaction to prevent race conditions
    return this.prisma.$transaction(async (tx) => {
      // Fetch auction with lock (for update)
      const auction = await tx.auction.findUnique({
        where: { id: auctionId },
      });

      if (!auction) {
        throw new NotFoundException('Auction not found');
      }

      // Check if auction has ended (use server time)
      const now = new Date();
      if (new Date(auction.endTime) <= now) {
        // Update status if not already updated
        if (auction.status === 'active') {
          await tx.auction.update({
            where: { id: auctionId },
            data: { status: 'ended' },
          });
        }
        throw new BadRequestException('Auction has ended');
      }

      // Check if auction is active
      if (auction.status !== 'active') {
        throw new BadRequestException('Auction is not active');
      }

      // Prevent seller from bidding on own auction
      if (auction.sellerId === bidderId) {
        throw new ForbiddenException('You cannot bid on your own auction');
      }

      // Calculate minimum required bid
      const minBid = auction.currentPrice + auction.minIncrement;

      // Validate bid amount
      if (dto.amount < minBid) {
        throw new BadRequestException(
          `Bid must be at least $${minBid.toFixed(2)} (current price + minimum increment)`,
        );
      }

      // Create bid
      const bid = await tx.bid.create({
        data: {
          amount: dto.amount,
          bidderId,
          auctionId,
        },
        include: {
          bidder: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // Update auction current price
      await tx.auction.update({
        where: { id: auctionId },
        data: {
          currentPrice: dto.amount,
        },
      });

      return bid;
    });
  }

  async findByAuction(auctionId: string) {
    return this.prisma.bid.findMany({
      where: { auctionId },
      include: {
        bidder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByBidder(bidderId: string) {
    return this.prisma.bid.findMany({
      where: { bidderId },
      include: {
        auction: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
