import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(private prisma: PrismaService) {}

  getGlobal(limit = 50) {
    return this.prisma.player.findMany({
      orderBy: { rating: 'desc' },
      take: limit,
    });
  }

  getTournamentLeaderboard(tournamentId: number) {
    return this.prisma.match.findMany({
      where: { tournamentId },
      include: {
        winner: true,
      },
    });
  }
}
