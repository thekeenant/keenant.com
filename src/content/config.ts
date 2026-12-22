import { defineCollection, z } from "astro:content";

const articles = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    unlisted: z.boolean().optional(),
    /** File name (without .svg) of a small doodle in src/doodles, shown on the home page. */
    doodle: z.string().optional(),
    /** Written by me without AI: shows "handwritten" instead of "AI-assisted" (see the home page's note on AI). */
    handwritten: z.boolean().optional(),
    /** Docs only: when I last read the doc through and stood behind it. Defaults to `date`. */
    reviewed: z.coerce.date().optional(),
    /** Optional reason shown after "I wrote this with the help of AI." on non-handwritten articles. */
    aiNote: z.string().optional(),
    tags: z
      .array(
        z.string().refine((tag) => !tag.includes(" "), {
          message:
            "Tags cannot contain spaces. Use hyphens or camelCase instead.",
        }),
      )
      .optional(),
  }),
});

export const collections = { articles };
