import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const FACILITY_PHOTOS_BUCKET = "facility-photos";
const ATTACHMENTS_BUCKET = "attachments";

/**
 * Upload a facility photo (public bucket)
 */
export async function uploadFacilityPhoto(
  file: File,
  facilityId: number
): Promise<string> {
  const ext = file.name.split(".").pop();
  const fileName = `facility-${facilityId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from(FACILITY_PHOTOS_BUCKET)
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw new Error(`Upload gagal: ${error.message}`);

  const { data } = supabase.storage
    .from(FACILITY_PHOTOS_BUCKET)
    .getPublicUrl(fileName);

  return data.publicUrl;
}

const MAX_ATTACHMENT_SIZE = 4 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];

/**
 * Upload dokumen pengajuan (bucket privat).
 * folder (opsional) memisahkan jenis dokumen, misalnya "laporan" atau "persetujuan".
 * Tanpa folder = surat permohonan pemohon (perilaku lama).
 */
export async function uploadAttachment(
  file: File,
  bookingId: number,
  folder?: string
): Promise<{ filePath: string; fileName: string; mimeType: string; fileSize: number }> {
  if (file.size > MAX_ATTACHMENT_SIZE) {
    throw new Error("Ukuran file maksimal 4 MB");
  }
  if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
    throw new Error("Tipe file harus PDF, JPG, atau PNG");
  }

  const ext = file.name.split(".").pop(); 
  const dir = folder ? `booking-${bookingId}/${folder}` : `booking-${bookingId}`;
  const fileName = `${dir}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw new Error(`Upload gagal: ${error.message}`);

  return {
    filePath: fileName,
    fileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
  };
}

/**
 * Get a signed URL for a private attachment
 */
export async function getAttachmentUrl(filePath: string, downloadName?: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(ATTACHMENTS_BUCKET)
    .createSignedUrl(filePath, 60, downloadName? { download: downloadName } : undefined); // 60 seconds

  if (error) throw new Error(`Gagal membuat signed URL: ${error.message}`);
  return data.signedUrl;
}

/**
 * Delete a file from storage
 */
export async function deleteFile(
  bucket: "facility-photos" | "attachments",
  filePath: string
): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([filePath]);
  if (error) throw new Error(`Gagal menghapus file: ${error.message}`);
}
