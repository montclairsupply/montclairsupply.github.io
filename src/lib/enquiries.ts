import { z } from "zod";

export const contactTopics = [
  "Product information",
  "An existing order",
  "Delivery or collection",
  "Returns and refunds",
  "Something else",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  phone: z.string().trim().max(30).optional(),
  topic: z.string().trim().max(60).optional(),
  message: z.string().trim().min(1, "Please enter a message").max(2000),
  // Hidden field a person leaves empty.
  trap: z.string().max(200).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(255),
  source: z.string().max(40).optional(),
});
