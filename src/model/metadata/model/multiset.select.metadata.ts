import { SelectableSetAttributeMetadata } from './select.metadata.ts';

export class MultiSelectableSortedSet<T> extends SelectableSetAttributeMetadata<T> {
  private selectedItems: Set<T> = new Set();

  constructor(initialItems: Iterable<T> = [], compareFn?: (a: T, b: T) => number) {
    super(initialItems, compareFn);
  }

  // --- Multi-Select Accessors ---

  /** Returns all selected items in their sorted order */
  get allSelected(): T[] {
    return this.items.filter((item) => this.selectedItems.has(item));
  }

  /** Returns all selected indices in ascending order */
  get selectedIndices(): number[] {
    const indices: number[] = [];
    for (const item of this.selectedItems) {
      const idx = this.indexMap.get(item);
      if (idx !== undefined) indices.push(idx);
    }
    return indices.sort((a, b) => a - b);
  }

  get selectionCount(): number {
    return this.selectedItems.size;
  }

  isSelected(item: T): boolean {
    return this.selectedItems.has(item);
  }

  isIndexSelected(index: number): boolean {
    const item = this.items[index];
    return item !== undefined && this.selectedItems.has(item);
  }

  // --- Multi-Select Actions ---

  /** Selects an item by index (adds to existing selection) */
  override selectByIndex(index: number): boolean {
    if (!super.selectByIndex(index) || !this.items[index]) return false;
    this.selectedItems.add(this.items[index]);
    return true;
  }

  /** Selects an item by value (adds to existing selection) */
  override selectByValue(item: T): boolean {
    if (!super.selectByValue(item)) return false;
    this.selectedItems.add(item);
    return true;
  }

  selectMany(items: Iterable<T>): void {
    for (const item of items) {
      this.selectByValue(item);
    }
  }

  deselectByValue(item: T): boolean {
    const removed = this.selectedItems.delete(item);
    if (removed && this.selected === item) {
      this.syncPrimarySelection();
    }
    return removed;
  }

  deselectByIndex(index: number): boolean {
    const item = this.items[index];
    return item !== undefined ? this.deselectByValue(item) : false;
  }

  toggleByValue(item: T): boolean {
    if (!this.has(item)) return false;
    if (this.selectedItems.has(item)) {
      this.deselectByValue(item);
      return false;
    } else {
      this.selectByValue(item);
      return true;
    }
  }

  toggleByIndex(index: number): boolean {
    const item = this.items[index];
    return item !== undefined ? this.toggleByValue(item) : false;
  }

  selectAll(): void {
    this.items.forEach((item) => this.selectedItems.add(item));
    if (this.items.length > 0 && this.selectedIndex === -1) {
      this.selectedIndex = this.items.length - 1;
    }
  }

  override clearSelection(): void {
    super.clearSelection();
    this.selectedItems.clear();
  }

  // --- Lifecycle Overrides ---

  override remove(item: T): boolean {
    this.selectedItems.delete(item);
    const removed = super.remove(item);
    if (removed && this.selectedIndex === -1) {
      this.syncPrimarySelection();
    }
    return removed;
  }

  /** Keeps base `selectedIndex` pointing to a valid selected item if one exists */
  private syncPrimarySelection(): void {
    const remaining = Array.from(this.selectedItems);
    const lastSelected = remaining[remaining.length - 1];
    this.selectedIndex = lastSelected !== undefined ? (this.indexMap.get(lastSelected) ?? -1) : -1;
  }
}
