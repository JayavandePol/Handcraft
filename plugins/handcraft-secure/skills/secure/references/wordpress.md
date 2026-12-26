# WordPress and WooCommerce

- Every action: `current_user_can()` for the right **and** a nonce (`check_admin_referer`, `check_ajax_referer`). A nonce stops forged requests; it is not permission. `is_admin()` checks the screen, not the user.
- REST routes: a real `permission_callback`. `__return_true` only for data that is truly public. Give `args` with validate and sanitize callbacks.
- `wp_ajax_nopriv_` is open to everybody.
- Sanitize on the way in (`sanitize_text_field`, `absint`, `wp_unslash` first), escape on the way out (`esc_html`, `esc_attr`, `esc_url`, `wp_kses_post`).
- SQL through `$wpdb->prepare()`.
- Uploads through `wp_handle_upload`; files start with `if ( ! defined( 'ABSPATH' ) ) exit;`.
- Keep core, themes and plugins updated; remove what is not used. Most holes are in plugins: check a plugin's update date and known flaws before installing.
- 2FA for admins, `DISALLOW_FILE_EDIT`, no `WP_DEBUG_DISPLAY` in production, backups.

Sources: https://developer.wordpress.org/plugins/security/
