-- Create a table for public profiles
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  role text default 'user', -- 'admin' or 'user'
  nombre text,
  telefono text, -- Essential for delivery
  direccion text, -- Essential for delivery
  avatar_url text, -- For profile picture
  updated_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for orders (pedidos)
create table pedidos (
  id bigint generated always as identity primary key,
  user_id uuid references profiles(id),
  productos jsonb not null, -- Stores the array of items ordered: [{id, nombre, cantidad, precio}]
  total decimal(10, 2) not null,
  estado text default 'pendiente', -- 'pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'
  direccion_envio text, -- Snapshot of address at time of order
  metodo_pago text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS for orders
alter table pedidos enable row level security;

create policy "Users can view their own orders" on pedidos
  for select using (auth.uid() = user_id);

create policy "Users can insert their own orders" on pedidos
  for insert with check (auth.uid() = user_id);

create policy "Admins can view all orders" on pedidos
  for select using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );
  
create policy "Admins can update orders" on pedidos
  for update using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- Function to handle new user signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, nombre, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'nombre', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Admin Helper: run this manually for your user to become admin
-- update profiles set role = 'admin' where email = 'tu_email@ejemplo.com';
