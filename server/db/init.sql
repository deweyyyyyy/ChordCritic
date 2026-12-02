create table users (
  id bigint generated always as identity primary key,
  username text unique not null,
  email text unique not null,
  password_hash text not null,
  display_name text,
  bio text not null default '',
  created_at timestamptz default now()
);

create table friendships (
  user_id bigint not null references users(id) on delete cascade,
  friend_id bigint not null references users(id) on delete cascade,
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table albums (
  id text primary key,
  name text not null,
  artist text not null,
  image_url text,
  release_date text,
  rating_count int not null default 0,
  rating_sum numeric not null default 0
);

create table tracks (
  id text primary key,
  album_id text references albums(id),
  name text not null,
  artist text not null,
  image_url text,
  rating_count int not null default 0,
  rating_sum numeric not null default 0
);

create table reviews (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  item_type text not null check (item_type in ('album', 'track')),
  item_id text not null,
  item_name text not null,
  item_artist text not null,
  item_image_url text,
  rating numeric(3,1) not null check (rating between 0.5 and 5 and rating % 0.5 = 0),
  body text,
  created_at timestamptz default now(),
  unique (user_id, item_type, item_id)
);

create index reviews_created_at_idx on reviews (created_at desc);
create index reviews_item_idx on reviews (item_type, item_id);
create index friendships_user_id_idx on friendships (user_id);
