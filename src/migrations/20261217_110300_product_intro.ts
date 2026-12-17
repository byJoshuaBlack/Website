import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`products_intro\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`line\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`products\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`products_intro_order_idx\` ON \`products_intro\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`products_intro_parent_id_idx\` ON \`products_intro\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_products_v_version_intro\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`line\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_products_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_products_v_version_intro_order_idx\` ON \`_products_v_version_intro\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_products_v_version_intro_parent_id_idx\` ON \`_products_v_version_intro\` (\`_parent_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`products_intro\`;`)
  await db.run(sql`DROP TABLE \`_products_v_version_intro\`;`)
}
