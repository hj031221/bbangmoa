-- 2026-12-14 재구축 보충: 새 Supabase 프로젝트는 public 테이블에 anon/authenticated 기본 권한을 주지 않는다.
-- schema.sql 은 예전 부트스트랩의 "grant all ... to anon, authenticated" 를 전제로 쓰였으므로
-- (772줄 주석 참고) 그 전제를 authenticated 에만 되살리고, schema.sql 의 컬럼 단위 제한을 최종 상태 그대로 다시 건다.
-- anon 은 테이블을 직접 읽지 않는다 — 공개 경로는 get_public_stamp 등 security definer RPC 만 쓴다.
-- 여러 번 실행해도 결과가 같다(grant/revoke 는 멱등).

grant select, insert, update, delete
  on saved_bakeries, saved_courses, diary_entries, profiles, friend_requests, diary_likes, diary_comments
  to authenticated;

-- friend_requests: 수락(status)만 수정 가능
revoke update on friend_requests from authenticated;
grant update (status) on friend_requests to authenticated;

-- profiles: 닉네임·아바타·스탬프 대상만 수정 가능 (friend_code / share_code 는 RPC 로만)
revoke update on profiles from authenticated;
grant update (nickname, avatar_url, avatar_version, stamp_target) on profiles to authenticated;

-- diary_entries: 인증 여부·방문 좌표는 create_diary_entry RPC 만 쓴다. 좌표 컬럼은 조회도 막는다.
revoke insert, update on diary_entries from authenticated;
grant insert (user_id, bakery_id, bakery, text) on diary_entries to authenticated;
grant update (text, updated_at) on diary_entries to authenticated;
revoke select on diary_entries from authenticated, anon;
grant select (
  id, user_id, bakery_id, bakery, text, created_at, updated_at, verified, verified_at
) on diary_entries to authenticated;

-- bakery_coords: 서버 전용(schema.sql 과 동일)
revoke all on bakery_coords from anon, authenticated;
