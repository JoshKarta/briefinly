import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  letters: defineTable({
    title: v.string(),
    text: v.string(),
    user_id: v.string(),
    user_email: v.string(),
    confetti: v.boolean(),
    confetti_type: v.string(),
    confetti_emoji: v.string(),
    letter_id: v.string(),
    // Sender options. Optional so letters written before they existed stay
    // valid; missing values fall back to the old behaviour (see letters.ts).
    sender_name: v.optional(v.string()),
    show_name: v.optional(v.boolean()),
    show_date: v.optional(v.boolean()),
    allow_replies: v.optional(v.boolean()),
  }).index("by_letter_id", ["letter_id"]),
  replies: defineTable({
    letter_id: v.string(),
    name: v.optional(v.string()),
    text: v.string(),
  }).index("by_letter_id", ["letter_id"]),
  test: defineTable({
    text: v.string(),
  }),
});
