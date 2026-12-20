const { createClient } = require('@supabase/supabase-js');

// Read credentials from environment
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const testEmail = process.env.TEST_EMAIL;
const testPassword = process.env.TEST_PASSWORD;

if (!supabaseUrl || !supabaseAnonKey || !testEmail || !testPassword) {
  console.error('Missing environment variables');
  process.exit(1);
}

console.log('Testing Supabase sign-in...');
console.log('URL:', supabaseUrl.substring(0, 30) + '...');

const supa = createClient(supabaseUrl, supabaseAnonKey);

async function testSignIn() {
  // Try sign in with password
  console.log('Attempting sign in for:', testEmail);
  const { data, error } = await supa.auth.signInWithPassword({
    email: testEmail,
    password: testPassword
  });

  if (error) {
    console.error('Sign in error:', error.message);
    return;
  }

  console.log('Sign in successful!');
  console.log('Session data:', data.session ? 'has session' : 'no session');
  console.log('User:', data.user ? data.user.email : 'no user');

  // Get the session
  const { data: sessionData, error: sessionError } = await supa.auth.getSession();
  if (sessionError) {
    console.error('Get session error:', sessionError.message);
  } else {
    console.log('Got session:', sessionData.session ? 'has session' : 'no session');
  }
}

testSignIn().catch(err => {
  console.error('Unexpected error:', err);
});