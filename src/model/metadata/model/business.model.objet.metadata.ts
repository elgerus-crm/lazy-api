import type {
  BusinessModelItem,
  BusinessModelItemAttributeName,
} from './business.model.item.metadata.ts';

// intermediate entity that links object items
export interface BusinessModelObjetLink {
  name: string;
  id: string;
  source: string; // name of source business component item name
  target: string; // name of target business component item name
  sourceId: string;
  targetId: string;
  intermediateEntity?: string;
  filter?: string;
}

export interface BusinessObjectModelItem {
  name: string;
  id: string;
  items: BusinessModelItem<BusinessModelItemAttributeName>[];
  link: BusinessModelObjetLink;
}

export interface BusinessModelObjetMetadata {
  name: string;
  id: string;
  main: BusinessModelItem<BusinessModelItemAttributeName>;
  items: BusinessModelItem[];
}
