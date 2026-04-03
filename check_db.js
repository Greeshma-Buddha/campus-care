import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ewvpandlvuaymgxpimzo.supabase.co';
const supabaseKey = 'sb_publishable_I0bPPlJ_Iu82iopaHKqiFg_e840NB2Y';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data, error } = await supabase.from('profiles').select('*').limit(1);
  console.log('Data:', data);
  console.log('Error:', error);
}

check();
