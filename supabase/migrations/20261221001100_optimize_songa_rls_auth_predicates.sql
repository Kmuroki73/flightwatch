-- Normalize auth.uid() calls in RLS expressions so Postgres evaluates them once per statement.
do $$
declare
  p record;
  v_using text;
  v_check text;
  v_sql text;
begin
  for p in
    select schemaname,tablename,policyname,qual,with_check
    from pg_policies
    where schemaname='public'
      and (coalesce(qual,'') like '%auth.uid()%' or coalesce(with_check,'') like '%auth.uid()%')
  loop
    v_using:=p.qual;
    v_check:=p.with_check;
    if v_using is not null then
      v_using:=replace(v_using,'( SELECT auth.uid() AS uid)','auth.uid()');
      v_using:=replace(v_using,'(select auth.uid())','auth.uid()');
      v_using:=replace(v_using,'auth.uid()','(select auth.uid())');
    end if;
    if v_check is not null then
      v_check:=replace(v_check,'( SELECT auth.uid() AS uid)','auth.uid()');
      v_check:=replace(v_check,'(select auth.uid())','auth.uid()');
      v_check:=replace(v_check,'auth.uid()','(select auth.uid())');
    end if;
    v_sql:=format('alter policy %I on %I.%I',p.policyname,p.schemaname,p.tablename);
    if v_using is not null then v_sql:=v_sql||format(' using (%s)',v_using); end if;
    if v_check is not null then v_sql:=v_sql||format(' with check (%s)',v_check); end if;
    execute v_sql;
  end loop;
end $$;
