import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('GET /api/rooms minCapacity filter', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted or empty', async () => {
    const omitted = await server.api('/api/rooms');
    assert.equal(omitted.status, 200);
    assert.equal(omitted.body.length, 3);

    const empty = await server.api('/api/rooms?minCapacity=');
    assert.equal(empty.status, 200);
    assert.equal(empty.body.length, 3);

    const spaces = await server.api('/api/rooms?minCapacity=%20%20');
    assert.equal(spaces.status, 200);
    assert.equal(spaces.body.length, 3);
  });

  it('filters rooms by capacity >= minCapacity including exact boundary matches', async () => {
    const at6 = await server.api('/api/rooms?minCapacity=6');
    assert.equal(at6.status, 200);
    assert.deepEqual(
      at6.body.map((r) => r.name),
      ['Phòng Sen', 'Phòng Trúc', 'Phòng Mai'],
    );

    const at8 = await server.api('/api/rooms?minCapacity=8');
    assert.equal(at8.status, 200);
    assert.deepEqual(
      at8.body.map((r) => r.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );

    const at10 = await server.api('/api/rooms?minCapacity=10');
    assert.equal(at10.status, 200);
    assert.deepEqual(
      at10.body.map((r) => r.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );

    const at20 = await server.api('/api/rooms?minCapacity=20');
    assert.equal(at20.status, 200);
    assert.deepEqual(
      at20.body.map((r) => r.name),
      ['Phòng Mai'],
    );
  });

  it('returns empty array with 200 when no room has enough capacity', async () => {
    const res = await server.api('/api/rooms?minCapacity=25');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('rejects 0, negative, decimal, non-numeric, and unsafe integer inputs with 400', async () => {
    const invalidInputs = ['0', '-1', '2.5', 'abc', '1e2', '0x10', '+5', '99999999999999999999'];
    for (const value of invalidInputs) {
      const res = await server.api(`/api/rooms?minCapacity=${encodeURIComponent(value)}`);
      assert.equal(res.status, 400, `Expected 400 for minCapacity=${value}`);
      assert.equal(typeof res.body.error, 'string');
      assert.ok(res.body.error.length > 0);
    }
  });

  it('combines date and minCapacity while preserving bookedSlots', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 2);

    const truc = res.body.find((r) => r.name === 'Phòng Trúc');
    const mai = res.body.find((r) => r.name === 'Phòng Mai');
    assert.ok(truc);
    assert.ok(mai);
    assert.deepEqual(truc.bookedSlots, [{startTime: '13:30', endTime: '14:30'}]);
    assert.deepEqual(mai.bookedSlots, []);
  });
});
