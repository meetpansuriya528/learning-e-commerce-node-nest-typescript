import { Injectable } from '@nestjs/common';
import { RegisterProductDto } from './dto/create-product.dto.js';
import { prismaClient } from '../config/index.js'
import { Prisma } from '@prisma/client';
import { SuccessResponse, MessageDictionary, ErrorResponse, PaginatedResponse, CommonResponse } from '../common/index.js'

@Injectable()
export class ProductService {
  async create(registerProductDto: RegisterProductDto) {
    try {
      const product = await prismaClient.product.create({
        data: {
          name: registerProductDto.name,
          price: registerProductDto.price,
          description: registerProductDto.description ?? ""
        },
        select: {
          id: true,
          name: true,
          price: true,
          description: true
        }
      });
      return SuccessResponse(MessageDictionary.PRODUCT.REGISTERPRODUCTSUCCESS, product);
    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }

  async findAll(search?: string, page: number = 1, limit: number = 10) {
    try {
      const skip = (page - 1) * limit;
      const cleanSearch = search ? search.trim() : "";

      // empty where filter
      let where: Prisma.productWhereInput = {};

      // If user typed something in search, add search rules
      if (cleanSearch) {
        const searchRules: Prisma.productWhereInput[] = [
          { name: { contains: cleanSearch, mode: "insensitive" } },
          { description: { contains: cleanSearch, mode: "insensitive" } }
        ];

        // If the search text is a number (e.g. "500"), also check price
        const priceNumber = Number(cleanSearch);
        if (!Number.isNaN(priceNumber)) {
          searchRules.push({ price: priceNumber });
        }
        where = { OR: searchRules }
      }

      //Run product and totalcount query togather

      const [product, totalCount] = await Promise.all([
        prismaClient.product.findMany({ where, skip, take: limit, select: { id: true, name: true, price: true, description: true } }),
        prismaClient.product.count({ where })
      ]);

      return PaginatedResponse(
        MessageDictionary.PRODUCT.PRODUCTSDATAGETSUCCESS,
        product,
        totalCount,
        page,
        limit
      )

    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }

  async findOne(id: number) {
    try {
      const product = await prismaClient.product.findUnique({ where: { id } });
      return !product ? CommonResponse(MessageDictionary.PRODUCT.PRODUCTNOTFOUND) :
        SuccessResponse(
          MessageDictionary.PRODUCT.SINGLEPRODUCTGETSUCCESS,
          product
        )
    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }

  async update(id: number, updateProductDto: RegisterProductDto) {
    try {
      const result = await prismaClient.product.updateMany({
        where: { id },
        data: {
          name: updateProductDto.name,
          description: updateProductDto.description,
          price: updateProductDto.price
        }
      });
      return result.count === 0 ? CommonResponse(MessageDictionary.PRODUCT.PRODUCTNOTFOUND)
        : CommonResponse(MessageDictionary.PRODUCT.UPDATEPRODUCTSUCCESS)
    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }

  async remove(id: number) {
    try {
      const existingPurchase = await prismaClient.purchase.findFirst({
        where: { productId: id },
        select: { id: true }
      });
      if (existingPurchase) {
        return CommonResponse(MessageDictionary.PRODUCT.PRODUCTINUSE);
      }

      const result = await prismaClient.product.deleteMany({ where: { id } });
      return result.count === 0 ? CommonResponse(MessageDictionary.PRODUCT.PRODUCTNOTFOUND)
        : CommonResponse(MessageDictionary.PRODUCT.DELETEPRODUCTSUCCESS)

    }
    catch (error) {
      const stackTrace = error instanceof Error ? error.stack ?? null : null;
      return ErrorResponse(MessageDictionary.COMMONMESSAGE.INTERNALSERVEREOOR, stackTrace)
    }
  }
}
