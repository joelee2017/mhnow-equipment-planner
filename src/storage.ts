import { restoreUserData } from './domain/userData';
import type { UserData } from './domain/types';

export const STORAGE_KEY = 'mhnow-equipment-planner:v1:userData';

export function loadUserData(storage: Pick<Storage, 'getItem'> = localStorage): UserData {
  try {
    return restoreUserData(storage.getItem(STORAGE_KEY));
  } catch {
    return restoreUserData(null);
  }
}

/** 回傳是否持久化成功；失敗時呼叫端必須顯示錯誤，不可假稱已保存 */
export function saveUserData(
  data: UserData,
  storage: Pick<Storage, 'setItem'> = localStorage,
): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
