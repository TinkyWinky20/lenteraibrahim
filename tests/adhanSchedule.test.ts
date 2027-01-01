import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarEvents, zonedEpoch } from '../src/services/adhanSchedule';
test('KL and Jakarta are different wall-clock zones', () => {
  assert.equal(zonedEpoch('2027-01-01', '06:00', 'Asia/Kuala_Lumpur'), Date.parse('2026-12-31T22:00:00Z'));
  assert.equal(zonedEpoch('2027-01-01', '06:00', 'Asia/Jakarta'), Date.parse('2026-12-31T23:00:00Z'));
});
test('DST conversion, malformed or nonexistent times', () => {
  assert.equal(zonedEpoch('2027-07-01','06:00','America/New_York'), Date.parse('2027-07-01T10:00:00Z'));
  assert.equal(zonedEpoch('2027-03-14','02:30','America/New_York'), null);
  assert.equal(zonedEpoch('2027-01-01','--:--','Asia/Kuala_Lumpur'), null);
  assert.equal(zonedEpoch('2027-01-01','06:00','Invalid/Zone'), null);
});
test('Five prayers only, exclude sunrise, past and duplicate events', () => {
  const row = { date:{ gregorian:{ date:'01-01-2027' } }, timings:{Fajr:'06:00 (+08)',Sunrise:'07:05',Dhuhr:'13:12',Asr:'16:30',Maghrib:'19:02',Isha:'20:15'} };
  const events = calendarEvents([row,row], 'Asia/Kuala_Lumpur', Date.parse('2027-01-01T00:00:00Z'));
  assert.deepEqual(events.map(e=>e.prayer), ['Dzuhur','Ashar','Maghrib','Isya']);
  assert.equal(events[0].at, Date.parse('2027-01-01T05:12:00Z'));
  assert.deepEqual(calendarEvents([{...row,timings:{...row.timings,Isha:'invalid'}}], 'Asia/Kuala_Lumpur', 0), []);
});
