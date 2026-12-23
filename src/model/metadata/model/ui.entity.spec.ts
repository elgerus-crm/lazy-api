import { describe, expect, it, jest } from '@jest/globals';

import * as generated from '@api/model/entity/index.ts';

import { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';
import { UiEntity } from './ui.entity.ts';
import type { IUiBusinessLogicService } from './ui.entity.ts';

const data = { id: '1', name: 'Main view', attributes: {} };

type EntityClass = new (entity: typeof data) => BusinessModelItemEntityMetadata;

function isClass(value: unknown): value is EntityClass {
  return typeof value === 'function';
}

const classes = Object.values(generated as Record<string, unknown>).filter(isClass);

describe('generated classes', () => {
  it.each(classes.map((entityClass) => [entityClass.name, entityClass] as const))(
    '%s has the right base class',
    (name, entityClass) => {
      const entity = new entityClass(data);
      expect(entity).toBeInstanceOf(BusinessModelItemEntityMetadata);
      expect(entity instanceof UiEntity).toBe(name.startsWith('BusinessModelUi'));
    },
  );

  it('each have their own type', () => {
    const types = classes.map((entityClass) => new entityClass(data).entityType);
    expect(types).toContain('account');
    expect(types).toContain('ui_view');
    expect(new Set(types).size).toBe(classes.length);
  });
});

describe('UiEntity', () => {
  it('passes events to its logic', async () => {
    const handle = jest.fn<IUiBusinessLogicService['handle']>().mockResolvedValue(undefined);
    const view = new generated.BusinessModelUiViewEntity(data, { handle });
    await view.emit('blur', 'email');
    expect(handle).toHaveBeenCalledWith(view, 'blur', 'email');
  });

  it('ignores events without logic', async () => {
    const view = new generated.BusinessModelUiViewEntity(data);
    await expect(view.emit('click')).resolves.toBeUndefined();
  });

  it('keeps its logic out of the JSON', () => {
    const view = new generated.BusinessModelUiViewEntity(data, { handle: () => Promise.resolve() });
    expect(JSON.parse(JSON.stringify(view))).toEqual({ ...data, entityType: 'ui_view' });
  });
});
