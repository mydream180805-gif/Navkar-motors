alter table docs add column cancelled_at timestamptz, add column cancel_reason text;
create table expenses(id uuid primary key default gen_random_uuid(),note text not null,amount bigint not null check(amount>0),created_at timestamptz not null default now());
create table purchases(id uuid primary key,supplier text not null,product_id uuid not null references products,qty int not null check(qty>0),cost bigint not null check(cost>=0),created_at timestamptz not null default now());
alter table expenses enable row level security;
alter table purchases enable row level security;
revoke all on expenses,purchases from anon,authenticated;
grant select on expenses,purchases to authenticated;
grant insert(id,note,amount) on expenses to authenticated;
create policy r on expenses for select to authenticated using(is_staff());
create policy i on expenses for insert to authenticated with check(is_staff());
create policy r on purchases for select to authenticated using(is_staff());

create function add_purchase(p_id uuid,p_supplier text,p_product uuid,p_qty int,p_cost bigint) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_staff() then raise exception 'Not allowed';end if;
 insert into purchases(id,supplier,product_id,qty,cost) values(p_id,p_supplier,p_product,p_qty,p_cost) on conflict(id) do nothing;
 if not found then return;end if;
 update products set stock=stock+p_qty where id=p_product;
 insert into stock_movements(product_id,qty,reason) values(p_product,p_qty,'purchase');
end$$;

create function cancel_doc(p_doc uuid,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare d docs;i jsonb;
begin
 if not is_staff() then raise exception 'Not allowed';end if;
 select * into d from docs where id=p_doc for update;
 if d.id is null or d.kind<>'invoice' or d.cancelled_at is not null or coalesce(trim(p_reason),'')='' then raise exception 'Cannot cancel';end if;
 for i in select value from jsonb_array_elements(d.items) order by value->>'id' loop
  update products set stock=stock+(i->>'qty')::int where id=(i->>'id')::uuid;
  insert into stock_movements(product_id,qty,reason) values((i->>'id')::uuid,(i->>'qty')::int,'cancel '||d.no);
 end loop;
 if d.total>d.paid then
  perform 1 from customers where id=d.customer_id for update;
  insert into ledger(request_id,customer_id,doc_id,amount) values(gen_random_uuid(),d.customer_id,d.id,d.paid-d.total);
 end if;
 update docs set cancelled_at=now(),cancel_reason=p_reason where id=d.id;
end$$;
revoke execute on function add_purchase,cancel_doc from public,anon;
grant execute on function add_purchase,cancel_doc to authenticated;
