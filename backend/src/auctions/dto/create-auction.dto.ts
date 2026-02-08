import { IsString, IsNumber, IsArray, Min, MinLength, ArrayMaxSize, ArrayMinSize } from 'class-validator';

export class CreateAuctionDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(5)
  @IsString({ each: true })
  images: string[];

  @IsString()
  category: string;

  @IsNumber()
  @Min(0.01)
  startingPrice: number;

  @IsNumber()
  @Min(0.01)
  minIncrement: number;

  @IsNumber()
  @Min(1)
  durationHours: number; // Hours until auction ends
}
