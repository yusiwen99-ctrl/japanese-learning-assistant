'use strict';

// Thin adapter around browser storage. Keep access lazy so a restricted storage
// environment throws inside the caller's existing recovery boundary.
(function (global) {
  const adapter = {
    getItem(key) {
      return global.localStorage.getItem(key);
    },
    commitState({ getState, setState, mutatorFn, key, onError, backupKey, backupValue }) {
      let prevSnapshot = null;
      try {
        if (typeof getState !== 'function' || typeof setState !== 'function' || typeof mutatorFn !== 'function' || typeof key !== 'string') {
          throw new TypeError('事务存储参数不完整');
        }
        prevSnapshot = JSON.parse(JSON.stringify(getState()));
        const nextState = JSON.parse(JSON.stringify(prevSnapshot));
        mutatorFn(nextState);
        if (typeof backupKey === 'string' && backupKey.length) {
          global.localStorage.setItem(backupKey, typeof backupValue === 'string' ? backupValue : JSON.stringify(prevSnapshot));
        }
        global.localStorage.setItem(key, JSON.stringify(nextState));
        setState(nextState);
        return true;
      } catch (error) {
        if (prevSnapshot !== null) {
          try { setState(prevSnapshot); } catch (rollbackError) { /* Preserve the original storage failure. */ }
        }
        if (typeof onError === 'function') {
          try { onError(error); } catch (notificationError) { /* Error reporting must not break rollback. */ }
        }
        return false;
      }
    }
  };
  Object.freeze(adapter);
  global.KotonohaStorage = adapter;
})(window);
