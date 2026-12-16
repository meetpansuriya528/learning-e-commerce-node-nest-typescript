import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class RegisterProductDto {

    @IsString()
    @IsNotEmpty({ message: "Name is required." })
    name!: string;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive({ message: "price value must be greaterthen 0" })
    price!: number;

    @IsOptional()
    @IsString({ message: 'Description must be a string' })
    @MinLength(5)
    @MaxLength(500)
    description?: string;
}