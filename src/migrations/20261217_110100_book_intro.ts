import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`books_intro\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`line\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`books\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`books_intro_order_idx\` ON \`books_intro\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`books_intro_parent_id_idx\` ON \`books_intro\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_books_v_version_intro\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`line\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_books_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_books_v_version_intro_order_idx\` ON \`_books_v_version_intro\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_books_v_version_intro_parent_id_idx\` ON \`_books_v_version_intro\` (\`_parent_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`books_intro\`;`)
  await db.run(sql`DROP TABLE \`_books_v_version_intro\`;`)
}
