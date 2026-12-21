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
