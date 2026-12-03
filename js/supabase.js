const adminUserId = "c1efb660-f798-4273-9304-c72e9321aa92";
const supabaseUrl = "https://afcnvkajcqeelldsabsn.supabase.co";
const supabaseKey = "sb_publishable_J7CJa-KqplQSYUjnCTA8_g_HrHqxj_o";

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
);

function lireAlerteSite() {
    return supabaseClient.from("alerte_site").select("*").eq("id", 1).single();
}
