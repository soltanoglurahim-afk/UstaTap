// @vitest-environment node
// Runs the real migration in an in-memory Postgres and checks who can see and do what.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS = path.resolve(__dirname, "../migrations");

// The parts of Supabase the migration relies on, including its open default privileges.
const SUPABASE_STUB = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create schema storage;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique, email_confirmed_at timestamptz, raw_user_meta_data jsonb,
    created_at timestamptz default now()
  );
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema auth, storage to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

const db = new PGlite();
type Row = Record<string, unknown>;

async function as(user: string | null, sql: string, params: unknown[] = []): Promise<Row[]> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return (await tx.query<Row>(sql, params)).rows;
  });
}

async function signUp(meta: Row | null, email: string): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, email_confirmed_at, raw_user_meta_data) values ($1, now(), $2) returning id",
    [email, meta],
  );
  return rows[0]!.id;
}

const one = async (user: string | null, sql: string, params: unknown[] = []) =>
  Object.values((await as(user, sql, params))[0] ?? {})[0];

const createRequest = (user: string, area = "Santexnika", images: string[] = []) =>
  one(
    user,
    `select create_request(
      (select id from areas where name = $1), (select id from districts where name = 'Yasamal'),
      'Kranın altından su damcılayır', 'Təcili', '+994 50 111 22 33', $2)`,
    [area, images],
  ) as Promise<string>;

const respond = (user: string, request: string) =>
  one(user, "select submit_response($1, 40, 60, 'Bu gün', '18:00', 'Salam')", [
    request,
  ]) as Promise<string>;

const saveProfile = (user: string, areas: string[], districts: string[]) =>
  as(
    user,
    `select save_master_profile('Salam', true,
      array(select id from areas where name = any ($1)),
      array(select id from districts where name = any ($2)))`,
    [areas, districts],
  );

let resident: string, neighbour: string, master: string, rival: string, pending: string;
let electrician: string, admin: string;

beforeAll(async () => {
  await db.exec(SUPABASE_STUB);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
  const person = (role: string, full_name: string, phone: string) => ({
    role,
    full_name,
    phone,
    district_id: 1,
  });
  resident = await signUp(person("sakin", "Nərmin Əliyeva", "+994 50 111 22 33"), "r1@example.com");
  neighbour = await signUp(person("sakin", "Tural Həsənov", "+994501112234"), "r2@example.com");
  master = await signUp(person("usta", "Əli Məmmədov", "+994551112233"), "m1@example.com");
  rival = await signUp(person("usta", "Rauf Hüseynov", "+994551112234"), "m2@example.com");
  pending = await signUp(person("usta", "Kamran Qasımov", "+994551112235"), "m3@example.com");
  electrician = await signUp(person("usta", "Samir Quliyev", "+994551112236"), "m4@example.com");
  admin = await signUp(null, "a1@example.com");
  await db.query("insert into user_roles (user_id, role) values ($1, 'super_admin')", [admin]);

  for (const id of [master, rival, pending]) await saveProfile(id, ["Santexnika"], ["Yasamal"]);
  await saveProfile(electrician, ["Elektrik"], ["Yasamal"]);
  for (const id of [master, rival, electrician]) {
    await as(admin, "select decide_master($1, 'approved')", [id]);
  }
}, 60_000);

describe("roles", () => {
  it("come from the form but can never be admin", async () => {
    expect(await one(resident, "select phone from private_details")).toBe("+994501112233");
    expect(await one(resident, "select has_role($1, 'sakin')", [resident])).toBe(true);
    for (const role of ["admin", "super_admin"]) {
      const id = await signUp({ role, full_name: "X Y" }, `${role}@example.com`);
      expect(await as(id, "select * from user_roles")).toEqual([]);
    }
  });

  it("cover every table with row level security", async () => {
    const { rows } = await db.query(
      `select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ('public', 'private') and relkind = 'r' and not relrowsecurity`,
    );
    expect(rows).toEqual([]);
  });

  it("are handed out by a super_admin only", async () => {
    const helper = await signUp(null, "a2@example.com");
    await expect(as(resident, "select grant_admin('r1@example.com')")).rejects.toThrow(/super/);
    await as(admin, "select grant_admin('A2@example.com')");
    expect(await as(helper, "select email from list_admins()")).toHaveLength(2);
    await expect(as(helper, "select grant_admin('r1@example.com')")).rejects.toThrow(/super/);
    await expect(as(helper, "select revoke_admin($1)", [admin])).rejects.toThrow(/super/);
    await expect(as(admin, "select revoke_admin($1)", [admin])).rejects.toThrow(/tapılmadı/);
    await as(admin, "select revoke_admin($1)", [helper]);
    await expect(as(helper, "select * from list_admins()")).rejects.toThrow(/admin/);
    expect(await as(helper, "select user_id from private_details")).toEqual([]);
  });

  it("let people change only their own phone", async () => {
    await as(neighbour, "update private_details set phone = '+994509998877'");
    expect(await one(neighbour, "select phone from private_details")).toBe("+994509998877");
    expect(await one(resident, "select phone from private_details")).toBe("+994501112233");
  });
});

describe("what visitors can see", () => {
  it("shows approved masters only, without phones or residents", async () => {
    const names = (await as(null, "select full_name from profiles")).map((row) => row["full_name"]);
    expect(names.sort()).toEqual(["Rauf Hüseynov", "Samir Quliyev", "Əli Məmmədov"].sort());
    for (const table of [
      "private_details",
      "requests",
      "responses",
      "request_contacts",
      "user_roles",
    ]) {
      await expect(as(null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
  });

  it("does not let a user read someone else's private details", async () => {
    const rows = await as(resident, "select user_id from private_details");
    expect(rows).toEqual([{ user_id: resident }]);
  });
});

describe("e-mail list", () => {
  it("follows sign-ups and is readable by admins only", async () => {
    const id = await signUp(null, "Test.User@Gmail.com");
    const row = async () =>
      (await as(admin, "select email, is_gmail from email_accounts where user_id = $1", [id]))[0];
    expect(await row()).toEqual({ email: "Test.User@Gmail.com", is_gmail: true });

    await db.query("update auth.users set email = 'gmail.com@example.com' where id = $1", [id]);
    expect(await row()).toEqual({ email: "gmail.com@example.com", is_gmail: false });

    expect(await as(id, "select * from email_accounts")).toEqual([]);
    expect(await as(resident, "select * from email_accounts")).toEqual([]);
    await expect(as(null, "select * from email_accounts")).rejects.toThrow(/permission denied/);
    await expect(as(admin, "delete from email_accounts")).rejects.toThrow(/permission denied/);

    await db.query("delete from auth.users where id = $1", [id]);
    expect(await row()).toBeUndefined();
  });
});

describe("direct writes are refused", () => {
  it.each([
    "update master_profiles set status = 'approved'",
    "update user_roles set role = 'admin'",
    "insert into user_roles (user_id, role) values (auth.uid(), 'admin')",
    "update requests set status = 'completed'",
    "insert into notifications (user_id, kind) values (auth.uid(), 'new_review')",
    "update reviews set rating = 5",
    "select private.expire_requests()",
  ])("%s", async (sql) => {
    await expect(as(pending, sql)).rejects.toThrow(/permission denied/);
  });

  it("only an admin edits the lists or decides on masters", async () => {
    await expect(as(resident, "insert into areas (name) values ('Dülgər')")).rejects.toThrow();
    await expect(as(pending, "select decide_master($1, 'approved')", [pending])).rejects.toThrow(
      /admin/,
    );
    await as(admin, "insert into areas (name) values ('Dülgər')");
    await expect(as(admin, "insert into areas (name) values ('dülgər')")).rejects.toThrow();
  });
});

describe("request flow", () => {
  it("runs from request to review and opens phones only after selection", async () => {
    const image = `${resident}/kran.jpg`;
    const request = await createRequest(resident, "Santexnika", [image]);
    const seen = async (user: string) =>
      (await as(user, "select id from requests where id = $1", [request])).length;

    expect(await one(resident, "select matched_count from requests where id = $1", [request])).toBe(
      2,
    );
    expect(await seen(master)).toBe(1);
    expect(await seen(admin)).toBe(1);
    for (const outsider of [neighbour, pending, electrician]) expect(await seen(outsider)).toBe(0);
    await expect(respond(pending, request)).rejects.toThrow();
    await expect(respond(electrician, request)).rejects.toThrow();

    const response = await respond(master, request);
    await respond(rival, request);
    await expect(respond(master, request)).rejects.toThrow();
    expect(await as(rival, "select master_id from responses")).toEqual([{ master_id: rival }]);
    expect(await as(resident, "select id from responses")).toHaveLength(2);

    const contact = (user: string) => as(user, "select * from get_request_contact($1)", [request]);
    expect(await contact(master)).toEqual([]);
    expect(await as(master, "select * from request_contacts")).toEqual([]);

    await expect(as(neighbour, "select select_master($1)", [response])).rejects.toThrow();
    await as(resident, "select select_master($1)", [response]);
    await expect(as(resident, "select select_master($1)", [response])).rejects.toThrow();
    expect(await contact(master)).toEqual([
      { full_name: "Nərmin Əliyeva", phone: "+994501112233" },
    ]);
    expect(await contact(resident)).toEqual([
      { full_name: "Əli Məmmədov", phone: "+994551112233" },
    ]);
    expect(await contact(rival)).toEqual([]);

    const review = "select submit_review($1, 5, 'Vaxtında gəldi')";
    await expect(as(resident, review, [request])).rejects.toThrow();
    await as(resident, "select complete_request($1)", [request]);
    await expect(as(neighbour, review, [request])).rejects.toThrow();
    const reviewId = await one(resident, review, [request]);
    await expect(as(resident, review, [request])).rejects.toThrow();
    expect(await as(null, "select author_label, rating from reviews")).toEqual([
      { author_label: "Nərmin Ə.", rating: 5 },
    ]);
    expect(await one(null, "select review_count from master_ratings")).toBe(1);

    await expect(as(rival, "select report_review($1, 'Saxta rəy')", [reviewId])).rejects.toThrow();
    await as(master, "select reply_to_review($1, 'Təşəkkür edirəm!')", [reviewId]);
    await as(master, "select report_review($1, 'Saxta rəy')", [reviewId]);
    await as(admin, "select resolve_complaint((select id from complaints), 'hidden')");
    expect(await as(null, "select id from reviews")).toEqual([]);
    expect(await as(null, "select * from master_ratings")).toEqual([]);
  });

  it("sends a 'Bilmirəm' request to every approved master in the district", async () => {
    const request = await createRequest(neighbour, "Bilmirəm");
    expect(
      await one(neighbour, "select matched_count from requests where id = $1", [request]),
    ).toBe(3);
    await as(neighbour, "select cancel_request($1)", [request]);
    await expect(respond(electrician, request)).rejects.toThrow();
  });

  it("closes the phone again when a selected request is cancelled", async () => {
    const request = await createRequest(neighbour);
    await as(neighbour, "select select_master($1)", [await respond(master, request)]);
    await as(neighbour, "select cancel_request($1)", [request]);
    expect(await as(master, "select * from get_request_contact($1)", [request])).toEqual([]);
  });

  it("hides expired requests and marks them", async () => {
    const request = await createRequest(neighbour);
    await db.query("update requests set expires_at = now() where id = $1", [request]);
    expect(await as(master, "select id from requests where id = $1", [request])).toEqual([]);
    await expect(respond(master, request)).rejects.toThrow();
    await db.exec("select private.expire_requests()");
    expect(await one(neighbour, "select status from requests where id = $1", [request])).toBe(
      "expired",
    );
  });

  it("limits open requests and refuses masters, guests and foreign images", async () => {
    await expect(createRequest(master)).rejects.toThrow(/sakin/);
    await expect(createRequest(neighbour, "Santexnika", [`${resident}/x.jpg`])).rejects.toThrow();
    for (let index = 0; index < 5; index += 1) await createRequest(neighbour);
    await expect(createRequest(neighbour)).rejects.toThrow(/5 açıq/);
  });
});

describe("master profile", () => {
  it("needs a specific area and returns a rejected master to the queue", async () => {
    await expect(saveProfile(pending, ["Ümumi təmir"], ["Yasamal"])).rejects.toThrow(/konkret/);
    await as(admin, "select decide_master($1, 'rejected', 'Digər', 'Şəkil əlavə edin')", [pending]);
    expect(await one(pending, "select note from master_decisions")).toBe("Şəkil əlavə edin");
    await saveProfile(pending, ["Santexnika", "Ümumi təmir"], ["Yasamal"]);
    expect(
      await one(pending, "select status from master_profiles where user_id = $1", [pending]),
    ).toBe("pending");
  });
});

describe("notifications", () => {
  it("are private and can only be marked as read", async () => {
    expect(
      await as(neighbour, "select id from notifications where user_id <> $1", [neighbour]),
    ).toEqual([]);
    await as(master, "update notifications set read_at = now()");
    const { rows } = await db.query<{ count: number }>(
      "select count(*)::int as count from notifications where read_at is not null and user_id <> $1",
      [master],
    );
    expect(rows[0]!.count).toBe(0);
  });
});

describe("image storage", () => {
  it("allows uploads to one's own folder and shows request images to matching masters", async () => {
    const upload = (user: string, name: string) =>
      as(user, "insert into storage.objects values ('request-images', $1)", [name]);
    await upload(resident, `${resident}/kran.jpg`);
    await expect(upload(neighbour, `${resident}/foreign.jpg`)).rejects.toThrow();
    const visible = async (user: string) =>
      (await as(user, "select name from storage.objects")).length;
    expect(await visible(resident)).toBe(1);
    expect(await visible(master)).toBe(1);
    expect(await visible(admin)).toBe(1);
    expect(await visible(neighbour)).toBe(0);
    expect(await visible(electrician)).toBe(0);
  });
});

describe("AI quota", () => {
  it("allows 20 calls a day per person", async () => {
    for (let index = 0; index < 20; index += 1) {
      expect(await one(resident, "select consume_ai_quota()")).toBe(true);
    }
    expect(await one(resident, "select consume_ai_quota()")).toBe(false);
    expect(await one(neighbour, "select consume_ai_quota()")).toBe(true);
    await expect(as(null, "select consume_ai_quota()")).rejects.toThrow(/permission denied/);
  });
});
