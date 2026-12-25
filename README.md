# Usta Tap

Bakı sakinlərini təmir ustaları ilə birləşdirən sayt. Məlumat bazası, giriş və şəkillər Supabase-dədir.

## Lokalda işlətmək

Node.js lazımdır. Əvvəlcə `.env.example` faylının surətini `.env` adı ilə yaradın və Supabase layihəsinin ünvanını və publishable açarını yazın. `.env` GitHub-a getmir.

```sh
npm install
npm run dev
```

Sayt http://localhost:8080 ünvanında açılır.

## Yoxlama

```sh
npm test
npm run lint
npm run build
```

## Texnologiyalar

TanStack Start, React, TypeScript, Tailwind CSS, Supabase.

## Supabase

- `supabase/migrations` – bazanın quruluşu və icazələr, ardıcıllıqla tətbiq olunur.
- `supabase/seed.sql` – uydurma test qeydləri.
- `supabase/functions/detect-area` – problemin təsvirinə görə sahəni təklif edir. `OPENAI_API_KEY` sirri Supabase → Edge Functions → Secrets səhifəsinə yazılır, koda yox.
