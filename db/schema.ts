import { pgTable, text, timestamp, uniqueIndex, index, uuid } from "drizzle-orm/pg-core";

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  date: timestamp("date").notNull(),
  templateUrl: text("template_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const participants = pgTable("participants", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id").references(() => events.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  participantId: text("participant_id"),
  scorePosition: text("score_position"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => {
  return {
    emailIdx: index("email_idx").on(table.email),
    participantIdIdx: index("participant_id_idx").on(table.participantId),
    unq: uniqueIndex("email_event_unique_idx").on(table.email, table.eventId),
  };
});