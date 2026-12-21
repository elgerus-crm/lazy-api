import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Item, ItemInput } from "../domain/item.js";
import type { ItemRepository } from "../application/item-repository.js";

export class JsonFileItemRepository implements ItemRepository {
  private mutationQueue: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async list(): Promise<Item[]> {
    return this.readItems();
  }

  async findById(id: string): Promise<Item | null> {
    const items = await this.readItems();
    return items.find((item) => item.id === id) ?? null;
  }

  create(input: ItemInput): Promise<Item> {
    return this.serializeMutation(async () => {
      const items = await this.readItems();
      const timestamp = new Date().toISOString();
      const item: Item = {
        id: randomUUID(),
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      await this.writeItems([...items, item]);
      return item;
    });
  }

  update(id: string, input: ItemInput): Promise<Item | null> {
    return this.serializeMutation(async () => {
      const items = await this.readItems();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return null;
      }

      const existing = items[index];
      if (!existing) {
        return null;
      }

      const updated: Item = {
        ...existing,
        ...input,
        updatedAt: new Date().toISOString(),
      };
      items[index] = updated;
      await this.writeItems(items);
      return updated;
    });
  }

  delete(id: string): Promise<boolean> {
    return this.serializeMutation(async () => {
      const items = await this.readItems();
      const remaining = items.filter((item) => item.id !== id);
      if (remaining.length === items.length) {
        return false;
      }

      await this.writeItems(remaining);
      return true;
    });
  }

  private serializeMutation<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.mutationQueue.then(operation, operation);
    this.mutationQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async readItems(): Promise<Item[]> {
    let contents: string;
    try {
      contents = await readFile(this.filePath, "utf8");
    } catch (error) {
      if (isNodeError(error) && error.code === "ENOENT") {
        return [];
      }
      throw error;
    }

    const parsed: unknown = JSON.parse(contents);
    if (!Array.isArray(parsed) || !parsed.every(isItem)) {
      throw new Error(`Item data file is not a valid item list: ${this.filePath}`);
    }
    return parsed;
  }

  private async writeItems(items: Item[]): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });

    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryPath, `${JSON.stringify(items, null, 2)}\n`, {
        encoding: "utf8",
        flag: "wx",
      });
      await rename(temporaryPath, this.filePath);
    } catch (error) {
      await rm(temporaryPath, { force: true });
      throw error;
    }
  }
}

function isItem(value: unknown): value is Item {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.updatedAt === "string"
  );
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
