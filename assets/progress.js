'use strict';

// Atomic commit/rollback for completed practice sessions.
// The app state and save/render callbacks are resolved from the shared classic-script scope at call time.

function persistPracticeCompletion(module,collection,record){const previous=state.activePractice;const hadCollection=Array.isArray(state[collection]);const records=hadCollection?state[collection]:[];records.push(record);state[collection]=records;state.activePractice=null;if(save()){renderResumePracticeNotice();return true;}records.pop();if(!hadCollection)delete state[collection];state.activePractice=previous;return false;}
