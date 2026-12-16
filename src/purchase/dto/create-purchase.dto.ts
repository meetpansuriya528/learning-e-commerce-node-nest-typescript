import { IsInt, IsPositive } from "class-validator"

export class PurchasesDto {

    @IsInt({ message: "Please provide valid integer product id." })
    @IsPositive({ message: "Please provide valid product id." })
    productId!: number

    @IsInt({ message: "Please provide valid integer quantity." })
    @IsPositive({ message: "Please provide valid quantity." })
    quantity!: number
}

export class PurchaseServiceDto extends PurchasesDto {
    userId!: number
}