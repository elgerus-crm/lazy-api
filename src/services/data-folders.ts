/** Folders of the JSON tables. Examples are never changed; saved rows go to `data`. */
export interface IDataFolders {
  examples: string;
  data: string;
}

export const DATA_FOLDERS = Symbol('DATA_FOLDERS');
