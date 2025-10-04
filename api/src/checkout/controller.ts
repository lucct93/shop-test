import { Response } from 'express';
import axios from 'axios';
import { Order, OrderStatus } from '../../../shared/types';
import { ERROR_CODES, HTTP_STATUS, TEST_CARD } from '../../../shared/constants';
import { AuthRequest } from '../middleware/auth';
import { sendError } from '../utils/errors';
import { checkStock } from './service';
import { config } from '../config';
import { logger } from '../utils/logger';

const DIRECTUS_URL = config.directusUrl;

const pendingOrders = new Map<string, Order>();

export const checkout = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { items } = req.body;
    logger.info('Checkout attempt', {
      itemCount: items.length,
      userId: req.user?.userId,
    });

    const productIds = items.map(
      (item: { productId: number }) => item.productId
    );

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
      logger.warn('Stock check failed', { errors: stockCheck.errors });
      sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.OUT_OF_STOCK,
        'Some items are out of stock',
        {
          items: stockCheck.errors,
        }
      );
      return;
    }

    const orderItems = items.map((item: { productId: number; qty: number }) => {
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

    const totalAmount = orderItems.reduce(
      (sum: number, item: { total: number }) => sum + item.total,
      0
    );
    const orderId = `ORD-${Date.now()}`;

    const order: Order = {
      orderId,
      items: orderItems,
      totalAmount,
      status: OrderStatus.PENDING,
    };

    pendingOrders.set(orderId, order);
    logger.info('Order created', {
      orderId,
      totalAmount,
      itemCount: orderItems.length,
    });

    res.json({
      message: 'Checkout successful',
      orderId,
      items: orderItems,
      totalAmount,
      status: OrderStatus.PENDING,
    });
  } catch (error) {
    logger.error('Checkout failed', error);
    sendError(
      res,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.CHECKOUT_FAILED,
      'Checkout failed',
      error
    );
  }
};

export const processPayment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { orderId, paymentMethod, cardNumber } = req.body;
    logger.info('Payment attempt', {
      orderId,
      paymentMethod,
      userId: req.user?.userId,
    });

    const order = pendingOrders.get(orderId);
    if (!order) {
      logger.warn('Order not found', { orderId });
      sendError(
        res,
        HTTP_STATUS.NOT_FOUND,
        ERROR_CODES.ORDER_NOT_FOUND,
        'Order not found'
      );
      return;
    }

    if (order.status !== OrderStatus.PENDING) {
      logger.warn('Order already processed', { orderId, status: order.status });
      sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.ORDER_ALREADY_PROCESSED,
        'Order already processed'
      );
      return;
    }

    if (cardNumber === TEST_CARD.NUMBER) {
      order.status = OrderStatus.COMPLETED;
      pendingOrders.set(orderId, order);
      logger.info('Payment successful', {
        orderId,
        totalAmount: order.totalAmount,
      });

      res.json({
        message: 'Payment successful',
        orderId,
        status: OrderStatus.COMPLETED,
        paymentMethod,
        transactionId: `TXN-${Date.now()}`,
      });
    } else {
      logger.warn('Payment declined', { orderId });
      sendError(
        res,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.PAYMENT_FAILED,
        'Payment declined'
      );
    }
  } catch (error) {
    logger.error('Payment processing failed', error);
    sendError(
      res,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.PAYMENT_FAILED,
      'Invalid payment data',
      error
    );
  }
};
