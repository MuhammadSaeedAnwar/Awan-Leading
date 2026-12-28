import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const endpoint = process.env.API_URL;
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(endpoint).hostname));
const client = createClient(endpoint, process.env.ANON_KEY || process.env.PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});
const email = randomUUID() + '@example.com';
const password = randomUUID() + 'aA7!';
const signup = await client.auth.signUp({
  email, password, options: { data: { full_name: 'CI Customer', role: 'admin' } }
});
assert.ifError(signup.error);
assert.ifError((await client.auth.signOut()).error);
const anonymous = await client.from('profiles').select('id');
assert.ok(anonymous.error?.code === '42501' || anonymous.data?.length === 0);
const session = await client.auth.signInWithPassword({ email, password });
assert.ifError(session.error);
const id = session.data.user.id;
const profile = await client.from('profiles').select('id, role').single();
assert.ifError(profile.error);
assert.deepEqual(profile.data, { id, role: 'customer' });
const edit = await client.from('profiles').update({ full_name: 'Updated', role: 'admin' })
  .eq('id', id).select('role, full_name').single();
assert.ifError(edit.error);
assert.deepEqual(edit.data, { role: 'customer', full_name: 'Updated' });
assert.ifError((await client.auth.signOut()).error);
