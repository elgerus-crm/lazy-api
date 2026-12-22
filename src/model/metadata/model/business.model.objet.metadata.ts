export interface BusinessModelObjetMetadata {
  name: string;
  source: string;
  target: string;
  sourceId: string;
  targetId: string;
  intermediateEntity?: string;
  filter?: string;
}
