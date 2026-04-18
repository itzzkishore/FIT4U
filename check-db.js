const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val.length > 0) env[key.trim()] = val.join('=').trim();
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function check() {
    console.log("CHATS SCHEMA INVESTIGATION");
    
    // 1. Get a real user ID
    const { data: profile } = await supabase.from('user_profiles').select('user_id').limit(1).single();
    if (!profile) {
        console.log("No profile found - manually checking users table");
        const { data: users } = await supabase.from('users').select('id').limit(1).single();
        if (!users) {
            console.error("CRITICAL: No users found in database at all.");
            return;
        }
        profile = { user_id: users.id };
    }
    
    const userId = profile.user_id;
    console.log("Targeting User ID:", userId);

    // 2. Perform a test insert with clear feedback
    const testUuid = '00000000-0000-0000-0000-' + Date.now().toString().padEnd(12, '0').slice(-12);
    console.log("Attempting Insert with ID:", testUuid);
    
    const { error } = await supabase.from('chats').insert({
        id: testUuid,
        user_id: userId,
        title: 'Diagnostic Chat'
    });

    if (error) {
        console.log("FAILED INSERT");
        console.log("ERROR CODE:", error.code);
        console.log("ERROR MESSAGE:", error.message);
    } else {
        console.log("SUCCESSFULLY SAVED TEST CHAT!");
    }
}

check();
