import {
  ApiPropertyOptional,
  ApiProperty,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'EMP001' })
  @IsString()
  @MaxLength(20)
  employeeCode!: string;

  @ApiProperty({ example: 'Budi Santoso' })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: 'budi@company.test' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiPropertyOptional({ enum: ['EMPLOYEE', 'HRD_ADMIN'] })
  @IsOptional()
  @IsIn(['EMPLOYEE', 'HRD_ADMIN'])
  role?: 'EMPLOYEE' | 'HRD_ADMIN';

  @ApiPropertyOptional({ example: 'Developer' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  position?: string;
}

export class UpdateEmployeeDto extends PartialType(
  OmitType(CreateEmployeeDto, ['employeeCode'] as const),
) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
