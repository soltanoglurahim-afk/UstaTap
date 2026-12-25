import { normalizePhone } from "@/lib/auth-data";
import { unwrap } from "@/lib/queries";
import { IMAGE_TYPES } from "@/lib/request-rules";
import { supabase } from "@/lib/supabase";
import type { RequestForm } from "@/lib/usta-data";

type Bucket = "request-images" | "work-images";

async function uploadImages(bucket: Bucket, userId: string, files: File[]): Promise<string[]> {
  const paths: string[] = [];
  try {
    for (const file of files) {
      const path = `${userId}/${crypto.randomUUID()}.${IMAGE_TYPES[file.type] ?? "jpg"}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, file, { contentType: file.type });
      if (error) throw error;
      paths.push(path);
    }
    return paths;
  } catch (error) {
    await removeImages(bucket, paths);
    throw error;
  }
}

async function removeImages(bucket: Bucket, paths: string[]): Promise<void> {
  if (paths.length > 0) await supabase.storage.from(bucket).remove(paths);
}

export async function createRequest(userId: string, form: RequestForm): Promise<string> {
  const paths = await uploadImages("request-images", userId, form.images);
  try {
    return await unwrap(
      supabase.rpc("create_request", {
        p_area_id: form.areaId ?? 0,
        p_district_id: form.districtId ?? 0,
        p_description: form.description,
        p_timing: form.timing,
        p_phone: normalizePhone(form.phone),
        p_image_paths: paths,
      }),
    );
  } catch (error) {
    await removeImages("request-images", paths);
    throw error;
  }
}

export async function addWorkImages(masterId: string, files: File[]): Promise<void> {
  const paths = await uploadImages("work-images", masterId, files);
  try {
    await unwrap(
      supabase
        .from("master_work_images")
        .insert(paths.map((path) => ({ master_id: masterId, path }))),
    );
  } catch (error) {
    await removeImages("work-images", paths);
    throw error;
  }
}

export async function removeWorkImage(image: { id: string; path: string }): Promise<void> {
  await unwrap(supabase.from("master_work_images").delete().eq("id", image.id));
  await removeImages("work-images", [image.path]);
}

export function workImageUrl(path: string): string {
  return supabase.storage.from("work-images").getPublicUrl(path).data.publicUrl;
}

/** Asks the server function which area fits the description. */
export async function suggestArea(description: string): Promise<{ id: number; name: string }> {
  const { data, error } = await supabase.functions.invoke<{ id: number; name: string }>(
    "detect-area",
    { body: { description } },
  );
  if (error || !data) throw error ?? new Error("empty answer");
  return data;
}
