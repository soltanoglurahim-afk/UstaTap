-- Invented test records. Nobody here is real: the e-mails are on example.com, the phone numbers
-- use a prefix that no operator has, and the accounts have no password, so nobody can sign in.
-- The records are made with the app's own functions, so they obey the same rules.
-- The image rows have no files behind them.
do $seed$
declare
  r1 constant uuid := '00000000-0000-4000-8000-0000000000a1';
  r2 constant uuid := '00000000-0000-4000-8000-0000000000a2';
  r3 constant uuid := '00000000-0000-4000-8000-0000000000a3';
  m1 constant uuid := '00000000-0000-4000-8000-0000000000b1';
  m2 constant uuid := '00000000-0000-4000-8000-0000000000b2';
  m3 constant uuid := '00000000-0000-4000-8000-0000000000b3';
  m4 constant uuid := '00000000-0000-4000-8000-0000000000b4';
  santexnika bigint := (select id from public.areas where name = 'Santexnika');
  elektrik bigint := (select id from public.areas where name = 'Elektrik');
  kafel bigint := (select id from public.areas where name = 'Kafel-metlax');
  malyar bigint := (select id from public.areas where name = 'Malyar');
  yasamal bigint := (select id from public.districts where name = 'Yasamal');
  nesimi bigint := (select id from public.districts where name = 'Nəsimi');
  xetai bigint := (select id from public.districts where name = 'Xətai');
  v_job record;
  v_request uuid;
  v_response uuid;
  v_review uuid;
  v_complaint uuid;
begin
  if exists (select 1 from auth.users where id = r1) then
    raise notice 'Test records are already there.';
    return;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  )
  select '00000000-0000-0000-0000-000000000000', p.id, 'authenticated', 'authenticated',
         p.email, '', now(), '{"provider":"email","providers":["email"]}',
         jsonb_build_object('role', p.role, 'full_name', p.name, 'phone', p.phone,
                            'district_id', p.district),
         now(), now(), '', '', '', ''
  from (values
    (r1, 'sakin1@example.com', 'sakin', 'Aysel Testova', '+994000000001', yasamal),
    (r2, 'sakin2@example.com', 'sakin', 'Orxan Testli', '+994000000002', nesimi),
    (r3, 'sakin3@example.com', 'sakin', 'Lalə Testova', '+994000000003', yasamal),
    (m1, 'usta1@example.com', 'usta', 'Murad Testov', '+994000000011', yasamal),
    (m2, 'usta2@example.com', 'usta', 'Samir Testli', '+994000000012', yasamal),
    (m3, 'usta3@example.com', 'usta', 'Elçin Testov', '+994000000013', nesimi),
    (m4, 'usta4@example.com', 'usta', 'Tural Testli', '+994000000014', xetai)
  ) as p (id, email, role, name, phone, district);

  -- Masters fill in their profiles.
  perform set_config('request.jwt.claims', json_build_object('sub', m1)::text, true);
  perform public.save_master_profile('Kran, boru və sifon işləri. Test profili.', true,
    array[santexnika], array[yasamal]);
  perform set_config('request.jwt.claims', json_build_object('sub', m2)::text, true);
  perform public.save_master_profile('Santexnika və elektrik işləri. Test profili.', false,
    array[santexnika, elektrik], array[yasamal, nesimi]);
  perform set_config('request.jwt.claims', json_build_object('sub', m3)::text, true);
  perform public.save_master_profile('Divar və tavan rənglənməsi. Test profili.', false,
    array[malyar], array[nesimi]);
  perform set_config('request.jwt.claims', json_build_object('sub', m4)::text, true);
  perform public.save_master_profile('Kafel və metlax döşəyirəm. Test profili.', false,
    array[kafel], array[xetai]);
  insert into public.master_work_images (master_id, path) values
    (m1, m1 || '/test-1.jpg'), (m2, m2 || '/test-1.jpg'), (m3, m3 || '/test-1.jpg');

  -- Admin rights exist only until the end of this block; nobody else sees them.
  insert into public.user_roles (user_id, role) values (r1, 'admin');
  perform set_config('request.jwt.claims', json_build_object('sub', r1)::text, true);
  perform public.decide_master(m1, 'approved');
  perform public.decide_master(m2, 'approved');
  perform public.decide_master(m3, 'approved');

  -- Three finished jobs with a review and a complaint about it.
  for v_job in
    select * from (values
      (r2, m2, elektrik, nesimi, 'Otaqda rozetka işləmir, dəyişmək lazımdır.', 4,
       'Vaxtında gəldi, işini yaxşı gördü.', 'Digər', 'kept', 12),
      (r2, m3, malyar, nesimi, 'Bir otağın divarları rənglənməlidir.', 1,
       'Pis söz yazılmış test rəyi.', 'Təhqir və ya kobud dil', 'hidden', 9),
      (r3, m1, santexnika, yasamal, 'Mətbəxdə sifon su buraxır, təmir lazımdır.', 5,
       'Çox səliqəli işlədi, tövsiyə edirəm.', 'Saxta rəy', null, 6)
    ) as t (resident, master, area, district, description, rating, body, reason, decision, days)
  loop
    perform set_config('request.jwt.claims', json_build_object('sub', v_job.resident)::text, true);
    v_request := public.create_request(v_job.area, v_job.district, v_job.description, 'Bu həftə',
      '+994000000099', array[v_job.resident || '/test-' || v_job.days || '.jpg']);
    perform set_config('request.jwt.claims', json_build_object('sub', v_job.master)::text, true);
    v_response := public.submit_response(v_request, 30, 50, 'Sabah', '11:00',
      'Salam! Sabah gəlib baxa bilərəm.');
    perform set_config('request.jwt.claims', json_build_object('sub', v_job.resident)::text, true);
    perform public.select_master(v_response);
    perform public.complete_request(v_request);
    v_review := public.submit_review(v_request, v_job.rating, v_job.body);
    perform set_config('request.jwt.claims', json_build_object('sub', v_job.master)::text, true);
    perform public.reply_to_review(v_review, 'Rəyiniz üçün təşəkkür edirəm.');
    perform public.report_review(v_review, v_job.reason, 'Test şikayəti.');
    if v_job.decision is not null then
      select id into v_complaint from public.complaints where review_id = v_review;
      perform set_config('request.jwt.claims', json_build_object('sub', r1)::text, true);
      perform public.resolve_complaint(v_complaint, v_job.decision::public.complaint_status);
    end if;
    update public.requests set created_at = now() - make_interval(days => v_job.days),
      expires_at = now() - make_interval(days => v_job.days - 7) where id = v_request;
    update public.responses set created_at = now() - make_interval(days => v_job.days)
      where id = v_response;
    update public.reviews set created_at = now() - make_interval(days => v_job.days - 2)
      where id = v_review;
  end loop;

  -- One open request with two offers to compare.
  perform set_config('request.jwt.claims', json_build_object('sub', r1)::text, true);
  v_request := public.create_request(santexnika, yasamal,
    'Mətbəxdə kranın altından su sızır.', 'Təcili', '+994000000099');
  perform set_config('request.jwt.claims', json_build_object('sub', m1)::text, true);
  perform public.submit_response(v_request, 40, 60, 'Bu gün', '18:00',
    'Salam! Hissəni özümlə gətirərəm.');
  perform set_config('request.jwt.claims', json_build_object('sub', m2)::text, true);
  perform public.submit_response(v_request, 35, 70, 'Sabah', '10:30', 'Salam! Sabah boşam.');

  delete from public.user_roles where user_id = r1 and role = 'admin';
  insert into private.ai_usage (user_id, calls) values (r1, 2), (r2, 1), (r3, 1);
  perform set_config('request.jwt.claims', '', true);
end;
$seed$;