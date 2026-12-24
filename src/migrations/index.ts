import * as migration_20261109_143000_initial from './20261109_143000_initial';
import * as migration_20261110_060002_content_schema from './20261110_060002_content_schema';
import * as migration_20261110_070000_seed_content from './20261110_070000_seed_content';
import * as migration_20261110_090018_store from './20261110_090018_store';
import * as migration_20261110_090100_store_defaults from './20261110_090100_store_defaults';
import * as migration_20261110_100000_store_policy from './20261110_100000_store_policy';
import * as migration_20261111_145134_payment_completed from './20261111_145134_payment_completed';
import * as migration_20261111_145200_payment_completed_copy from './20261111_145200_payment_completed_copy';
import * as migration_20261111_154235_order_emails from './20261111_154235_order_emails';
import * as migration_20261111_154300_order_emails_copy from './20261111_154300_order_emails_copy';
import * as migration_20261112_090000_order_email_wording from './20261112_090000_order_email_wording';
import * as migration_20261112_101454_order_alert_addresses from './20261112_101454_order_alert_addresses';
import * as migration_20261112_120000_checkout_labels from './20261112_120000_checkout_labels';
import * as migration_20261211_181038_bookstore from './20261211_181038_bookstore';
import * as migration_20261211_181100_bookstore_content from './20261211_181100_bookstore_content';
import * as migration_20261211_191609_bookstore_link_hours from './20261211_191609_bookstore_link_hours';
import * as migration_20261211_191700_bookstore_link_copy from './20261211_191700_bookstore_link_copy';
import * as migration_20261212_090000_bookstore_email_delivery from './20261212_090000_bookstore_email_delivery';
import * as migration_20261215_180000_hero_ebook_button from './20261215_180000_hero_ebook_button';
import * as migration_20261215_190000_bookstore_feedback from './20261215_190000_bookstore_feedback';
import * as migration_20261215_210000_store_open_copy from './20261215_210000_store_open_copy';
import * as migration_20261217_110000_store_ebook_name from './20261217_110000_store_ebook_name';
import * as migration_20261217_110100_book_intro from './20261217_110100_book_intro';
import * as migration_20261217_110200_product_buy_label from './20261217_110200_product_buy_label';
import * as migration_20261217_110300_product_intro from './20261217_110300_product_intro';
import * as migration_20261217_120000_menu_and_ebook_label from './20261217_120000_menu_and_ebook_label';
import * as migration_20261217_130100_store_ebook_name_copy from './20261217_130100_store_ebook_name_copy';
import * as migration_20261217_140000_bookstore_pay_label from './20261217_140000_bookstore_pay_label';
import * as migration_20261217_150100_book_intro_copy from './20261217_150100_book_intro_copy';
import * as migration_20261217_160000_bookstore_format_label from './20261217_160000_bookstore_format_label';
import * as migration_20261217_170000_book_sections from './20261217_170000_book_sections';
import * as migration_20261217_180100_product_buy_label_copy from './20261217_180100_product_buy_label_copy';
import * as migration_20261217_190100_pocket_power_copy from './20261217_190100_pocket_power_copy';
import * as migration_20261217_195000_book_was_price from './20261217_195000_book_was_price';
import * as migration_20261217_200000_pocket_power_description from './20261217_200000_pocket_power_description';
import * as migration_20261217_210000_ebook_spelling from './20261217_210000_ebook_spelling';
import * as migration_20261217_220000_ebook_discount_and_menu from './20261217_220000_ebook_discount_and_menu';
import * as migration_20261224_100000_ebook_single_price from './20261224_100000_ebook_single_price';

export const migrations = [
  {
    up: migration_20261109_143000_initial.up,
    down: migration_20261109_143000_initial.down,
    name: '20261109_143000_initial',
  },
  {
    up: migration_20261110_060002_content_schema.up,
    down: migration_20261110_060002_content_schema.down,
    name: '20261110_060002_content_schema',
  },
  {
    up: migration_20261110_070000_seed_content.up,
    down: migration_20261110_070000_seed_content.down,
    name: '20261110_070000_seed_content',
  },
  {
    up: migration_20261110_090018_store.up,
    down: migration_20261110_090018_store.down,
    name: '20261110_090018_store',
  },
  {
    up: migration_20261110_090100_store_defaults.up,
    down: migration_20261110_090100_store_defaults.down,
    name: '20261110_090100_store_defaults',
  },
  {
    up: migration_20261110_100000_store_policy.up,
    down: migration_20261110_100000_store_policy.down,
    name: '20261110_100000_store_policy',
  },
  {
    up: migration_20261111_145134_payment_completed.up,
    down: migration_20261111_145134_payment_completed.down,
    name: '20261111_145134_payment_completed',
  },
  {
    up: migration_20261111_145200_payment_completed_copy.up,
    down: migration_20261111_145200_payment_completed_copy.down,
    name: '20261111_145200_payment_completed_copy',
  },
  {
    up: migration_20261111_154235_order_emails.up,
    down: migration_20261111_154235_order_emails.down,
    name: '20261111_154235_order_emails',
  },
  {
    up: migration_20261111_154300_order_emails_copy.up,
    down: migration_20261111_154300_order_emails_copy.down,
    name: '20261111_154300_order_emails_copy',
  },
  {
    up: migration_20261112_090000_order_email_wording.up,
    down: migration_20261112_090000_order_email_wording.down,
    name: '20261112_090000_order_email_wording',
  },
  {
    up: migration_20261112_101454_order_alert_addresses.up,
    down: migration_20261112_101454_order_alert_addresses.down,
    name: '20261112_101454_order_alert_addresses',
  },
  {
    up: migration_20261112_120000_checkout_labels.up,
    down: migration_20261112_120000_checkout_labels.down,
    name: '20261112_120000_checkout_labels',
  },
  {
    up: migration_20261211_181038_bookstore.up,
    down: migration_20261211_181038_bookstore.down,
    name: '20261211_181038_bookstore',
  },
  {
    up: migration_20261211_181100_bookstore_content.up,
    down: migration_20261211_181100_bookstore_content.down,
    name: '20261211_181100_bookstore_content',
  },
  {
    up: migration_20261211_191609_bookstore_link_hours.up,
    down: migration_20261211_191609_bookstore_link_hours.down,
    name: '20261211_191609_bookstore_link_hours',
  },
  {
    up: migration_20261211_191700_bookstore_link_copy.up,
    down: migration_20261211_191700_bookstore_link_copy.down,
    name: '20261211_191700_bookstore_link_copy',
  },
  {
    up: migration_20261212_090000_bookstore_email_delivery.up,
    down: migration_20261212_090000_bookstore_email_delivery.down,
    name: '20261212_090000_bookstore_email_delivery',
  },
  {
    up: migration_20261215_180000_hero_ebook_button.up,
    down: migration_20261215_180000_hero_ebook_button.down,
    name: '20261215_180000_hero_ebook_button',
  },
  {
    up: migration_20261215_190000_bookstore_feedback.up,
    down: migration_20261215_190000_bookstore_feedback.down,
    name: '20261215_190000_bookstore_feedback',
  },
  {
    up: migration_20261215_210000_store_open_copy.up,
    down: migration_20261215_210000_store_open_copy.down,
    name: '20261215_210000_store_open_copy',
  },
  {
    up: migration_20261217_110000_store_ebook_name.up,
    down: migration_20261217_110000_store_ebook_name.down,
    name: '20261217_110000_store_ebook_name',
  },
  {
    up: migration_20261217_110100_book_intro.up,
    down: migration_20261217_110100_book_intro.down,
    name: '20261217_110100_book_intro',
  },
  {
    up: migration_20261217_110200_product_buy_label.up,
    down: migration_20261217_110200_product_buy_label.down,
    name: '20261217_110200_product_buy_label',
  },
  {
    up: migration_20261217_110300_product_intro.up,
    down: migration_20261217_110300_product_intro.down,
    name: '20261217_110300_product_intro',
  },
  {
    up: migration_20261217_120000_menu_and_ebook_label.up,
    down: migration_20261217_120000_menu_and_ebook_label.down,
    name: '20261217_120000_menu_and_ebook_label',
  },
  {
    up: migration_20261217_130100_store_ebook_name_copy.up,
    down: migration_20261217_130100_store_ebook_name_copy.down,
    name: '20261217_130100_store_ebook_name_copy',
  },
  {
    up: migration_20261217_140000_bookstore_pay_label.up,
    down: migration_20261217_140000_bookstore_pay_label.down,
    name: '20261217_140000_bookstore_pay_label',
  },
  {
    up: migration_20261217_150100_book_intro_copy.up,
    down: migration_20261217_150100_book_intro_copy.down,
    name: '20261217_150100_book_intro_copy',
  },
  {
    up: migration_20261217_160000_bookstore_format_label.up,
    down: migration_20261217_160000_bookstore_format_label.down,
    name: '20261217_160000_bookstore_format_label',
  },
  {
    up: migration_20261217_170000_book_sections.up,
    down: migration_20261217_170000_book_sections.down,
    name: '20261217_170000_book_sections',
  },
  {
    up: migration_20261217_180100_product_buy_label_copy.up,
    down: migration_20261217_180100_product_buy_label_copy.down,
    name: '20261217_180100_product_buy_label_copy',
  },
  {
    up: migration_20261217_190100_pocket_power_copy.up,
    down: migration_20261217_190100_pocket_power_copy.down,
    name: '20261217_190100_pocket_power_copy',
  },
  {
    up: migration_20261217_195000_book_was_price.up,
    down: migration_20261217_195000_book_was_price.down,
    name: '20261217_195000_book_was_price',
  },
  {
    up: migration_20261217_200000_pocket_power_description.up,
    down: migration_20261217_200000_pocket_power_description.down,
    name: '20261217_200000_pocket_power_description',
  },
  {
    up: migration_20261217_210000_ebook_spelling.up,
    down: migration_20261217_210000_ebook_spelling.down,
    name: '20261217_210000_ebook_spelling',
  },
  {
    up: migration_20261217_220000_ebook_discount_and_menu.up,
    down: migration_20261217_220000_ebook_discount_and_menu.down,
    name: '20261217_220000_ebook_discount_and_menu',
  },
  {
    up: migration_20261224_100000_ebook_single_price.up,
    down: migration_20261224_100000_ebook_single_price.down,
    name: '20261224_100000_ebook_single_price',
  },
];
