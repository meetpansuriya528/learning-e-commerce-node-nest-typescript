import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";

export class UserDto {

    @IsEmail({}, { message: "Please provide valid email properties." })
    @IsNotEmpty({ message: "Email is required." })
    email!: string;

    @IsString()
    @MinLength(6, { message: "Password lenght must be at lease 6 charcters." })
    @IsNotEmpty({ message: "Password is required." })
    password!: string;
}