=== Simple Diet Plan – Meal Planner & Client Portal ===
Contributors: lihsaa
Tags: dietitian, meal planner, diet plan, client portal, nutrition
Requires at least: 6.6
Tested up to: 7.1
Requires PHP: 8.1
Stable tag: 0.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Build meal plans, share them with clients in a simple portal, and track food logs and progress. Made for dietitians and nutritionists.

== Description ==

Simple Diet Plan (also known by its plugin folder name, MeroDiet) is a practice management tool for dietitians and nutritionists. It lives in your WordPress admin, so you can keep your clients, meal plans and progress notes in one place on your own website, without a separate monthly subscription.

You build a meal plan, give it to a client, and the client follows it from a simple page on your site. You then see how they are doing.

= How it works =

1. **Build a plan.** Pick foods and recipes, and see the calories and nutrients add up as you go.
2. **Give it to a client.** Invite a client by email. They get their own login and see only their own plan.
3. **The client logs their day.** They tick off meals they ate, note any swaps, and record weight and other measurements.
4. **You review progress.** A dashboard shows how all your clients are doing, and what was planned against what was eaten for each person.

= For practitioners =

* **Client list.** Add clients, and send invitations to the client portal.
* **Meal plans.** Build plans made of days and meals, using a recipe builder and your own custom foods.
* **Nutrition numbers.** Calories and nutrients come from USDA FoodData Central, a free and trusted public food database. A built-in set of about 190 common foods works right away, with no setup. Add a free API key to search the full database.
* **Fixed plan totals.** When you give a plan to a client, its totals are saved at that moment. Later changes to the food data will not quietly change a plan the client already has.
* **Dashboard.** See compliance and recent activity across your clients.
* **Emails.** Edit the emails sent to clients, and turn on a daily digest of client activity.
* **Your data, your choice.** Keep or delete all Simple Diet Plan data when you delete the plugin, with a setting under Simple Diet Plan > Settings.

= For clients =

* **Their own portal.** Clients sign in at `yoursite.com/client-portal/`, or you can place the portal on any page with the `[merodiet_client_portal]` shortcode.
* **Easy to use on a phone.** The layout adapts to small screens.
* **Accessibility.** The interface is tested with automated accessibility checks (axe).

= Who is it for? =

Registered dietitians, nutritionists and nutrition coaches who work with individual clients and want their plans and records on their own WordPress site.

= Good to know =

* Food search works out of the box with a built-in set of about 190 common foods. To search the full USDA database, add a free USDA FoodData Central API key in Settings. Simple Diet Plan guides you to get one.
* Simple Diet Plan adds two user roles, `practitioner` and `nutrition_client`. All access is limited to these roles.
* Simple Diet Plan is a record-keeping and planning tool. It does not give medical advice.

= Roadmap =

Simple Diet Plan is at an early stage. These features are planned and are not available yet. There are no release dates, and plans can change.

* **Analytics.** Deeper reports on client progress and compliance over time.
* **White label.** Use your own practice name and branding in the app, the portal and the emails.
* **GDPR tools.** Export and erase a client's data on request, to help you meet your privacy duties.
* **Public REST API.** Documented endpoints so you can connect Simple Diet Plan to your own tools.
* **MCP connector.** Let compatible AI assistants work with your Simple Diet Plan data, only when you allow it.
* And more. Have an idea? Tell us at https://github.com/lihsaa591/simple-diet-plan/issues

= Use of 3rd Party Services =

Simple Diet Plan has one third-party service, and it is only contacted by a practitioner searching for or loading a food. No client or personal data is sent. Simple Diet Plan does not include tracking, advertising or usage telemetry.

* **USDA FoodData Central** (food search and nutrient data): [Terms of Use](https://fdc.nal.usda.gov/api-guide.html) | [Privacy Policy](https://www.usda.gov/privacy-policy)
  * Endpoint: https://api.nal.usda.gov/fdc/v1
  * Data sent: the food search text or food ID being requested, and the API key you enter in Simple Diet Plan settings.
  * When: only when a food is not already cached locally.
  * To search beyond the built-in foods you need your own free API key: https://fdc.nal.usda.gov/api-key-signup.html

Emails (client invitations, plan notifications, the daily digest) are sent through your site's own mail setup using `wp_mail()`. Simple Diet Plan does not connect to an email service itself, so any SMTP or email plugin you use applies.

Simple Diet Plan is not affiliated with or endorsed by the U.S. Department of Agriculture (USDA).

= Data and privacy =

Client records, plans, food logs and measurements are stored in custom tables in your WordPress database. Nothing is sent to the plugin author. Data is kept when you delete the plugin unless you turn on "Delete all Simple Diet Plan data when the plugin is deleted" under Simple Diet Plan > Settings > General.

== Installation ==

1. Upload the `merodiet` folder to `/wp-content/plugins/`, or install it from the Plugins screen.
2. Activate the plugin.
3. Open **Simple Diet Plan** in the admin menu. Optionally, enter a free USDA FoodData Central API key under Settings to search the full food database.
4. Invite your first client.

== Frequently Asked Questions ==

= Do I need an API key? =

No. A built-in set of about 190 common foods works without one. A free USDA FoodData Central key lets you search the full USDA database.

= What happens to my data if I uninstall? =

Data is preserved by default. To remove all Simple Diet Plan tables, options and roles when the plugin is deleted, turn on "Delete all Simple Diet Plan data when the plugin is deleted" under Simple Diet Plan > Settings > General first.

= What are the requirements? =

WordPress 6.6+ and PHP 8.1+.

== Screenshots ==

1. Dashboard with active clients, today's logging, plans awaiting review and 7-day client compliance.
2. Client roster with photos, portal account status, search and filters.
3. Client detail with plan compliance, current weight, log history and measurements.
4. Meal plan library showing draft and assigned plans with average daily calories.
5. Plan builder with meals per day, foods and recipes, and live nutrient totals.
6. Custom food database with calories and macronutrients per 100 g.
7. Client portal dashboard showing today's plan, meals logged and current weight.
8. Client portal "My Plan" with each day's meals, quantities and nutrition totals.
9. Client portal log where clients mark meals as eaten, substituted or skipped.
10. Client portal measurements with weight history over time.

== Changelog ==

= 0.2.0 =
* Renamed to Simple Diet Plan. The plugin folder and slug stay `merodiet`.
* New: a built-in set of about 190 common foods, so you can build recipes and plans without a USDA API key. Add a key to search the full database.
* Lowered the minimum WordPress version to 6.6.
* Updated the directory listing text, tags, screenshots and banner.

= 0.1.3 =
* Restored the animated plugin icon in the directory listing.

= 0.1.2 =
* Updated directory tags.

= 0.1.1 =
* Fix: client avatars now show in the dashboard compliance list.
* Improved plugin title, tags and description for the directory listing.
* Added screenshots, banner and a Live Preview.

= 0.1.0 =
* Pre-release; first submission to the WordPress.org directory (review version).

== Upgrade Notice ==

= 0.2.0 =
Renamed to Simple Diet Plan, and food search now works without a USDA key. Your data and settings are unchanged.

= 0.1.3 =
Listing assets only; no functional changes.

= 0.1.2 =
Listing metadata only; no functional changes.

= 0.1.1 =
Fixes client avatars on the dashboard and updates the listing details.

= 0.1.0 =
Initial directory release.
