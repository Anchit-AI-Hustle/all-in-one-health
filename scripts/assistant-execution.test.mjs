import assert from "node:assert/strict";
import {buildRoutineAction,timeAfter} from "../app/lib/assistantExecution.ts";
assert.equal(timeAfter("06:30",45),"07:15");
assert.equal(timeAfter("00:15",-30),"23:45");
const action=buildRoutineAction("06:30","22:30");
assert.equal(action.type,"save_reminder_schedule");
assert.equal(action.rules.move.time,"07:15");
assert.equal(action.rules.water.time,"08:00");
assert.equal(action.rules.sleep.time,"22:00");
assert.equal(action.rules.medicine.enabled,false,"Medication reminders must never be inferred");
assert.equal(action.rules.bp.enabled,false,"Clinical reminders must never be inferred");
for(const [kind,rule] of Object.entries(action.rules)){assert.match(rule.time,/^([01]\\d|2[0-3]):[0-5]\\d$/,kind+" must have a valid 24-hour time")}
console.log("Assistant execution tests passed: time arithmetic, schedule generation and sensitive reminder defaults.");
