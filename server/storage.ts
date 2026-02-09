import { db } from "./db";
import {
  scores,
  type CreateScoreRequest,
  type Score
} from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getTopScores(limit: number): Promise<Score[]>;
  createScore(score: CreateScoreRequest): Promise<Score>;
}

export class DatabaseStorage implements IStorage {
  async getTopScores(limit: number): Promise<Score[]> {
    return await db.select()
      .from(scores)
      .orderBy(desc(scores.score))
      .limit(limit);
  }

  async createScore(score: CreateScoreRequest): Promise<Score> {
    const [newScore] = await db.insert(scores)
      .values(score)
      .returning();
    return newScore;
  }
}

export const storage = new DatabaseStorage();
