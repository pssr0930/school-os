const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fx = require('./receipt-fixture.cjs');
const { parentMobile, settlement } = require('../dist/services/receiptShare');

test('parent contact defaults to India and never uses emergency contacts', () => {
  for (const phone of ['98765 43210', '09876543210', '919876543210', '+91 (98765) 43210', '00919876543210']) {
    assert.equal(parentMobile({father_phone: phone}), '+919876543210');
  }
  assert.equal(parentMobile({fatherPhone: 'wrong', motherPhone: '+14155550123'}), '+14155550123');
  assert.equal(parentMobile({guardian_phone:'9876543210'}), '+919876543210');
  for (const phone of [null, '', '123', '1234567890', '+9109876543210', '9876543210 ext 5']) {
    assert.equal(parentMobile({ fatherPhone: phone, emergency_contact_phone: '9876543210' }), '');
  }
});

test('only confirmed ledger entries qualify as verified online payments', () => {
  assert.equal(settlement({payment_method:'UPI'}), 'manual');
  assert.equal(settlement({payment_method:'online', transaction_reference:'reference'}), 'unconfirmed');
  assert.equal(settlement({payment_method:'online', verified:true, status:'reversed'}), 'unconfirmed');
  assert.equal(settlement({payment_method:'online', status:'captured'}), 'verified');
  const gateway = { payment_method: 'UPI', idempotency_key: 'verified-online:test:charge-123' };
  assert.equal(settlement(gateway), 'verified');
  assert.equal(settlement({...gateway, status:'refunded'}), 'unconfirmed');
});

test('payment, receipt authorization and sharing failures are independent', async t => {
  const server = fx.app.listen(0,'127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server,'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api/payments';
  const request = (path, token = fx.token, body) => fetch(base + path,{
    method: body ? 'POST' : 'GET', body,
    headers: {authorization: 'Bearer ' + token, 'content-type': Buffer.isBuffer(body) ? 'application/pdf' : 'application/json'}
  });
  const record = JSON.stringify({studentId:fx.student.id,amount:900,paymentMethod:'cash',idempotencyKey:crypto.randomUUID()});
  const gatewayKey = 'verified-online:test:charge-123';
  const forged = JSON.stringify({...JSON.parse(record), idempotencyKey:gatewayKey});
  assert.equal((await request('',fx.token,forged)).status,400);
  const first = await request('',fx.token,record);
  assert.equal(first.status,201);
  const { payment } = (await first.json()).data;
  assert.equal((await (await request('',fx.token,record)).json()).data.payment.id,payment.id);
  const receipt = '/' + payment.id + '/receipt';
  const share = receipt + '/share';
  const other = fx.session(crypto.randomUUID());
  const viewer = fx.session(fx.school.id,'staff',['payments.view']);
  const bytes = Buffer.from('invalid');
  assert.equal((await request(receipt,other)).status,404);
  assert.equal((await request(share,other,bytes)).status,404);
  assert.equal((await request(share,viewer,bytes)).status,403);
  assert.equal((await request(share,'',bytes)).status,401);
  assert.equal((await request(share,fx.token,bytes)).status,409);
  assert.equal((await request(receipt+'?verified=1')).status,409);
  const row = fx.tables.payments[0];
  row.idempotency_key = gatewayKey;
  assert.equal((await request(receipt+'?verified=1')).status,200);
  assert.equal((await request(receipt+'?verified=1',other)).status,404);
  delete row.idempotency_key;
  fx.parent.father_phone = '';
  assert.equal((await request(share,fx.token,bytes)).status,422);
  assert.equal(fx.dbStore.payments.length,1);
  assert.equal(fx.tables.payments.length,1);
  assert.equal(fx.fees.balance,23100);
  assert.equal(fx.objects.size,0);
  assert.equal(fx.smsCount(),0);
  fx.parent.father_phone = '9876543210';
  assert.equal((await request('/'+payment.id+'/retry-sms',fx.token,'{}')).status,200);
  assert.equal(fx.smsCount(),1);
});
