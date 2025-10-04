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
