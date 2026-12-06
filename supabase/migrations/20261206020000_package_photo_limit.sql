begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('atlas-package-photos', 'atlas-package-photos', false, 307200, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit;

commit;
