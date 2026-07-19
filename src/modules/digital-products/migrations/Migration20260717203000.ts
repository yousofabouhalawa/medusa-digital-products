import { Migration } from "@medusajs/framework/mikro-orm/migrations"

export class Migration20260717203000 extends Migration {
  async up(): Promise<void> {
    this.addSql(`create table if not exists "digital_license_policy" ("id" text not null, "name" text not null, "license_type" text check ("license_type" in ('perpetual','time_limited','subscription','trial')) not null default 'perpetual', "validity_days" integer null, "max_activations" integer not null default 1, "max_downloads" integer null, "allow_offline" boolean not null default false, "offline_grace_hours" integer not null default 0, "transferable" boolean not null default false, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_license_policy_pkey" primary key ("id"));`)
    this.addSql(`create unique index if not exists "IDX_digital_license_policy_name" on "digital_license_policy" ("name") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_product" ("id" text not null, "title" text not null, "handle" text not null, "status" text check ("status" in ('draft','active','archived')) not null default 'draft', "product_variant_id" text not null, "auto_grant" boolean not null default true, "metadata" jsonb null, "license_policy_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_product_pkey" primary key ("id"), constraint "digital_product_license_policy_fk" foreign key ("license_policy_id") references "digital_license_policy" ("id") on update cascade);`)
    this.addSql(`create unique index if not exists "IDX_digital_product_handle" on "digital_product" ("handle") where deleted_at is null;`)
    this.addSql(`create unique index if not exists "IDX_digital_product_variant" on "digital_product" ("product_variant_id") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_product_status" on "digital_product" ("status") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_asset" ("id" text not null, "file_id" text not null, "file_name" text not null, "mime_type" text null, "byte_size" integer null, "version" text not null default '1.0.0', "checksum" text null, "status" text check ("status" in ('active','archived')) not null default 'active', "sort_order" integer not null default 0, "metadata" jsonb null, "digital_product_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_asset_pkey" primary key ("id"), constraint "digital_asset_product_fk" foreign key ("digital_product_id") references "digital_product" ("id") on update cascade on delete cascade);`)
    this.addSql(`create index if not exists "IDX_digital_asset_product" on "digital_asset" ("digital_product_id") where deleted_at is null;`)
    this.addSql(`create unique index if not exists "IDX_digital_asset_file_version" on "digital_asset" ("digital_product_id", "file_id", "version") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_entitlement" ("id" text not null, "customer_id" text null, "email" text not null, "order_id" text null, "order_line_item_id" text null, "status" text check ("status" in ('active','suspended','revoked','expired')) not null default 'active', "quantity" integer not null default 1, "starts_at" timestamptz not null, "expires_at" timestamptz null, "revoked_at" timestamptz null, "revocation_reason" text null, "policy_snapshot" jsonb not null, "metadata" jsonb null, "digital_product_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_entitlement_pkey" primary key ("id"), constraint "digital_entitlement_product_fk" foreign key ("digital_product_id") references "digital_product" ("id") on update cascade);`)
    this.addSql(`create index if not exists "IDX_digital_entitlement_customer" on "digital_entitlement" ("customer_id") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_entitlement_order" on "digital_entitlement" ("order_id") where deleted_at is null;`)
    this.addSql(`create unique index if not exists "IDX_digital_entitlement_source" on "digital_entitlement" ("digital_product_id", "order_line_item_id") where deleted_at is null and order_line_item_id is not null;`)
    this.addSql(`create index if not exists "IDX_digital_entitlement_status_expiry" on "digital_entitlement" ("status", "expires_at") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_license" ("id" text not null, "key_hash" text not null, "key_prefix" text not null, "status" text check ("status" in ('active','suspended','revoked','expired')) not null default 'active', "activation_limit" integer not null default 1, "expires_at" timestamptz null, "last_validated_at" timestamptz null, "metadata" jsonb null, "entitlement_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_license_pkey" primary key ("id"), constraint "digital_license_entitlement_fk" foreign key ("entitlement_id") references "digital_entitlement" ("id") on update cascade on delete cascade);`)
    this.addSql(`create unique index if not exists "IDX_digital_license_hash" on "digital_license" ("key_hash") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_license_entitlement" on "digital_license" ("entitlement_id") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_license_activation" ("id" text not null, "device_id_hash" text not null, "device_label" text null, "last_seen_at" timestamptz not null, "deactivated_at" timestamptz null, "metadata" jsonb null, "license_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_license_activation_pkey" primary key ("id"), constraint "digital_activation_license_fk" foreign key ("license_id") references "digital_license" ("id") on update cascade on delete cascade);`)
    this.addSql(`create unique index if not exists "IDX_digital_activation_device" on "digital_license_activation" ("license_id", "device_id_hash") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_activation_active" on "digital_license_activation" ("license_id", "deactivated_at") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_download_grant" ("id" text not null, "token_hash" text not null, "status" text check ("status" in ('issued','consumed','revoked','expired')) not null default 'issued', "expires_at" timestamptz not null, "max_uses" integer not null default 1, "use_count" integer not null default 0, "last_used_at" timestamptz null, "metadata" jsonb null, "entitlement_id" text not null, "asset_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_download_grant_pkey" primary key ("id"), constraint "digital_download_entitlement_fk" foreign key ("entitlement_id") references "digital_entitlement" ("id") on update cascade on delete cascade, constraint "digital_download_asset_fk" foreign key ("asset_id") references "digital_asset" ("id") on update cascade);`)
    this.addSql(`create unique index if not exists "IDX_digital_download_token" on "digital_download_grant" ("token_hash") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_download_entitlement" on "digital_download_grant" ("entitlement_id") where deleted_at is null;`)
    this.addSql(`create index if not exists "IDX_digital_download_expiry" on "digital_download_grant" ("status", "expires_at") where deleted_at is null;`)

    this.addSql(`create table if not exists "digital_audit_event" ("id" text not null, "action" text not null, "entity_type" text not null, "entity_id" text not null, "actor_type" text check ("actor_type" in ('system','admin','customer','license_client')) not null, "actor_id" text null, "data" jsonb null, "occurred_at" timestamptz not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "digital_audit_event_pkey" primary key ("id"));`)
    this.addSql(`create index if not exists "IDX_digital_audit_entity" on "digital_audit_event" ("entity_type", "entity_id", "occurred_at") where deleted_at is null;`)
  }

  async down(): Promise<void> {
    this.addSql('drop table if exists "digital_audit_event" cascade;')
    this.addSql('drop table if exists "digital_download_grant" cascade;')
    this.addSql('drop table if exists "digital_license_activation" cascade;')
    this.addSql('drop table if exists "digital_license" cascade;')
    this.addSql('drop table if exists "digital_entitlement" cascade;')
    this.addSql('drop table if exists "digital_asset" cascade;')
    this.addSql('drop table if exists "digital_product" cascade;')
    this.addSql('drop table if exists "digital_license_policy" cascade;')
  }
}
