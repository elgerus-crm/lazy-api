import labels from '@api/model/metadata/constants/labels.json' with { type: 'json' };

export type MetaDataLangName = 'en' | 'es' | 'eu';

export type UiLabelValues = {
  [key in MetaDataLangName]: string;
};

export interface IMetaDataUiLabelValues {
  model_item: UiLabelValues;
  model_view: UiLabelValues;
  view: UiLabelValues;
  view_item: UiLabelValues;
  form: UiLabelValues;
  control: UiLabelValues;
}

export type MetaDataUiLabelKey = keyof IMetaDataUiLabelValues;

export const MetaDataLabelsValues: IMetaDataUiLabelValues = labels;
