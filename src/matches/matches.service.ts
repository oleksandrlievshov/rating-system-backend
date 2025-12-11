import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatchDto } from './dto/create-match.dto';

@Injectable()
export class MatchesService {
  private readonly K = 32; // коефіцієнт чутливості ELO

  constructor(private prisma: PrismaService) {}

  private expectedScore(ratingA: number, ratingB: number): number {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  }

  async create(dto: CreateMatchDto) {
    if (dto.playerAId === dto.playerBId) {
      throw new BadRequestException('PlayerA and PlayerB must be different');
    }

    const [playerA, playerB] = await Promise.all([
      this.prisma.player.findUnique({ where: { id: dto.playerAId } }),
      this.prisma.player.findUnique({ where: { id: dto.playerBId } }),
    ]);

    if (!playerA || !playerB) {
      throw new NotFoundException('One or both players not found');
    }

    let winnerId: number;
    let scoreResultA: number;
    let scoreResultB: number;

    if (dto.scoreA === dto.scoreB) {
      scoreResultA = 0.5;
      scoreResultB = 0.5;
      winnerId = dto.playerAId; // або null, але в моделі winnerId обовʼязковий — можна переробити
    } else if (dto.scoreA > dto.scoreB) {
      scoreResultA = 1;
      scoreResultB = 0;
      winnerId = dto.playerAId;
    } else {
      scoreResultA = 0;
      scoreResultB = 1;
      winnerId = dto.playerBId;
    }

    const expectedA = this.expectedScore(playerA.rating, playerB.rating);
    const expectedB = this.expectedScore(playerB.rating, playerA.rating);

    const newRatingA = Math.round(
      playerA.rating + this.K * (scoreResultA - expectedA),
    );
    const newRatingB = Math.round(
      playerB.rating + this.K * (scoreResultB - expectedB),
    );

    return this.prisma.$transaction(async (tx) => {
      const match = await tx.match.create({
        data: {
          playerAId: dto.playerAId,
          playerBId: dto.playerBId,
          scoreA: dto.scoreA,
          scoreB: dto.scoreB,
          winnerId,
          tournamentId: dto.tournamentId,
        },
      });

      await tx.player.update({
        where: { id: playerA.id },
        data: { rating: newRatingA },
      });

      await tx.player.update({
        where: { id: playerB.id },
        data: { rating: newRatingB },
      });

      await tx.ratingHistory.createMany({
        data: [
          {
            playerId: playerA.id,
            matchId: match.id,
            oldRating: playerA.rating,
            newRating: newRatingA,
            change: newRatingA - playerA.rating,
          },
          {
            playerId: playerB.id,
            matchId: match.id,
            oldRating: playerB.rating,
            newRating: newRatingB,
            change: newRatingB - playerB.rating,
          },
        ],
      });

      return match;
    });
  }

  findAll() {
    return this.prisma.match.findMany({
      orderBy: { playedAt: 'desc' },
      include: {
        playerA: true,
        playerB: true,
        winner: true,
        tournament: true,
      },
    });
  }
}
