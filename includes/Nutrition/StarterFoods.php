<?php
/**
 * Bundled starter food set.
 *
 * @package MeroDiet
 */

declare( strict_types=1 );

namespace MeroDiet\Nutrition;

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Seeds a small, bundled set of common foods into the local foods table so
 * food search and plan building work before a USDA API key is added.
 *
 * Each record is a USDA FoodData Central food (Foundation or SR Legacy,
 * public domain) already normalized to per-100g nutrients, stored under its
 * real FDC ID. It is therefore indistinguishable from a food cached by a
 * normal USDA search and resolves without any API call.
 *
 * Bump VERSION whenever data/starter-foods.json changes, so existing
 * installs pick up the new set.
 */
final class StarterFoods {

	/**
	 * Version of the bundled data file; stored once seeded.
	 */
	public const VERSION = 1;

	/**
	 * Option holding the version last seeded.
	 */
	public const OPTION = 'merodiet_starter_foods_version';

	/**
	 * Constructor.
	 *
	 * @param FoodCache $cache Local foods store.
	 * @param string    $file  Absolute path to the bundled JSON file.
	 */
	public function __construct(
		private readonly FoodCache $cache,
		private readonly string $file
	) {}

	/**
	 * Seed the foods unless this version has already been seeded.
	 */
	public function seed_if_needed(): void {
		if ( (int) get_option( self::OPTION, 0 ) >= self::VERSION ) {
			return;
		}

		$this->seed();

		update_option( self::OPTION, self::VERSION );
	}

	/**
	 * Insert or update every bundled food.
	 *
	 * @return int Number of foods stored.
	 */
	public function seed(): int {
		if ( ! is_readable( $this->file ) ) {
			return 0;
		}

		$json  = (string) file_get_contents( $this->file ); // phpcs:ignore WordPressVIPMinimum.Performance.FetchingRemoteData.FileGetContentsUnknown, WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local bundled file, not a remote request.
		$foods = json_decode( $json, true );

		if ( ! is_array( $foods ) ) {
			return 0;
		}

		$count = 0;

		foreach ( $foods as $food ) {
			if ( ! is_array( $food ) || empty( $food['source_id'] ) || empty( $food['description'] ) || ! isset( $food['nutrients'] ) ) {
				continue;
			}

			$this->cache->store(
				array(
					'source'      => 'usda',
					'source_id'   => (int) $food['source_id'],
					'description' => (string) $food['description'],
					'data_type'   => (string) ( $food['data_type'] ?? '' ),
					'nutrients'   => (array) $food['nutrients'],
				)
			);

			++$count;
		}

		return $count;
	}
}
