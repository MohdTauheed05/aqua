-- The database for this site already exists in Supabase project "aquaform-laundry-site".
-- It uses tables aq_orders, aq_settings, aq_attempts and the password-checked functions
-- aq_get_settings, aq_create_order, aq_track, aq_admin_login, aq_admin_orders,
-- aq_admin_update, aq_admin_delete, aq_admin_save_settings, aq_admin_change_password.
-- The site calls them directly with the public (publishable) key in config.js.

-- Duplicate-order protection (already applied to the live project as migration "aq_create_order_idempotent"):
-- aq_create_order now returns the existing order if the same order id + phone was already saved,
-- or if an identical request (phone, address, date, slot, items, notes) arrived in the last 10 minutes.
