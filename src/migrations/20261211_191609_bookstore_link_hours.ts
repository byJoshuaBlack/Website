import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`bookstore\` ADD \`link_hours\` numeric DEFAULT 24;`)
  await db.run(sql`ALTER TABLE \`_bookstore_v\` ADD \`version_link_hours\` numeric DEFAULT 24;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`bookstore\` DROP COLUMN \`link_hours\`;`)
  await db.run(sql`ALTER TABLE \`_bookstore_v\` DROP COLUMN \`version_link_hours\`;`)
}
