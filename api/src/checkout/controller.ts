import { Response } from 'express';
import axios from 'axios';
import { checkoutSchema } from '../../../shared/schemas';
import { AuthRequest } from '../middleware/auth';
import { sendError } from '../utils/errors';
import { checkStock } from './service';
import { config } from '../config';

const DIRECTUS_URL = config.directusUrl;

export const checkout = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const validatedData = checkoutSchema.parse(req.body);
    const { items } = validatedData;

    const productIds = items.map((item) => item.productId);

    const response = await axios.get(`${DIRECTUS_URL}/items/products`, {
      params: {
        filter: {
          id: { _in: productIds },
        },
      },
      headers: {
        Authorization: `Bearer ${req.user?.directusToken}`,
      },
    });

    const products = response.data.data;

    const stockCheck = checkStock(items, products);

    if (!stockCheck.valid) {
      sendError(res, 400, 'OUT_OF_STOCK', 'Some items are out of stock', {
        items: stockCheck.errors,
      });
      return;
    }

    res.json({
      message: 'Checkout successful',
      items: items.map((item) => {
        const product = products.find((p: { id: number }) => p.id === item.productId);
        return {
          productId: item.productId,
          productName: product?.name,
          quantity: item.qty,
          price: product?.price,
          total: product?.price * item.qty,
        };
      }),
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      sendError(res, 500, 'CHECKOUT_FAILED', 'Checkout failed');
    } else {
      sendError(res, 400, 'VALIDATION_ERROR', 'Invalid input data');
    }
  }
};
