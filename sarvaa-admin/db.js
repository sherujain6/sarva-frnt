const { isSupabaseEnabled } = require("./supabase");

const backend = isSupabaseEnabled ? "./db.supabase" : "./db.local";

module.exports = require(backend);
