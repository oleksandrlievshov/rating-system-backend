import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('global')
  getGlobal(@Query('limit') limit?: string) {
    const parsedLimit = limit ? parseInt(limit, 10) : 50;
    return this.leaderboardService.getGlobal(parsedLimit);
  }

  @Get('tournament/:id')
  getTournament(@Param('id', ParseIntPipe) id: number) {
    return this.leaderboardService.getTournamentLeaderboard(id);
  }
}
