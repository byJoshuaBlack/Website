import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`bookstore\` ADD \`page_store_name\` text;`)
  await db.run(sql`ALTER TABLE \`_bookstore_v\` ADD \`version_page_store_name\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`bookstore\` DROP COLUMN \`page_store_name\`;`)
  await db.run(sql`ALTER TABLE \`_bookstore_v\` DROP COLUMN \`version_page_store_name\`;`)
}
