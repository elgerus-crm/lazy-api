import { injectable } from 'tsyringe';
import {
  type IMetaDataUiLabelValues,
  type MetaDataLangName,
  type MetaDataUiLabelKey,
} from '@api/model/metadata/general/ui.label.metadata.ts';

@injectable()
export class UiLabelsService {
  lang: MetaDataLangName;
  labels: IMetaDataUiLabelValues;
  constructor(lang: MetaDataLangName = 'en', labels: IMetaDataUiLabelValues) {
    this.lang = lang;
    this.labels = labels;
  }

  get(key: MetaDataUiLabelKey): string | null {
    return this.labels[key]?.[this.lang] ?? null;
  }
}
