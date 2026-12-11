import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const MAX_REPLY_LENGTH = 5000;
const MAX_NAME_LENGTH = 80;

export const createLetter = mutation({
  args: {
    title: v.string(),
    text: v.string(),
    user_id: v.string(),
    user_email: v.string(),
    confetti: v.boolean(),
    confetti_type: v.string(),
    confetti_emoji: v.string(),
    letter_id: v.string(),
    sender_name: v.optional(v.string()),
    show_name: v.optional(v.boolean()),
    show_date: v.optional(v.boolean()),
    allow_replies: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("letters", {
      ...args,
      sender_name: args.sender_name?.trim().slice(0, MAX_NAME_LENGTH),
    });
  },
});

export const getLetters = query({
  args: { user_id: v.string() },
  handler: async (ctx, { user_id }) => {
    return await ctx.db
      .query("letters")
      .filter((q) => q.eq(q.field("user_id"), user_id))
      .collect();
  },
});

// Public: used by the share page, which anyone with the link can open.
// Returns only what the recipient should see — never the sender's email or
// user id, and the name/date only when the sender chose to show them.
export const getSharedLetter = query({
  args: { letter_id: v.string() },
  handler: async (ctx, { letter_id }) => {
    const letter = await ctx.db
      .query("letters")
      .withIndex("by_letter_id", (q) => q.eq("letter_id", letter_id))
      .unique();
    if (!letter) return null;

    const showName = letter.show_name ?? true;
    const showDate = letter.show_date ?? true;

    return {
      letter_id: letter.letter_id,
      title: letter.title,
      text: letter.text,
      confetti: letter.confetti,
      confetti_type: letter.confetti_type,
      confetti_emoji: letter.confetti_emoji,
      sender_name: showName ? letter.sender_name || null : null,
      sent_at: showDate ? letter._creationTime : null,
      allow_replies: letter.allow_replies ?? false,
    };
  },
});

// Kept for links/clients that still call it; returns the same safe shape.
export const getLettterById = query({
  args: { letter_id: v.string() },
  handler: async (ctx, { letter_id }) => {
    const letter = await ctx.db
      .query("letters")
      .withIndex("by_letter_id", (q) => q.eq("letter_id", letter_id))
      .unique();
    if (!letter) return [];
    return [
      {
        letter_id: letter.letter_id,
        title: letter.title,
        text: letter.text,
        confetti: letter.confetti,
        confetti_type: letter.confetti_type,
        confetti_emoji: letter.confetti_emoji,
      },
    ];
  },
});

export const createReply = mutation({
  args: {
    letter_id: v.string(),
    name: v.optional(v.string()),
    text: v.string(),
  },
  handler: async (ctx, { letter_id, name, text }) => {
    const letter = await ctx.db
      .query("letters")
      .withIndex("by_letter_id", (q) => q.eq("letter_id", letter_id))
      .unique();
    if (!letter) throw new Error("Letter not found");
    if (!letter.allow_replies) throw new Error("Replies are turned off");

    const body = text.trim();
    if (!body) throw new Error("Reply is empty");
    if (body.length > MAX_REPLY_LENGTH) throw new Error("Reply is too long");

    await ctx.db.insert("replies", {
      letter_id,
      text: body,
      name: name?.trim().slice(0, MAX_NAME_LENGTH) || undefined,
    });
  },
});

// Only the letter's author can read its replies.
export const getReplies = query({
  args: { letter_id: v.string() },
  handler: async (ctx, { letter_id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const letter = await ctx.db
      .query("letters")
      .withIndex("by_letter_id", (q) => q.eq("letter_id", letter_id))
      .unique();
    if (!letter || letter.user_id !== identity.subject) return [];

    return await ctx.db
      .query("replies")
      .withIndex("by_letter_id", (q) => q.eq("letter_id", letter_id))
      .order("desc")
      .collect();
  },
});

// Reply counts for the signed-in author's letters, keyed by letter_id.
export const getReplyCounts = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { total: 0, byLetter: {} as Record<string, number> };

    const letters = await ctx.db
      .query("letters")
      .filter((q) => q.eq(q.field("user_id"), identity.subject))
      .collect();

    const byLetter: Record<string, number> = {};
    let total = 0;
    for (const letter of letters) {
      const replies = await ctx.db
        .query("replies")
        .withIndex("by_letter_id", (q) => q.eq("letter_id", letter.letter_id))
        .collect();
      byLetter[letter.letter_id] = replies.length;
      total += replies.length;
    }
    return { total, byLetter };
  },
});
