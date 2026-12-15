import { z } from "zod";

// Dùng chung client + server. Giới hạn độ dài/số người ở đây.
export const LIMITS = { name: 60, message: 500, note: 300, maxGuests: 10 } as const;

const text = (max: number) => z.string().trim().min(1, "Vui lòng nhập").max(max, `Tối đa ${max} ký tự`);

const base = {
  website: z.string().max(200).optional(), // honeypot: người thật để trống
  token: z.string().min(1, "Vui lòng xác minh bạn không phải robot").max(4096), // Turnstile
};

export const rsvpSchema = z
  .object({
    name: text(LIMITS.name),
    side: z.enum(["groom", "bride"]),
    attending: z.boolean(),
    guests: z.number().int().min(0).max(LIMITS.maxGuests),
    note: z.string().trim().max(LIMITS.note, `Tối đa ${LIMITS.note} ký tự`).optional(),
    ...base,
  })
  .refine((v) => !v.attending || v.guests >= 1, { path: ["guests"], message: "Ít nhất 1 người" });

export const wishSchema = z.object({
  name: text(LIMITS.name),
  message: text(LIMITS.message),
  ...base,
});

export type RsvpInput = z.infer<typeof rsvpSchema>;
export type WishInput = z.infer<typeof wishSchema>;
export interface WishItem { id: number; name: string; message: string; created_at: number }
export interface WishPage { items: WishItem[]; next: number | null }
