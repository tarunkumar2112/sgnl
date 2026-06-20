import { z } from "zod";

/** CRD number: digits only, 4–8 chars */
export const crdSchema = z
  .string()
  .trim()
  .regex(/^\d{4,8}$/, "CRD must be 4–8 digits");

/** Email */
export const emailSchema = z
  .string()
  .trim()
  .email("Invalid email address")
  .max(255, "Email too long");

/** Commitment amount: e.g. $5M, $1.2M, $500K, $250,000 */
export const commitmentSchema = z
  .string()
  .trim()
  .regex(
    /^\$[\d,]+(\.\d{1,2})?(K|M|B)?$/i,
    "Must be a valid currency (e.g. $5M, $1.2M, $500K)"
  );

/** Phone number: basic validation */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d\s\-().]{7,20}$/, "Invalid phone number")
  .or(z.literal(""));

/** Non-empty trimmed string */
export const requiredString = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} too long`);

/** Firm form schema */
export const firmFormSchema = z.object({
  name: requiredString("Firm name", 150),
  crd: crdSchema,
  custodian: requiredString("Custodian", 100),
  city: requiredString("City", 100),
  state: requiredString("State", 50),
});

/** Advisor form schema */
export const advisorFormSchema = z.object({
  name: requiredString("Name", 150),
  title: requiredString("Title", 100),
  email: emailSchema,
  phone: phoneSchema,
});

/** Deal form schema */
export const dealFormSchema = z.object({
  firmName: requiredString("Firm name", 150),
  advisorName: requiredString("Advisor name", 150),
  fund: requiredString("Fund", 100),
  amount: commitmentSchema,
});

export type FirmFormData = z.infer<typeof firmFormSchema>;
export type AdvisorFormData = z.infer<typeof advisorFormSchema>;
export type DealFormData = z.infer<typeof dealFormSchema>;
