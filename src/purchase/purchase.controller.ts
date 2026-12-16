import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { PurchaseService } from './purchase.service.js';
import { PurchasesDto } from './dto/create-purchase.dto.js';
import { AuthenticationGuard, AuthorizationMiddlewareGuard } from '../middleware/index.js'
import { Roles } from '../common/index.js';

@UseGuards(AuthenticationGuard, AuthorizationMiddlewareGuard)
@Controller('purchase')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) { }

  @Post()
  @Roles('admin', 'user')
  create(@Req() req: any, @Body() createPurchaseDto: PurchasesDto) {
    return this.purchaseService.create(
      {
        productId: createPurchaseDto.productId,
        quantity: createPurchaseDto.quantity,
        userId: req.user.userId
      }
    );
  }
}
