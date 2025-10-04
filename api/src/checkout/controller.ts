import { Response } from 'express';
import axios from 'axios';
import { checkoutSchema, paymentSchema } from '../../../shared/schemas';
import { AuthRequest } from '../middleware/auth';
import { sendError } from '../utils/errors';
import { checkStock } from './service';
import { config } from '../config';

const DIRECTUS_URL = config.directusUrl;

interface Order {
  orderId: string;
  items: Array<{
    productId: number;
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  totalAmount: number;
  status: string;
}

const pendingOrders = new Map<string, Order>();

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
    });

    const products = response.data.data;

    const stockCheck = checkStock(items, products);

    if (!stockCheck.valid) {
      sendError(res, 400, 'OUT_OF_STOCK', 'Some items are out of stock', {
        items: stockCheck.errors,
      });
      return;
    }

    const orderItems = items.map((item) => {
      const product = products.find(
        (p: { id: number }) => p.id === item.productId
      );
      return {
        productId: item.productId,
        productName: product?.name,
        quantity: item.qty,
        price: product?.price,
        total: product?.price * item.qty,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.total, 0);
    const orderId = `ORD-${Date.now()}`;

    const order: Order = {
      orderId,
      items: orderItems,
      totalAmount,
      status: 'pending',
    };

    pendingOrders.set(orderId, order);

    res.json({
      message: 'Checkout successful',
      orderId,
      items: orderItems,
      totalAmount,
      status: 'pending',
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      sendError(res, 500, 'CHECKOUT_FAILED', 'Checkout failed');
    } else {
      sendError(res, 400, 'VALIDATION_ERROR', 'Invalid input data');
    }
  }
};

export const processPayment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const validatedData = paymentSchema.parse(req.body);
    const { orderId, paymentMethod, cardNumber } = validatedData;

    const order = pendingOrders.get(orderId);
    if (!order) {
      sendError(res, 404, 'ORDER_NOT_FOUND', 'Order not found');
      return;
    }

    if (order.status !== 'pending') {
      sendError(res, 400, 'ORDER_ALREADY_PROCESSED', 'Order already processed');
      return;
    }

    if (cardNumber === '4111111111111111') {
      order.status = 'completed';
      pendingOrders.set(orderId, order);

      res.json({
        message: 'Payment successful',
        orderId,
        status: 'completed',
        paymentMethod,
        transactionId: `TXN-${Date.now()}`,
      });
    } else {
      sendError(res, 400, 'PAYMENT_FAILED', 'Payment declined');
    }
  } catch (error) {
    sendError(res, 400, 'VALIDATION_ERROR', 'Invalid payment data');
  }
};
