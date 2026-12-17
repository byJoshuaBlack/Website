import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`checkout\` ADD \`cart_buy_label\` text;`)
  await db.run(sql`ALTER TABLE \`_checkout_v\` ADD \`version_cart_buy_label\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`checkout\` DROP COLUMN \`cart_buy_label\`;`)
  await db.run(sql`ALTER TABLE \`_checkout_v\` DROP COLUMN \`version_cart_buy_label\`;`)
}
