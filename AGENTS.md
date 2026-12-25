# Usta Tap

- Never commit secret values. Real keys live in Supabase Secrets or Vercel environment variables.
- Do not edit generated files such as `src/routeTree.gen.ts`.

## Project architecture

- TanStack Start file routes, with Supabase (Postgres, Auth, Storage, Edge Functions) as the backend. The browser talks to it only through `src/lib/supabase.ts`; reads live in `src/lib/queries.ts` (react-query) and most writes are database functions called through `useAction`.
- The database enforces every rule: RLS on all tables, roles in `user_roles` checked by `has_role`, and SECURITY DEFINER code only in the `private` schema behind thin wrappers in `public`. Guards and validation in the UI are for convenience, never for security.
- Change the schema only with a new file in `supabase/migrations`; never edit one that has been applied. Regenerate `src/lib/database.types.ts` afterwards. `supabase/tests` runs the migrations locally.
- `AuthProvider` exposes the session, the user role and the admin role; role checks for pages are in pathless guarded layouts. Sign-up can only create `sakin` or `usta`; one account may also be an admin.
- Keep mobile below 768px as a layout layer over the same routes and providers; `MobileLayout` owns role-based navigation while desktop navigation stays in `AppShell`.
- Validation is in `src/lib/request-rules.ts` and types and formatting in `src/lib/usta-data.ts`; both are tested under `src/test/`.
- Use semantic brand tokens from `src/styles.css` for all colors and typography; the uploaded brandbook is the visual source of truth and new one-off color utilities must not be introduced.
