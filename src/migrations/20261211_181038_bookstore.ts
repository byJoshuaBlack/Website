import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`books_description\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`line\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_description_order_idx\` ON \`books_description\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`books_description_parent_id_idx\` ON \`books_description\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`books_contents\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`line\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_contents_order_idx\` ON \`books_contents\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`books_contents_parent_id_idx\` ON \`books_contents\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`books_details\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`line\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_details_order_idx\` ON \`books_details\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`books_details_parent_id_idx\` ON \`books_details\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`books\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_order\` text,
  	\`title\` text,
  	\`slug\` text,
  	\`subtitle\` text,
  	\`summary\` text,
  	\`cover_image_id\` integer,
  	\`cover_alt\` text,
  	\`cover_crop_x\` numeric,
  	\`cover_crop_y\` numeric,
  	\`cover_crop_zoom\` numeric,
  	\`cover_crop_top\` numeric,
  	\`price\` numeric,
  	\`on_sale\` integer,
  	\`file_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`file_id\`) REFERENCES \`book_files\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`books__order_idx\` ON \`books\` (\`_order\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`books_slug_idx\` ON \`books\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`books_cover_cover_image_idx\` ON \`books\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`books_file_idx\` ON \`books\` (\`file_id\`);`)
  await db.run(sql`CREATE INDEX \`books_updated_at_idx\` ON \`books\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`books_created_at_idx\` ON \`books\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`books__status_idx\` ON \`books\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`books_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_rels_order_idx\` ON \`books_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_parent_idx\` ON \`books_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_path_idx\` ON \`books_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`books_rels_articles_id_idx\` ON \`books_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_version_description\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`line\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_version_description_order_idx\` ON \`_books_v_version_description\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_description_parent_id_idx\` ON \`_books_v_version_description\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_version_contents\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`line\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_version_contents_order_idx\` ON \`_books_v_version_contents\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_contents_parent_id_idx\` ON \`_books_v_version_contents\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_version_details\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`line\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_version_details_order_idx\` ON \`_books_v_version_details\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_details_parent_id_idx\` ON \`_books_v_version_details\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version__order\` text,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_subtitle\` text,
  	\`version_summary\` text,
  	\`version_cover_image_id\` integer,
  	\`version_cover_alt\` text,
  	\`version_cover_crop_x\` numeric,
  	\`version_cover_crop_y\` numeric,
  	\`version_cover_crop_zoom\` numeric,
  	\`version_cover_crop_top\` numeric,
  	\`version_price\` numeric,
  	\`version_on_sale\` integer,
  	\`version_file_id\` integer,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_file_id\`) REFERENCES \`book_files\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_parent_idx\` ON \`_books_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version__order_idx\` ON \`_books_v\` (\`version__order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_slug_idx\` ON \`_books_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_cover_version_cover_image_idx\` ON \`_books_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_file_idx\` ON \`_books_v\` (\`version_file_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_updated_at_idx\` ON \`_books_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version_created_at_idx\` ON \`_books_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_version__status_idx\` ON \`_books_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_created_at_idx\` ON \`_books_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_updated_at_idx\` ON \`_books_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_latest_idx\` ON \`_books_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_rels_order_idx\` ON \`_books_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_parent_idx\` ON \`_books_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_path_idx\` ON \`_books_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_rels_articles_id_idx\` ON \`_books_v_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE TABLE \`book_files\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_objectkey\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric,
  	\`focal_x\` numeric,
  	\`focal_y\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`book_files_updated_at_idx\` ON \`book_files\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`book_files_created_at_idx\` ON \`book_files\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`book_files_filename_idx\` ON \`book_files\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`book_orders\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`resend_link\` integer,
  	\`link_disabled\` integer,
  	\`reference\` text NOT NULL,
  	\`status\` text DEFAULT 'awaiting' NOT NULL,
  	\`book_id\` integer NOT NULL,
  	\`title\` text NOT NULL,
  	\`price\` numeric NOT NULL,
  	\`first_name\` text NOT NULL,
  	\`last_name\` text NOT NULL,
  	\`customer_name\` text NOT NULL,
  	\`email\` text NOT NULL,
  	\`downloads\` numeric DEFAULT 0,
  	\`first_download_at\` text,
  	\`download_token\` text,
  	\`payment_channel\` text,
  	\`payment_paid_at\` text,
  	\`payment_amount\` numeric,
  	\`emails_sent\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`book_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`book_orders_reference_idx\` ON \`book_orders\` (\`reference\`);`)
  await db.run(sql`CREATE INDEX \`book_orders_status_idx\` ON \`book_orders\` (\`status\`);`)
  await db.run(sql`CREATE INDEX \`book_orders_book_idx\` ON \`book_orders\` (\`book_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`book_orders_download_token_idx\` ON \`book_orders\` (\`download_token\`);`)
  await db.run(sql`CREATE INDEX \`book_orders_updated_at_idx\` ON \`book_orders\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`book_orders_created_at_idx\` ON \`book_orders\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`bookstore\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`page_title\` text,
  	\`page_format\` text,
  	\`page_form_title\` text,
  	\`page_pay_label\` text,
  	\`page_off_sale\` text,
  	\`page_form_note\` text,
  	\`page_contents_title\` text,
  	\`page_details_title\` text,
  	\`page_ordering_title\` text,
  	\`page_ordering\` text,
  	\`page_card_link\` text,
  	\`link_minutes\` numeric DEFAULT 10,
  	\`link_expiry_note\` text,
  	\`link_expired_title\` text,
  	\`link_expired_text\` text,
  	\`complete_paid_text\` text,
  	\`complete_download_label\` text,
  	\`email_subject\` text,
  	\`email_intro\` text,
  	\`email_new_link_intro\` text,
  	\`email_closing\` text,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`bookstore__status_idx\` ON \`bookstore\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_bookstore_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_page_title\` text,
  	\`version_page_format\` text,
  	\`version_page_form_title\` text,
  	\`version_page_pay_label\` text,
  	\`version_page_off_sale\` text,
  	\`version_page_form_note\` text,
  	\`version_page_contents_title\` text,
  	\`version_page_details_title\` text,
  	\`version_page_ordering_title\` text,
  	\`version_page_ordering\` text,
  	\`version_page_card_link\` text,
  	\`version_link_minutes\` numeric DEFAULT 10,
  	\`version_link_expiry_note\` text,
  	\`version_link_expired_title\` text,
  	\`version_link_expired_text\` text,
  	\`version_complete_paid_text\` text,
  	\`version_complete_download_label\` text,
  	\`version_email_subject\` text,
  	\`version_email_intro\` text,
  	\`version_email_new_link_intro\` text,
  	\`version_email_closing\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer
  );
  `)
  await db.run(sql`CREATE INDEX \`_bookstore_v_version_version__status_idx\` ON \`_bookstore_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_bookstore_v_created_at_idx\` ON \`_bookstore_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_bookstore_v_updated_at_idx\` ON \`_bookstore_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_bookstore_v_latest_idx\` ON \`_bookstore_v\` (\`latest\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`books_id\` integer REFERENCES books(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`book_files_id\` integer REFERENCES book_files(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`book_orders_id\` integer REFERENCES book_orders(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_books_id_idx\` ON \`payload_locked_documents_rels\` (\`books_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_book_files_id_idx\` ON \`payload_locked_documents_rels\` (\`book_files_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_book_orders_id_idx\` ON \`payload_locked_documents_rels\` (\`book_orders_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`books_description\`;`)
  await db.run(sql`DROP TABLE \`books_contents\`;`)
  await db.run(sql`DROP TABLE \`books_details\`;`)
  await db.run(sql`DROP TABLE \`books\`;`)
  await db.run(sql`DROP TABLE \`books_rels\`;`)
  await db.run(sql`DROP TABLE \`_books_v_version_description\`;`)
  await db.run(sql`DROP TABLE \`_books_v_version_contents\`;`)
  await db.run(sql`DROP TABLE \`_books_v_version_details\`;`)
  await db.run(sql`DROP TABLE \`_books_v\`;`)
  await db.run(sql`DROP TABLE \`_books_v_rels\`;`)
  await db.run(sql`DROP TABLE \`book_files\`;`)
  await db.run(sql`DROP TABLE \`book_orders\`;`)
  await db.run(sql`DROP TABLE \`bookstore\`;`)
  await db.run(sql`DROP TABLE \`_bookstore_v\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`products_id\` integer,
  	\`articles_id\` integer,
  	\`media_id\` integer,
  	\`orders_id\` integer,
  	\`stock_id\` integer,
  	\`policies_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`products_id\`) REFERENCES \`products\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`orders_id\`) REFERENCES \`orders\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`stock_id\`) REFERENCES \`stock\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`policies_id\`) REFERENCES \`policies\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "products_id", "articles_id", "media_id", "orders_id", "stock_id", "policies_id", "users_id") SELECT "id", "order", "parent_id", "path", "products_id", "articles_id", "media_id", "orders_id", "stock_id", "policies_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_products_id_idx\` ON \`payload_locked_documents_rels\` (\`products_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_articles_id_idx\` ON \`payload_locked_documents_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_orders_id_idx\` ON \`payload_locked_documents_rels\` (\`orders_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_stock_id_idx\` ON \`payload_locked_documents_rels\` (\`stock_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_policies_id_idx\` ON \`payload_locked_documents_rels\` (\`policies_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
}
