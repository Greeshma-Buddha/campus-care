import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ewvpandlvuaymgxpimzo.supabase.co';
const supabaseAnonKey = 'sb_publishable_I0bPPlJ_Iu82iopaHKqiFg_e840NB2Y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
