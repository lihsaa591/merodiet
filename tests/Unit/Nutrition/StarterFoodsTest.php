<?php
/**
 * @package MeroDiet
 */

declare( strict_types=1 );

namespace MeroDiet\Tests\Unit\Nutrition;

use Brain\Monkey\Functions;
use MeroDiet\Nutrition\FoodCache;
use MeroDiet\Nutrition\FoodDataClient;
use MeroDiet\Nutrition\FoodDataService;
use MeroDiet\Nutrition\StarterFoods;
use MeroDiet\Tests\TestCase;

final class StarterFoodsTest extends TestCase {

	private string $tmp_file = '';

	protected function tearDown(): void {
		if ( '' !== $this->tmp_file && file_exists( $this->tmp_file ) ) {
			unlink( $this->tmp_file );
		}
		parent::tearDown();
	}

	private function write_data( array $foods ): string {
		$this->tmp_file = tempnam( sys_get_temp_dir(), 'starter' ) ?: '';
		file_put_contents( $this->tmp_file, json_encode( $foods ) );
		return $this->tmp_file;
	}

	public function test_seed_stores_each_valid_food_and_skips_malformed_ones(): void {
		$file = $this->write_data(
			array(
				array(
					'source_id'   => 171688,
					'description' => 'Apples, raw, with skin',
					'data_type'   => 'SR Legacy',
					'nutrients'   => array( 1008 => array( 'name' => 'Energy', 'unit' => 'kcal', 'amount_per_100g' => 52.0 ) ),
				),
				array( 'description' => 'No id' ),
				array(
					'source_id'   => 99,
					'description' => 'No nutrients',
				),
			)
		);

		$cache = $this->createMock( FoodCache::class );
		$cache->expects( $this->once() )
			->method( 'store' )
			->with( $this->callback( static fn( array $f ) => 'usda' === $f['source'] && 171688 === $f['source_id'] && 'SR Legacy' === $f['data_type'] ) )
			->willReturn( 1 );

		$this->assertSame( 1, ( new StarterFoods( $cache, $file ) )->seed() );
	}

	public function test_seed_returns_zero_when_file_is_missing(): void {
		$cache = $this->createMock( FoodCache::class );
		$cache->expects( $this->never() )->method( 'store' );

		$this->assertSame( 0, ( new StarterFoods( $cache, '/nonexistent/starter.json' ) )->seed() );
	}

	public function test_seed_if_needed_skips_when_current_version_already_seeded(): void {
		Functions\when( 'get_option' )->justReturn( StarterFoods::VERSION );
		Functions\expect( 'update_option' )->never();

		$cache = $this->createMock( FoodCache::class );
		$cache->expects( $this->never() )->method( 'store' );

		( new StarterFoods( $cache, '/nonexistent/starter.json' ) )->seed_if_needed();
		$this->addToAssertionCount( 1 );
	}

	public function test_seed_if_needed_records_the_version_after_seeding(): void {
		Functions\when( 'get_option' )->justReturn( 0 );
		Functions\expect( 'update_option' )->once()->with( StarterFoods::OPTION, StarterFoods::VERSION );

		$cache = $this->createMock( FoodCache::class );

		( new StarterFoods( $cache, $this->write_data( array() ) ) )->seed_if_needed();
		$this->addToAssertionCount( 1 );
	}

	public function test_search_uses_local_foods_when_no_api_key_is_saved(): void {
		$local = array(
			'items'      => array(
				array(
					'fdcId'       => 171688,
					'description' => 'Apples, raw, with skin',
					'dataType'    => 'SR Legacy',
				),
			),
			'total_hits' => 1,
		);

		$cache = $this->createMock( FoodCache::class );
		$cache->expects( $this->once() )->method( 'search_local' )->with( 'apple', 15, 1 )->willReturn( $local );

		$service = new FoodDataService( new FoodDataClient( '', 'https://example.invalid', 5 ), $cache );

		$this->assertFalse( $service->has_api_key() );
		$this->assertSame( $local, $service->search( 'apple', false, 15, 1 ) );
	}

	public function test_bundled_data_file_is_valid(): void {
		$path  = dirname( __DIR__, 3 ) . '/data/starter-foods.json';
		$foods = json_decode( (string) file_get_contents( $path ), true );

		$this->assertIsArray( $foods );
		$this->assertGreaterThanOrEqual( 100, count( $foods ) );

		$ids = array();
		foreach ( $foods as $food ) {
			$this->assertNotEmpty( $food['source_id'] );
			$this->assertNotEmpty( $food['description'] );
			$this->assertNotEmpty( $food['nutrients'], $food['description'] );
			$ids[] = $food['source_id'];
		}

		$this->assertSame( count( $ids ), count( array_unique( $ids ) ), 'Duplicate FDC IDs in starter data.' );
	}
}
