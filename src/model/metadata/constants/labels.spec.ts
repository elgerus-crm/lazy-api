import { describe, expect, it } from '@jest/globals';

import { MetaDataLabelsValues } from '@api/model/metadata/general/ui.label.metadata.ts';
import { UiLabelsService } from '@api/service/ui.label.service.ts';

describe('UiLabelsService', () => {
  it('returns labels in English by default', () => {
    expect(new UiLabelsService(undefined, MetaDataLabelsValues).get('model_item')).toBe(
      'Business Component',
    );
  });

  it('returns labels in the given language', () => {
    expect(new UiLabelsService('eu', MetaDataLabelsValues).get('view')).toBe('Ikuspegia');
    expect(new UiLabelsService('es', MetaDataLabelsValues).get('view')).toBe('Vista');
  });
});
