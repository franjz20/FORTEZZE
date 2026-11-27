import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class ConsultationItemDto {
  @IsString()
  @MaxLength(40)
  productId: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  qty: number;

  //Dato que informa el visitante: solo sirve como registrom no es confiable
  //null = "precio a consultar"
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1_000_000_000)
  price?: number | null;
}

export class CreateConsultationDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  productId?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ConsultationItemDto)
  items?: ConsultationItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  message?: string;
}
