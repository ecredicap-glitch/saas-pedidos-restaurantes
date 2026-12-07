import { z } from "zod";

export const businessTypeSchema = z.enum(["pizzeria", "snack_bar"]);
export type BusinessType = z.infer<typeof businessTypeSchema>;

export const memberRoleSchema = z.enum(["owner", "manager", "attendant", "kitchen"]);
export type MemberRole = z.infer<typeof memberRoleSchema>;

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug deve ter pelo menos 3 caracteres.")
  .max(60, "Slug deve ter no máximo 60 caracteres.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug deve conter apenas letras minúsculas, números e hífens.");

export const registerEstablishmentSchema = z.object({
  fullName: z.string().trim().min(2, "Nome completo é obrigatório.").max(120),
  email: z.string().trim().email("E-mail inválido.").toLowerCase(),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres.").max(100),
  companyName: z.string().trim().min(2, "Nome do estabelecimento é obrigatório.").max(120),
  companySlug: slugSchema,
  businessType: businessTypeSchema,
  phone: z.string().trim().min(8, "Telefone inválido.").max(25).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido.").toLowerCase(),
  password: z.string().min(1, "Senha é obrigatória."),
});

export const createEstablishmentSchema = z.object({
  name: z.string().trim().min(2, "Nome do estabelecimento é obrigatório.").max(120),
  slug: slugSchema,
  businessType: businessTypeSchema,
  phone: z.string().trim().min(8, "Telefone inválido.").max(25).optional(),
});
