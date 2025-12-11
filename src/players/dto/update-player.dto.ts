import { IsOptional, IsString } from 'class-validator';

export class UpdatePlayerDto {
  @IsString()
  @IsOptional()
  nickname?: string;
}
