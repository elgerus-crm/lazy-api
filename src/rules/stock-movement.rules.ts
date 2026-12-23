import type { IStockMovement } from '@api/model/entity/stock-movement.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { RulesByName } from './business-rule.ts';

export const stockMovementRules = {
  quantityIsNotZero: ({ quantity }) =>
    quantity === 0 ? [{ field: 'quantity', message: 'cannot be 0' }] : [],

  warehousesDiffer: ({ sourceWarehouseId, targetWarehouseId }) =>
    sourceWarehouseId !== undefined && sourceWarehouseId === targetWarehouseId
      ? [{ field: 'targetWarehouseId', message: 'cannot be the source warehouse' }]
      : [],
} satisfies RulesByName<EntityData<IStockMovement>>;
