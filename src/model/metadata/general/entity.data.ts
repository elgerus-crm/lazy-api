/**
 * Plain data of an entity, as sent by the API or kept in a store. Generated interfaces extend a class
 * and therefore require its methods, which JSON does not have. Nested entities are converted too.
 */
export type EntityData<T> = T extends (infer Item)[]
  ? EntityData<Item>[]
  : T extends object
    ? {
        [Key in keyof T as T[Key] extends (...args: never[]) => unknown ? never : Key]: EntityData<
          T[Key]
        >;
      }
    : T;
