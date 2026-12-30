import { s3Storage } from '@payloadcms/storage-s3'

/*
 * Uploads go to Supabase Storage, which speaks the S3 protocol, when these are set (in
 * .env.production). With none of them set, as in local development, files stay in public/media.
 */
const settings = {
  SUPABASE_ACCESS_KEY_ID: process.env.SUPABASE_ACCESS_KEY_ID,
  SUPABASE_SECRET_ACCESS_KEY: process.env.SUPABASE_SECRET_ACCESS_KEY,
  SUPABASE_STORAGE_ENDPOINT: process.env.SUPABASE_STORAGE_ENDPOINT,
  SUPABASE_REGION: process.env.SUPABASE_REGION,
  SUPABASE_BUCKET: process.env.SUPABASE_BUCKET,
}

const missing = Object.entries(settings)
  .filter(([, value]) => !value)
  .map(([name]) => name)

// Stop rather than fall back, or a server would quietly keep its uploads on its own disk
if (missing.length > 0 && missing.length < Object.keys(settings).length) {
  throw new Error(`Supabase storage is only partly set up. Missing: ${missing.join(', ')}`)
}

export const storage = s3Storage({
  enabled: missing.length === 0,
  collections: { media: true },
  bucket: settings.SUPABASE_BUCKET || '',
  config: {
    endpoint: settings.SUPABASE_STORAGE_ENDPOINT,
    region: settings.SUPABASE_REGION,
    // Supabase takes the bucket in the path, not in the host name
    forcePathStyle: true,
    credentials: {
      accessKeyId: settings.SUPABASE_ACCESS_KEY_ID || '',
      secretAccessKey: settings.SUPABASE_SECRET_ACCESS_KEY || '',
    },
  },
})
