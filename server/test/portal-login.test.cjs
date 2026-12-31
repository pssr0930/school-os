// Run after the server build with node --test test/portal-login.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

// Never load the application's local database, timers or live API in this test.
const dbStore = {
  schools: [], profiles: [], schoolMembers: [], staffProfiles: [], staffPermissions: [],
  academicYears: [], classes: [], sections: [], feeStructures: [], saveToDisk() {}
};
const hashes = new Map();
const supabaseAdmin = {
  from(table) {
    if (table !== 'portal_credentials') return {
      insert(record) {
        if (table === 'profiles') assert.equal(record.password, undefined);
        return { throwOnError() {} };
      }
    };
    return {
      insert(row) {
        if (hashes.has(row.profile_id)) return { error: 'duplicate' };
        return this.upsert(row);
      },
      upsert(row) {
        hashes.set(row.profile_id, row.password_hash);
        return {};
      },
      select() { return this; },
      eq(key, id) {
        assert.equal(key, 'profile_id');
        return { maybeSingle: () => ({ data: hashes.has(id) ? { password_hash: hashes.get(id) } : null }) };
      }
    };
  }
};
for (const [moduleName, exports] of Object.entries({
  supabase: { supabaseAdmin, dbStore },
  env: { localOnly: false, env: { JWT_SECRET: crypto.randomUUID(), JWT_EXPIRES_IN: '5m' } }
})) {
  const id = require.resolve('../dist/config/' + moduleName);
  require.cache[id] = { id, filename: id, loaded: true, exports };
}
const { AuthService, hashPassword } = require('../dist/services/auth.service');
const { savePortalHash } = require('../dist/services/portalCredentials');

test('admin survives a fresh instance and cannot use a cached password after reset', async () => {
  const password = crypto.randomUUID();
  const next = crypto.randomUUID();
  const { admin } = await AuthService.registerSchool({
    schoolName: 'Test School', schoolCode: 'TEST', adminEmail: 'school-admin',
    adminPassword: password, adminFullName: 'Test Administrator'
  });
  assert.equal(admin.password, undefined);
  assert.match(hashes.get(admin.id), /^scrypt:/);
  const login = pw => AuthService.authenticateUser(' SCHOOL-ADMIN ', pw);
  assert.equal((await login(password)).user.role, 'admin');
  assert.equal(await login(next), null);
  await assert.rejects(savePortalHash(admin.id, hashPassword(next), 'create'));
  assert.equal((await login(password)).user.role, 'admin');
  dbStore.profiles[0].password = hashPassword(password);
  await savePortalHash(admin.id, hashPassword(next), 'reset');
  assert.equal(await login(password), null);
  assert.equal((await login(next)).user.role, 'admin');
  dbStore.schoolMembers[0].status = 'inactive';
  assert.equal(await login(next), null);
  dbStore.schoolMembers[0].status = 'active';
  hashes.clear();
  assert.equal(await login(password), null);
});

test('assigned IDs win over aliases and a shared phone resolves only one valid account', async () => {
  const admin = dbStore.profiles[0];
  const school_id = dbStore.schools[0].id;
  const staff = { id: crypto.randomUUID(), email: 'teacher-login', full_name: admin.email };
  admin.phone = staff.phone = '5550100';
  dbStore.profiles.unshift(staff);
  dbStore.staffProfiles.push({ user_id: staff.id, phone: staff.phone, employeeId: 'EMP100' });
  dbStore.schoolMembers.push({ user_id: staff.id, school_id, role: 'teacher', status: 'active' });
  const adminPassword = crypto.randomUUID();
  const staffPassword = crypto.randomUUID();
  hashes.set(admin.id, hashPassword(adminPassword));
  hashes.set(staff.id, hashPassword(staffPassword));
  const login = AuthService.authenticateUser;
  assert.equal((await login(admin.email, adminPassword)).user.role, 'admin');
  assert.equal(await login(admin.email, staffPassword), null);
  assert.equal((await login(admin.phone, adminPassword)).user.role, 'admin');
  assert.equal((await login(staff.phone, staffPassword)).user.role, 'staff');
  assert.equal((await login('emp100', staffPassword)).user.role, 'staff');
  hashes.set(staff.id, hashPassword(adminPassword));
  assert.equal(await login(admin.phone, adminPassword), null);
});

test('remembered login is a fixed 30-day HttpOnly cookie, scoped by role and invalidated by reset', async t => {
  const express = require('express');
  const jwt = require('jsonwebtoken');
  const app = express();
  app.use(express.json());
  app.use('/api/auth', require('../dist/routes/auth.routes').default);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await require('node:events').once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/api/auth/';
  const admin = dbStore.profiles.find(p => p.email === 'school-admin');
  const password = crypto.randomUUID();
  hashes.set(admin.id, hashPassword(password));
  const signIn = remember => fetch(base + 'login', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: admin.email, password, remember })
  });
  const normal = await signIn(false);
  assert.ok((await normal.json()).token);
  const response = await signIn(true);
  const body = await response.json();
  assert.equal(body.remembered, true);
  assert.equal(body.token, undefined);
  const header = response.headers.get('set-cookie');
  assert.match(header, /Max-Age=2592000/);
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Strict/);
  const cookie = header.split(';')[0];
  const claims = jwt.decode(cookie.split('=')[1]);
  assert.equal(claims.exp - claims.iat, 2592000);
  const headers = { cookie, 'X-Vidyut-Portal': 'admin' };
  const me = () => fetch(base + 'me', { headers });
  assert.equal((await me()).status, 200);
  assert.equal((await fetch(base + 'me', { headers: { cookie } })).status, 401);
  assert.equal((await fetch(base + 'me', { headers: { ...headers, 'X-Vidyut-Portal': 'staff' } })).status, 401);
  const logout = await fetch(base + 'logout', { method: 'POST', headers });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie'), /^vidyut_admin=;.*1970/);
  await savePortalHash(admin.id, hashPassword(crypto.randomUUID()), 'reset');
  assert.equal((await me()).status, 401);
});
