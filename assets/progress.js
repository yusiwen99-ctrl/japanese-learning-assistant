'use strict';

// Atomic commit/rollback for completed practice sessions.
// The app state and save/render callbacks are resolved from the shared classic-script scope at call time.

function persistPracticeCompletion(module,collection,record){const committed=commitState(next=>{if(!Array.isArray(next[collection]))next[collection]=[];next[collection].push(record);next.activePractice=null;});if(committed)renderResumePracticeNotice();return committed;}
