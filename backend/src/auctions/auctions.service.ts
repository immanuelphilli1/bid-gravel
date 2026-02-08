import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuctionDto } from './dto/create-auction.dto';

@Injectable()
export class AuctionsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateAuctionDto) {
    const endTime = new Date();
    endTime.setHours(endTime.getHours() + dto.durationHours);

    return this.prisma.auction.create({
      data: {
        title: dto.title,
        description: dto.description,
        images: dto.images,
        category: dto.category,
        startingPrice: dto.startingPrice,
        minIncrement: dto.minIncrement,
        currentPrice: dto.startingPrice,
        endTime,
        sellerId: userId,
        status: 'active',
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            bidder: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll(filters?: { status?: string; category?: string; search?: string }) {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Update status based on endTime before querying
    await this.updateExpiredAuctions();

    return this.prisma.auction.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
          },
        },
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            bidder: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { endTime: 'asc' }, // Ending soon first
        { createdAt: 'desc' },
      ],
    });
  }

  async findOne(id: string) {
    // Update status before fetching
    await this.updateExpiredAuctions();

    const auction = await this.prisma.auction.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        bids: {
          orderBy: { createdAt: 'desc' },
          include: {
            bidder: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    return auction;
  }

  async findBySeller(sellerId: string) {
    await this.updateExpiredAuctions();

    return this.prisma.auction.findMany({
      where: { sellerId },
      include: {
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            bidder: {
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

  async findByBidder(bidderId: string) {
    await this.updateExpiredAuctions();

    // Get auctions where user has placed bids
    const bids = await this.prisma.bid.findMany({
      where: { bidderId },
      select: { auctionId: true },
      distinct: ['auctionId'],
    });

    const auctionIds = bids.map((b) => b.auctionId);

    return this.prisma.auction.findMany({
      where: { id: { in: auctionIds } },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
          },
        },
        bids: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            bidder: {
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

  async updateExpiredAuctions() {
    // Update auctions that have passed their end time
    const now = new Date();
    await this.prisma.auction.updateMany({
      where: {
        endTime: { lte: now },
        status: 'active',
      },
      data: {
        status: 'ended',
      },
    });
  }

  async delete(id: string, userId: string) {
    const auction = await this.prisma.auction.findUnique({
      where: { id },
    });

    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.sellerId !== userId) {
      throw new ForbiddenException('You can only delete your own auctions');
    }

    // Only allow deletion if no bids have been placed
    const bidCount = await this.prisma.bid.count({
      where: { auctionId: id },
    });

    if (bidCount > 0) {
      throw new ForbiddenException('Cannot delete auction with existing bids');
    }

    return this.prisma.auction.delete({
      where: { id },
    });
  }
}
