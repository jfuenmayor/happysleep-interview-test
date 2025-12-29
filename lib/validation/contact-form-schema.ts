import { z } from "zod";

const phoneRegex = /^[0-9]{3}\s[0-9]{3}\s[0-9]{4}$/;

const zipCodeRegex = /^[0-9]{5}$/;

export const contactFormSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || phoneRegex.test(val),
      "Please enter a valid US phone number"
    ),
  email: z.email("Please enter a valid email address"),
  streetAddress: z
    .string()
    .min(5, "Street address must be at least 5 characters")
    .max(100, "Street address must be less than 100 characters"),
  zipCode: z
    .string()
    .optional()
    .refine(
      (val) => !val || zipCodeRegex.test(val),
      "Please enter a valid 5-digit zip code"
    ),
  city: z.string().min(1, "Please select a city"),
  state: z.string().min(1, "Please select a state"),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
