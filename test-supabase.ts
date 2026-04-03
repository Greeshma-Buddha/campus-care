import { supabase } from './src/lib/supabase';

async function test() {
    const { data, error } = await supabase.from('ratings').select('*').limit(1);
    console.log(JSON.stringify({ data, error }, null, 2));
}
test();
