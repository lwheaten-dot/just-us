// Covered frontend config.
// Fill supabaseUrl + supabaseAnonKey from Supabase Settings -> API.
// The publishable/anon key is public by design; Row Level Security
// protects the data. Never put service_role or DB password here.
// Personal emails are intentionally NOT in this public file; the
// database allowlist is the real gate.
window.JUST_US_CONFIG = {
  supabaseUrl: "https://ntchoevbtkltjxmnzywm.supabase.co",
  supabaseAnonKey: "sb_publishable_qKQpQwOCLYqaQcySfKsJxw_xgV5lb1R",
  vapidPublicKey: "BHWBgUyc4cWa-NkorihYBeI8GiF6VpgvUv-vYoAz7MMXx_mV_XuwiWcrVzNx5mT4N4f7POg7zi6sysyUQAqSUP4"
};
