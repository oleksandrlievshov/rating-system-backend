import { IsInt, Min, IsOptional } from 'class-validator';

export class CreateMatchDto {
  @IsInt()
  playerAId!: number;

  @IsInt()
  playerBId!: number;

  @IsInt()
  @Min(0)
  scoreA!: number;

  @IsInt()
  @Min(0)
  scoreB!: number;

  @IsOptional()
  @IsInt()
  tournamentId?: number;
}
