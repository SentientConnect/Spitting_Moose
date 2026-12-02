import test from 'node:test'
import assert from 'node:assert/strict'
import { isIntake, question, validateAnswer, reasonOptions, intakeSteps } from '../lib/aura-intake.ts'
const lead = { id:'9b16ed8c-9df8-4e5a-981a-740d466c7cee',reason:'Event supplies',name:'Demo Visitor',details:'December event, 30 guests, meat supplies',email:'demo@example.com',phone:'719-555-0123',consent:true }
test('event and tour ask for appropriate needs after name',()=>{assert.match(question('name'),/first and last name/);assert.match(question('details',reasonOptions[0],'Demo'),/supplies/);assert.match(question('date',reasonOptions[1],'Demo'),/visit/);assert.match(question('email'),/permission/);assert.match(question('phone'),/phone/)})
test('accepts complete event, tour and other inquiry',()=>{for(const reason of reasonOptions)assert.equal(isIntake({...lead,reason}),true)})
test('rejects incomplete, invalid and nonconsenting leads',()=>{for(const patch of [{name:'Demo'},{details:''},{email:'wrong'},{phone:'123'},{consent:false},{id:'invalid'},{reason:'unknown'}]) assert.equal(isIntake({...lead,...patch}),false);assert.notEqual(validateAnswer('name','123 456'),null)})

test('opening matches the requested greeting and each follow-up asks one question',()=>{assert.equal(question('reason'),'Hi there! Welcome to Spitting Moose Ranch. I’m AURA, your ranch concierge. Are you looking for supplies for an upcoming event, interested in scheduling a tour of the ranch, or is there something else I can help you with?');for(const reason of reasonOptions){const steps=intakeSteps(reason);assert.deepEqual(steps.slice(-2),['email','phone']);for(const step of steps.slice(1))assert.equal((question(step,reason,'Demo').match(/\?/g)||[]).length,1)}})
