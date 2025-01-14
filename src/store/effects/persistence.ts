import { AtomEffect } from 'recoil';
import { RECOIL_STATE_KEY, STATE_VERSION } from '../';

interface PersistedData<T> {
  version: number;
  value: T;
}

export function persistAtom<T>(key: string): AtomEffect<T> {
  return ({ setSelf, onSet, trigger }) => {
    // Initialize from stored value
    if (trigger === 'get') {
      const savedValue = localStorage.getItem(`${RECOIL_STATE_KEY}:${key}`);
      if (savedValue != null) {
        try {
          const { version, value } = JSON.parse(savedValue) as PersistedData<T>;
          if (version === STATE_VERSION) {
            setSelf(value);
          }
        } catch (error) {
          console.error(`Error loading persisted value for ${key}:`, error);
        }
      }
    }

    // Subscribe to changes
    onSet((newValue, _, isReset) => {
      if (isReset) {
        localStorage.removeItem(`${RECOIL_STATE_KEY}:${key}`);
      } else {
        const data: PersistedData<T> = {
          version: STATE_VERSION,
          value: newValue,
        };
        localStorage.setItem(
          `${RECOIL_STATE_KEY}:${key}`,
          JSON.stringify(data)
        );
      }
    });
  };
}
