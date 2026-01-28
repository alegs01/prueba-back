import { IsArray, IsNumber, ValidateNested, ArrayMinSize, IsString, IsOptional, IsObject, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '../types/payment-method';

class OrderItemDto {
  @ApiProperty({ example: 'prod_abc123' })
  @IsString()
  @IsOptional()
  productId?: string;

  @ApiProperty({ example: 'Laptop Dell XPS 13' })
  @IsString()
  @IsOptional()
  productName?: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  quantity: number;

  @ApiProperty({ example: 1299.99 })
  @IsNumber()
  price: number;
}

class MetadataDto {
  @ApiProperty({ example: 'web', required: false })
  @IsOptional()
  @IsString()
  channel?: string;

  @ApiProperty({ example: 'Entrega antes de las 18:00', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'CUST-12345', required: false })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  customerName: string;

  @ApiProperty({ example: 'juan@ejemplo.com' })
  @IsString()
  // VALIDATION ERROR 1: Frontend must send this field
  customerEmail: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ example: 2500 })
  @IsNumber()
  totalAmount: number;

  @ApiProperty({ example: 'pending', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ example: 'Calle Principal 123', required: false })
  @IsOptional()
  @IsString()
  shippingAddress?: string;

  @ApiProperty({ example: 'card', required: false })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: MetadataDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => MetadataDto)
  metadata?: MetadataDto;
}
