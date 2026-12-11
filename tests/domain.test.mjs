import test from 'node:test';
import assert from 'node:assert/strict';
import {txState,releaseStatus,gateSummary} from '../web/src/domain.mjs';
test('accepted success remains pending until finalized',()=>assert.equal(txState({statusName:'ACCEPTED',txExecutionResultName:'FINISHED_WITH_RETURN'}),'pending'));
test('finalized error is failed, not successful',()=>assert.equal(txState({lifecycle:{state:'finalized'},txExecutionResultName:'FINISHED_WITH_ERROR'}),'failed'));
test('actual Studio SDK lifecycle object is supported',()=>assert.equal(txState({status_name:'FINALIZED',lifecycle:{state:'finalized'},txExecutionResultName:'FINISHED_WITH_RETURN'}),'finalized'));
test('nonfinal consensus failure remains a failure',()=>assert.equal(txState({statusName:'UNDETERMINED'}),'failed'));
test('new pending latest release blocks prior approval',()=>{const p={config:{sdks:[{id:'b'}]},latest:{b:'new'}};assert.equal(gateSummary(p,{old:{review:{verdict:'READY'}},new:{review:null}}).cleared,false)});
test('empty requirements and absent releases do not clear',()=>{assert.equal(gateSummary({config:{sdks:[]},latest:{}},{}).cleared,false);assert.equal(releaseStatus(null),'AWAITING RELEASE')});

test('accepted execution error stays pending during the appeal window',()=>assert.equal(txState({statusName:'ACCEPTED',txExecutionResultName:'FINISHED_WITH_ERROR'}),'pending'));
test('rotation timeouts are processing, not final failure',()=>assert.equal(txState({statusName:'LEADER_TIMEOUT'}),'pending'));
