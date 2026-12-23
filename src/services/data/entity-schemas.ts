import { readFileSync } from 'node:fs';

import { load } from 'js-yaml';
import { z } from 'zod';

import { toSnakeCase } from '@api/model/metadata/general/entity-type.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { toProblems } from './to-problems.ts';
import type { FieldKind } from './rsql-filter.ts';

const SpecSchema = z.object({
  components: z.object({ schemas: z.record(z.string(), z.record(z.string(), z.unknown())) }),
});

const RowSchema = z.looseObject({ id: z.string(), name: z.string() });

type JsonSchema = Record<string, unknown>;

const API_REFERENCE = '#/components/schemas/';
// WHY: Zod resolves references only within `definitions`.
const ZOD_REFERENCE = '#/definitions/';

/** The tables that describe the views of a model. */
export const METADATA_TABLES: ReadonlySet<string> = new Set([
  'business_model_object',
  'view',
  'view_template_slot',
  'view_item',
  'view_item_control',
  'entity_event',
]);

/** The server sets these fields when it creates an entity. */
const SERVER_FIELDS: ReadonlySet<string> = new Set(['id', 'createdAt']);

function isRecord(value: unknown): value is JsonSchema {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getProperty(schema: JsonSchema, name: string): JsonSchema | undefined {
  const { properties } = schema;
  const property =
    isRecord(properties) && Object.hasOwn(properties, name) ? properties[name] : undefined;
  return isRecord(property) ? property : undefined;
}

function withReferences(schemas: Record<string, JsonSchema>): Record<string, JsonSchema> {
  const text = JSON.stringify(schemas).replaceAll(`"${API_REFERENCE}`, `"${ZOD_REFERENCE}`);
  return JSON.parse(text) as Record<string, JsonSchema>;
}

/** Ui... entities are built for each request, and EntityMetadata combines other tables. */
function isStored(schemaName: string): boolean {
  return !/^Ui[A-Z]/.test(schemaName) && schemaName !== 'EntityMetadata';
}

/** Checks entities against their description in `openapi.yaml`, so it is not repeated in code. */
export class EntitySchemas {
  private readonly definitions: Record<string, JsonSchema>;
  private readonly names = new Map<string, string>();
  private readonly checks = new Map<string, z.ZodObject>();

  /**
   * `base` is the specification of the application, for a model with a specification of its own. The
   * model gets only the metadata tables from it, so it cannot reach other entities.
   */
  constructor(spec: unknown, base?: unknown) {
    const { schemas } = SpecSchema.parse(spec).components;
    const shared = base === undefined ? {} : SpecSchema.parse(base).components.schemas;
    const repeated = Object.keys(schemas).filter((name) => Object.hasOwn(shared, name));
    if (repeated.length > 0) {
      throw new Error(`Schemas with the name of a schema of the application: ${repeated.join()}`);
    }
    this.definitions = withReferences({ ...shared, ...schemas });
    for (const [name, schema] of Object.entries(this.definitions)) {
      const typeProperty = getProperty(schema, 'entityType');
      const attributes = getProperty(schema, 'attributes');
      if (typeProperty === undefined || attributes === undefined) continue;

      const entityType = toSnakeCase(name);
      // Table files do not repeat these values, also not in nested entities.
      Object.assign(typeProperty, { enum: [entityType], default: entityType });
      Object.assign(attributes, { default: {} });
      const isKnown = Object.hasOwn(schemas, name) || METADATA_TABLES.has(entityType);
      if (isStored(name) && isKnown) this.names.set(entityType, name);
    }
  }

  static fromFile(filePath: string, basePath?: string): EntitySchemas {
    const read = (file: string): unknown => load(readFileSync(file, 'utf8'));
    try {
      return new EntitySchemas(read(filePath), basePath === undefined ? undefined : read(basePath));
    } catch (error) {
      throw new Error(`Cannot read the entities from ${filePath}`, { cause: error });
    }
  }

  /** All types that are stored. */
  list(): string[] {
    return [...this.names.keys()];
  }

  has(entityType: string): boolean {
    return this.names.has(entityType);
  }

  hasField(entityType: string, field: string): boolean {
    return getProperty(this.getDefinition(entityType) ?? {}, field) !== undefined;
  }

  /** Only administrators may reach system tables, marked with `x-system` in `openapi.yaml`. */
  isSystem(entityType: string): boolean {
    return this.getDefinition(entityType)?.['x-system'] === true;
  }

  /** Fields that hold the id of a row in another table, marked with `x-references`. */
  getReferences(entityType: string): [field: string, target: string][] {
    const properties = this.getDefinition(entityType)?.properties;
    return Object.entries(isRecord(properties) ? properties : {}).flatMap(([field, property]) => {
      const target = isRecord(property) ? property['x-references'] : undefined;
      return typeof target === 'string' ? [[field, target]] : [];
    });
  }

  /** Fields whose choices the server calculates, marked with `x-choices`. The only source is `views`. */
  hasViewChoices(entityType: string, field: string): boolean {
    return getProperty(this.getDefinition(entityType) ?? {}, field)?.['x-choices'] === 'views';
  }

  /**
   * The table to which a field refers, if its rows may be shown.
   * WHY: business data must not reveal the rows of a system table, such as users and roles.
   */
  getOfferedReference(entityType: string, field: string): string | undefined {
    const target = this.getReferences(entityType).find(([name]) => name === field)?.[1];
    if (target === undefined) return undefined;
    return this.isSystem(entityType) || !this.isSystem(target) ? target : undefined;
  }

  /** The allowed values of a field, or undefined if it accepts others. */
  getEnum(entityType: string, field: string): string[] | undefined {
    const values = this.resolve(getProperty(this.getDefinition(entityType) ?? {}, field))?.enum;
    return Array.isArray(values) ? values.map(String) : undefined;
  }

  /** WHY no references: the order would follow the ids and not the names that the user sees. */
  isSortable(entityType: string, field: string): boolean {
    return (
      this.getFieldKind(entityType, [field]) !== undefined &&
      !this.isList(entityType, field) &&
      !this.hasViewChoices(entityType, field) &&
      !this.getReferences(entityType).some(([name]) => name === field)
    );
  }

  /** Whether a field offers choices instead of free text. */
  hasChoices(entityType: string, field: string): boolean {
    return (
      this.getEnum(entityType, field) !== undefined ||
      this.hasViewChoices(entityType, field) ||
      this.getReferences(entityType).some(([name]) => name === field)
    );
  }

  /** Fields that a new entity must have, although the server gives them no value. */
  getMissingFields(entityType: string): string[] {
    const required = this.getDefinition(entityType)?.required;
    const defaults = this.getDefaults(entityType);
    return (Array.isArray(required) ? required.map(String) : []).filter(
      (field) => !SERVER_FIELDS.has(field) && !Object.hasOwn(defaults, field),
    );
  }

  /** The values of a new entity, from the `default` of each field. */
  getDefaults(entityType: string): Record<string, unknown> {
    const properties = this.getDefinition(entityType)?.properties;
    return Object.fromEntries(
      Object.entries(isRecord(properties) ? properties : {}).flatMap(([field, property]) => {
        const value = this.resolve(isRecord(property) ? property : undefined)?.default;
        return value === undefined ? [] : [[field, value]];
      }),
    );
  }

  /** Checks a complete entity and adds `entityType` and `attributes` where they are missing. */
  parse(entityType: string, value: unknown): Result<EntityRow, IProblem[]> {
    const checked = this.getCheck(entityType).safeParse(value);
    if (!checked.success) return { isOk: false, error: toProblems(checked.error) };
    return { isOk: true, data: RowSchema.parse(checked.data) };
  }

  parseField(entityType: string, field: string, value: unknown): Result<unknown, IProblem[]> {
    const { shape } = this.getCheck(entityType);
    if (!Object.hasOwn(shape, field)) {
      return { isOk: false, error: [{ field, message: `is not a field of ${entityType}` }] };
    }
    const checked = z.object({ [field]: shape[field] as z.ZodType }).safeParse({ [field]: value });
    return checked.success
      ? { isOk: true, data: checked.data[field] }
      : { isOk: false, error: toProblems(checked.error) };
  }

  /** Returns undefined if the path is unknown or does not lead to a single value. */
  getFieldKind(entityType: string, path: readonly string[]): FieldKind | undefined {
    let schema = this.resolve(this.getDefinition(entityType));
    for (const name of path) {
      schema = schema && this.resolve(getProperty(schema, name));
    }
    switch (schema?.type) {
      case 'integer':
      case 'number':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'string':
        return schema.format === 'date-time' || schema.format === 'date' ? 'date' : 'string';
      default:
        return undefined;
    }
  }

  /** Whether a field holds a list or an object. Pages edit these values as JSON. */
  isNested(entityType: string, field: string): boolean {
    const property = getProperty(this.getDefinition(entityType) ?? {}, field);
    return property?.type === 'array' || this.resolve(property)?.type === 'object';
  }

  /** The path to the name of a nested value such as `{ id, name }`, by which users search it. */
  getNamePath(entityType: string, field: string): string[] | undefined {
    const path = [field, 'name'];
    const isObject = this.isNested(entityType, field) && !this.isList(entityType, field);
    return isObject && this.getFieldKind(entityType, path) === 'string' ? path : undefined;
  }

  /** Follows references. A list counts as its items, because a filter looks at each of them. */
  private resolve(schema: JsonSchema | undefined): JsonSchema | undefined {
    // A field with a description of its own refers to its type in this way.
    if (Array.isArray(schema?.allOf) && schema.allOf.length === 1) {
      const [only] = schema.allOf as unknown[];
      return isRecord(only) ? this.resolve(only) : schema;
    }
    if (typeof schema?.$ref === 'string') {
      return this.resolve(this.definitions[schema.$ref.slice(ZOD_REFERENCE.length)]);
    }
    return schema?.type === 'array' && isRecord(schema.items) ? this.resolve(schema.items) : schema;
  }

  private isList(entityType: string, field: string): boolean {
    return getProperty(this.getDefinition(entityType) ?? {}, field)?.type === 'array';
  }

  private getDefinition(entityType: string): JsonSchema | undefined {
    return this.definitions[this.names.get(entityType) ?? ''];
  }

  private getCheck(entityType: string): z.ZodObject {
    const existing = this.checks.get(entityType);
    if (existing !== undefined) return existing;

    const name = this.names.get(entityType);
    if (name === undefined) throw new Error(`Unknown entity type ${entityType}`);
    const check = z.fromJSONSchema(
      { ...this.definitions[name], definitions: this.definitions },
      { defaultTarget: 'openapi-3.0' },
    );
    if (!(check instanceof z.ZodObject)) throw new Error(`${name} must describe an object`);
    this.checks.set(entityType, check);
    return check;
  }
}
