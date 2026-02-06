const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const { supabase, isSupabaseEnabled, storageBucket } = require("./supabase");

const uploadsDir = path.join(__dirname, "public", "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const saveLocalFile = (file, folder) => {
  if (!file) return "";
  const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
  const name = `${folder}-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  const target = path.join(uploadsDir, name);
  fs.writeFileSync(target, file.buffer);
  return `/static/uploads/${name}`;
};

const ensureBucketExists = async () => {
  if (!supabase) return;
  const { data, error } = await supabase.storage.listBuckets();
  if (error) {
    throw error;
  }
  const exists = (data || []).some((bucket) => bucket.name === storageBucket);
  if (!exists) {
    const create = await supabase.storage.createBucket(storageBucket, {
      public: true,
    });
    if (create.error) {
      throw create.error;
    }
  }
};

const uploadToSupabase = async (file, folder) => {
  if (!file) return "";
  if (!supabase) return saveLocalFile(file, folder);

  const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
  const key = `${folder}/${randomUUID()}${ext}`;

  await ensureBucketExists();

  const { error } = await supabase.storage
    .from(storageBucket)
    .upload(key, file.buffer, {
      contentType: file.mimetype || "image/jpeg",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(storageBucket).getPublicUrl(key);
  return data?.publicUrl || "";
};

const uploadImage = async (file, folder = "products") => {
  if (!file) return "";
  if (isSupabaseEnabled) {
    return uploadToSupabase(file, folder);
  }
  return saveLocalFile(file, folder);
};

module.exports = {
  uploadImage,
};
