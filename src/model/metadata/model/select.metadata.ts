export class SelectableSetAttributeMetadata<T> {
  protected items: T[] = [];
  protected indexMap: Map<T, number> = new Map();
  protected selectedIndex: number = -1;
  protected compareFn: (a: T, b: T) => number;

  constructor(
    initialItems: Iterable<T> = [],
    compareFn: (a: T, b: T) => number = (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  ) {
    this.compareFn = compareFn;
    this.addMany(initialItems);
  }

  // --- Accessors ---

  get size(): number {
    return this.items.length;
  }

  get selected(): T | undefined {
    return this.items[this.selectedIndex];
  }

  get currentIndex(): number {
    return this.selectedIndex;
  }

  get all(): readonly T[] {
    return this.items;
  }

  getByIndex(index: number): T | undefined {
    return this.items[index];
  }

  indexOf(item: T): number {
    return this.indexMap.get(item) ?? -1;
  }

  has(item: T): boolean {
    return this.indexMap.has(item);
  }

  // --- Selection ---

  selectByIndex(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.selectedIndex = index;
    return true;
  }

  selectByValue(item: T): boolean {
    const index = this.indexMap.get(item);
    if (index === undefined) return false;
    this.selectedIndex = index;
    return true;
  }

  clearSelection(): void {
    this.selectedIndex = -1;
  }

  // --- Mutations ---

  add(item: T): void {
    if (this.indexMap.has(item)) return;

    const currentSelection = this.selected;
    this.items.push(item);
    this.rebuild(currentSelection);
  }

  addMany(items: Iterable<T>): void {
    const currentSelection = this.selected;
    let added = false;

    for (const item of items) {
      if (!this.indexMap.has(item)) {
        this.items.push(item);
        this.indexMap.set(item, -1); // placeholder to prevent duplicates in loop
        added = true;
      }
    }

    if (added) {
      this.rebuild(currentSelection);
    }
  }

  remove(item: T): boolean {
    if (!this.indexMap.has(item)) return false;

    const currentSelection = this.selected === item ? undefined : this.selected;
    this.items = this.items.filter((i) => i !== item);
    this.rebuild(currentSelection);
    return true;
  }

  clear(): void {
    this.items = [];
    this.indexMap.clear();
    this.selectedIndex = -1;
  }

  // --- Lifecycle ---

  protected rebuild(preserveSelection?: T): void {
    this.items.sort(this.compareFn);
    this.indexMap.clear();
    this.items.forEach((item, idx) => this.indexMap.set(item, idx));

    this.selectedIndex =
      preserveSelection !== undefined ? (this.indexMap.get(preserveSelection) ?? -1) : -1;
  }
}
