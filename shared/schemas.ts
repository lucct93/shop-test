import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
});

export const checkoutSchema = z.object({
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      qty: z.number().int().positive(),
    })
  ),
});

export const paymentSchema = z.object({
  orderId: z.string(),
  paymentMethod: z.enum(['credit_card', 'debit_card', 'paypal']),
  cardNumber: z.string().min(16).max(16),
  cardHolderName: z.string().min(1),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/),
  cvv: z.string().min(3).max(4),
});
