import type { Item, ItemInput } from "../domain/item.js";

export interface ItemRepository {
  list(): Promise<Item[]>;
  findById(id: string): Promise<Item | null>;
  create(input: ItemInput): Promise<Item>;
  update(id: string, input: ItemInput): Promise<Item | null>;
  delete(id: string): Promise<boolean>;
}
