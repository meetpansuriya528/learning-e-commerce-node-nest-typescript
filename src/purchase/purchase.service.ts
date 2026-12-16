import { Injectable } from '@nestjs/common';
import { PurchaseServiceDto } from './dto/create-purchase.dto.js';
import { ProductService } from '../product/index.js';
import { CommonResponse, ErrorResponse, MessageDictionary, SuccessResponse } from '../common/index.js';
import { prismaClient } from '../config/index.js';


@Injectable()
export class PurchaseService {

  constructor(private readonly productService: ProductService) { }

  async create(createPurchaseDto: PurchaseServiceDto) {

    try {
      const { productId, quantity, userId } = createPurchaseDto;

      const productResult = await this.productService.findOne(productId);
      if (productResult.statusCode !== 200 || (!("data" in productResult) || !productResult.data)) {
        return CommonResponse(MessageDictionary.PRODUCT.PRODUCTNOTFOUND)
      }
      const { price } = productResult.data as { price: number };

      const totalPrice = price * quantity;

      const purchaseDetails = await prismaClient.purchase.create({
        data: { userId, productId, quantity, totalPrice },
        select: { id: true, userId: true, productId: true, quantity: true, totalPrice: true }
      });
      return SuccessResponse(MessageDictionary.PURCHASE.PURCHASEREGISTREDSUCCESS, purchaseDetails);
    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }
}