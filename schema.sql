-- Run once in Supabase > SQL Editor (new project recommended).
create table staff(user_id uuid primary key references auth.users);
create table products(id uuid primary key default gen_random_uuid(),name text not null,sku text not null unique,hsn text,gst numeric not null default 18 check(gst>=0),
 mrp bigint not null check(mrp>=0),price bigint not null check(price>0),stock int not null default 0 check(stock>=0),min_stock int not null default 0);
create table customers(id uuid primary key default gen_random_uuid(),name text not null,mobile text not null unique,vehicle text);
create table docs(id uuid primary key default gen_random_uuid(),request_id uuid not null unique,kind text not null check(kind in('invoice','estimate')),no text not null unique,
 customer_id uuid references customers,name text,mobile text,vehicle text,items jsonb not null,total bigint not null,paid bigint not null,mode text,
 source_id uuid unique references docs,created_by uuid default auth.uid(),created_at timestamptz not null default now());
create table ledger(id bigint generated always as identity primary key,request_id uuid not null unique,customer_id uuid not null references customers,doc_id uuid references docs,
 amount bigint not null,created_by uuid default auth.uid(),created_at timestamptz not null default now());
create table stock_movements(id bigint generated always as identity primary key,product_id uuid not null references products,qty int not null,reason text,created_at timestamptz default now());
create table counters(kind text primary key,n int not null);
insert into counters values('invoice',0),('estimate',0);

create function is_staff() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from staff where user_id=auth.uid())$$;
do $$declare t text;begin foreach t in array array['staff','products','customers','docs','ledger','stock_movements','counters'] loop
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from anon,authenticated',t);
 execute format('grant select on %I to authenticated',t);
 execute format('create policy r on %I for select to authenticated using(is_staff())',t);
end loop;end$$;
grant insert(name,sku,hsn,gst,mrp,price,min_stock),update(name,sku,hsn,gst,mrp,price,min_stock) on products to authenticated;
create policy i on products for insert to authenticated with check(is_staff());
create policy u on products for update to authenticated using(is_staff());
create view balances with(security_invoker=true) as
 select c.*,coalesce(sum(l.amount),0)::bigint balance from customers c left join ledger l on l.customer_id=c.id group by c.id;
grant select on balances to authenticated;

create function save_doc(p_request uuid,p_kind text,p_name text,p_mobile text,p_vehicle text,p_items jsonb,p_paid bigint,p_mode text,p_source uuid default null)
returns docs language plpgsql security definer set search_path=public as $$
declare d docs;pr products;i jsonb;lines jsonb:='[]';tot bigint:=0;qn int;dis bigint;cid uuid;num int;
begin
 if not is_staff() then raise exception 'Not allowed';end if;
 select * into d from docs where request_id=p_request;if found then return d;end if;
 if p_kind not in('invoice','estimate') or jsonb_array_length(p_items)=0 then raise exception 'Invalid bill';end if;
 if p_source is not null and not exists(select 1 from docs where id=p_source and kind='estimate') then raise exception 'Invalid estimate';end if;
 for i in select value from jsonb_array_elements(p_items) order by value->>'id' loop
  select * into pr from products where id=(i->>'id')::uuid for update;
  qn:=(i->>'qty')::int;dis:=coalesce((i->>'discount')::bigint,0);
  if pr.id is null or qn is null or qn<=0 or dis<0 or dis>qn*pr.price then raise exception 'Invalid item';end if;
  if p_kind='invoice' then
   if pr.stock<qn then raise exception 'Not enough stock: %',pr.name;end if;
   update products set stock=stock-qn where id=pr.id;
   insert into stock_movements(product_id,qty,reason) values(pr.id,-qn,'sale');
  end if;
  tot:=tot+qn*pr.price-dis;
  lines:=lines||jsonb_build_object('id',pr.id,'name',pr.name,'hsn',pr.hsn,'gst',pr.gst,'mrp',pr.mrp,'price',pr.price,'qty',qn,'discount',dis);
 end loop;
 if p_kind='estimate' then p_paid:=0;end if;
 if p_paid is null or p_paid<0 or p_paid>tot then raise exception 'Received amount must be between 0 and the total';end if;
 if coalesce(p_mobile,'')<>'' then
  if p_mobile!~'^[0-9]{10}$' then raise exception 'Mobile must be 10 digits';end if;
  insert into customers(name,mobile,vehicle) values(coalesce(nullif(p_name,''),p_mobile),p_mobile,p_vehicle)
  on conflict(mobile) do update set vehicle=coalesce(nullif(excluded.vehicle,''),customers.vehicle) returning id into cid;
 end if;
 if p_kind='invoice' and tot>p_paid and cid is null then raise exception 'Mobile number is required for credit';end if;
 update counters set n=n+1 where kind=p_kind returning n into num;
 insert into docs(request_id,kind,no,customer_id,name,mobile,vehicle,items,total,paid,mode,source_id)
 values(p_request,p_kind,case p_kind when 'invoice' then 'NM-' else 'EST-' end||lpad(num::text,greatest(5,length(num::text)),'0'),cid,p_name,p_mobile,p_vehicle,lines,tot,p_paid,p_mode,p_source) returning * into d;
 if p_kind='invoice' and tot>p_paid then insert into ledger(request_id,customer_id,doc_id,amount) values(p_request,cid,d.id,tot-p_paid);end if;
 return d;
end$$;

create function receive_payment(p_request uuid,p_customer uuid,p_amount bigint) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_staff() then raise exception 'Not allowed';end if;
 perform 1 from customers where id=p_customer for update;
 if exists(select 1 from ledger where request_id=p_request) then return;end if;
 if p_amount is null or p_amount<=0 or p_amount>(select coalesce(sum(amount),0) from ledger where customer_id=p_customer) then raise exception 'Amount is more than outstanding';end if;
 insert into ledger(request_id,customer_id,amount) values(p_request,p_customer,-p_amount);
end$$;

create function add_stock(p_product uuid,p_qty int) returns void language plpgsql security definer set search_path=public as $$
begin
 if not is_staff() then raise exception 'Not allowed';end if;
 update products set stock=stock+p_qty where id=p_product;
 insert into stock_movements(product_id,qty,reason) values(p_product,p_qty,'manual');
end$$;
revoke execute on function save_doc,receive_payment,add_stock from public,anon;
grant execute on function save_doc,receive_payment,add_stock to authenticated;
