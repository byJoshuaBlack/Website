import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`books\` ADD \`was_price\` numeric;`)
  await db.run(sql`ALTER TABLE \`_books_v\` ADD \`version_was_price\` numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`books\` DROP COLUMN \`was_price\`;`)
  await db.run(sql`ALTER TABLE \`_books_v\` DROP COLUMN \`version_was_price\`;`)
}
