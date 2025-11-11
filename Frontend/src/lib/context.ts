import { Context } from "runed";

import type { RecordModel } from "pocketbase";
import type { Writable } from "svelte/store";

export const folderContextKey = Symbol();
export type FolderContextType = {
  folders: Writable<RecordModel[]>;
  refreshFolders: () => Promise<void>; // Add the refresh function type
};


export const memberContextKey = Symbol();
export type MemberContextType = {
  membersList: Writable<RecordModel[]>;
  refreshMember: () => Promise<void>; // Add the refresh function type
};

export const createComponentKey = Symbol();
export type createComponentContextType = {
  updateWorkspace: (type: string)=> void;
}