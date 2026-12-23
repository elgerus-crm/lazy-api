import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';

/** A stored entity whose fields are only known at run time. */
export type EntityRow = BaseEntity & Record<string, unknown>;
