import { useRef, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import { errorMessage, toast } from '../../utils/toast';
import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import Tooltip from '../../components/ui/Tooltip';
import InfoIcon from '../../components/ui/InfoIcon';
import { STORE_NAME as CUSTOM_FOODS_STORE } from '../../store/customFoods';
import { BRANDED_FOODS_HELP_TEXT } from '../../utils/helpText';
import styles from './FoodSearch.module.css';
import type {
	CustomFood,
	FoodSearchResponse,
	FoodSearchResult,
	ResolvedFood,
} from '../../types';

interface FoodSearchProps {
	onResolve: ( food: ResolvedFood ) => void;
}

interface CustomFoodsStoreSelectors {
	getCustomFoods: () => CustomFood[];
}

const DEBOUNCE_MS = 400;

export default function FoodSearch( { onResolve }: FoodSearchProps ) {
	const [ tab, setTab ] = useState< 'usda' | 'custom' >( 'usda' );

	return (
		<>
			<div className={ styles.tabs }>
				<button
					type="button"
					className={ `${ styles.tab } ${
						tab === 'usda' ? styles.isActive : ''
					}`.trim() }
					onClick={ () => setTab( 'usda' ) }
				>
					{ __( 'USDA', 'merodiet' ) }
				</button>
				<button
					type="button"
					className={ `${ styles.tab } ${
						tab === 'custom' ? styles.isActive : ''
					}`.trim() }
					onClick={ () => setTab( 'custom' ) }
				>
					{ __( 'My custom foods', 'merodiet' ) }
				</button>
			</div>

			{ tab === 'usda' ? (
				<UsdaSearch onResolve={ onResolve } />
			) : (
				<CustomFoodSearch onResolve={ onResolve } />
			) }
		</>
	);
}

function UsdaSearch( { onResolve }: FoodSearchProps ) {
	const [ query, setQuery ] = useState( '' );
	const [ includeBranded, setIncludeBranded ] = useState( false );
	const [ results, setResults ] = useState< FoodSearchResult[] >( [] );
	const [ page, setPage ] = useState( 1 );
	const [ hasMore, setHasMore ] = useState( false );
	const [ localOnly, setLocalOnly ] = useState( false );
	const [ isSearching, setIsSearching ] = useState( false );
	const [ isLoadingMore, setIsLoadingMore ] = useState( false );
	const [ resolvingId, setResolvingId ] = useState< number | null >( null );
	const debounceRef = useRef< ReturnType< typeof setTimeout > >();
	// A query typed character-by-character fires several debounced
	// searches; their responses can come back out of order (a shorter,
	// earlier query's request can resolve after a later, longer one's).
	// Aborting the previous request before starting a new one — rather
	// than just overwriting whichever response lands last — is what
	// actually prevents a stale response from clobbering the current one.
	const abortRef = useRef< AbortController | null >();

	const runSearch = async (
		value: string,
		withBranded: boolean,
		targetPage: number,
		append: boolean
	) => {
		abortRef.current?.abort();

		if ( ! value.trim() ) {
			setResults( [] );
			setHasMore( false );
			return;
		}

		const controller = new AbortController();
		abortRef.current = controller;

		if ( append ) {
			setIsLoadingMore( true );
		} else {
			setIsSearching( true );
		}

		try {
			const response: FoodSearchResponse = await apiFetch( {
				path: `/merodiet/v1/foods/search?query=${ encodeURIComponent(
					value
				) }&page=${ targetPage }${
					withBranded ? '&include_branded=1' : ''
				}`,
				signal: controller.signal,
			} );

			setResults( ( prev ) =>
				append ? [ ...prev, ...response.items ] : response.items
			);
			setHasMore( response.has_more );
			setLocalOnly( Boolean( response.local_only ) );
			setPage( targetPage );
		} catch ( error ) {
			if ( ( error as { name?: string } )?.name === 'AbortError' ) {
				return; // Superseded by a newer search — not a real failure.
			}

			toast.error(
				errorMessage(
					error,
					__( 'Something went wrong searching.', 'merodiet' )
				)
			);
		} finally {
			if ( abortRef.current === controller ) {
				setIsSearching( false );
				setIsLoadingMore( false );
			}
		}
	};

	const handleChange = ( event: React.ChangeEvent< HTMLInputElement > ) => {
		const value = event.target.value;
		setQuery( value );

		clearTimeout( debounceRef.current );
		debounceRef.current = setTimeout(
			() => runSearch( value, includeBranded, 1, false ),
			DEBOUNCE_MS
		);
	};

	const handleIncludeBrandedChange = (
		event: React.ChangeEvent< HTMLInputElement >
	) => {
		const checked = event.target.checked;
		setIncludeBranded( checked );
		runSearch( query, checked, 1, false );
	};

	const handleLoadMore = () => {
		runSearch( query, includeBranded, page + 1, true );
	};

	const handleSelect = async ( fdcId: number ) => {
		setResolvingId( fdcId );

		try {
			const food: ResolvedFood = await apiFetch( {
				path: `/merodiet/v1/foods/${ fdcId }/resolve`,
				method: 'POST',
			} );
			onResolve( food );
		} catch ( error ) {
			// apiFetch rejects with the REST API's error envelope
			// ({code, message, data}), not a native Error — most likely
			// here: this food can't be reliably converted to a per-100g
			// profile (a non-gram serving size, or USDA reported no
			// identifiable nutrient values for it).
			toast.error(
				errorMessage(
					error,
					__( 'Something went wrong adding this food.', 'merodiet' )
				)
			);
		} finally {
			setResolvingId( null );
		}
	};

	return (
		<>
			<div className="merodiet-field" style={ { marginBottom: '8px' } }>
				<input
					type="text"
					value={ query }
					onChange={ handleChange }
					placeholder={ __( 'Search ingredient…', 'merodiet' ) }
				/>
			</div>

			<div
				style={ {
					display: 'flex',
					alignItems: 'center',
					gap: '6px',
					fontSize: '12px',
					color: 'var(--ink-muted)',
					marginBottom: '12px',
				} }
			>
				<label
					htmlFor="merodiet-include-branded"
					style={ {
						display: 'flex',
						alignItems: 'center',
						gap: '6px',
					} }
				>
					<input
						id="merodiet-include-branded"
						type="checkbox"
						checked={ includeBranded }
						onChange={ handleIncludeBrandedChange }
					/>
					{ __( 'Include branded products', 'merodiet' ) }
				</label>
				<Tooltip content={ BRANDED_FOODS_HELP_TEXT }>
					<InfoIcon
						label={ __(
							'Why are branded products hidden?',
							'merodiet'
						) }
					/>
				</Tooltip>
			</div>

			{ localOnly && (
				<p
					role="note"
					style={ {
						fontSize: '12.5px',
						color: 'var(--ink-muted)',
						margin: '0 0 12px',
					} }
				>
					{ __(
						'Searching the built-in starter foods. Add a free USDA API key in Settings to search the full database.',
						'merodiet'
					) }
				</p>
			) }

			{ isSearching && (
				<p style={ { fontSize: '12.5px', color: 'var(--ink-muted)' } }>
					{ __( 'Searching…', 'merodiet' ) }
				</p>
			) }

			{ ! isSearching && query && results.length === 0 && (
				<p style={ { fontSize: '12.5px', color: 'var(--ink-muted)' } }>
					{ __( 'No matches.', 'merodiet' ) }
				</p>
			) }

			{ results.map( ( food ) => (
				<button
					key={ food.fdcId }
					className={ styles.result }
					onClick={ () => handleSelect( food.fdcId ) }
					disabled={ resolvingId !== null }
				>
					<div>
						<div className={ styles.name }>
							{ food.description }
						</div>
						<div className={ styles.meta }>{ food.dataType }</div>
					</div>
					<Chip
						tone={ food.dataType === 'Branded' ? 'clay' : 'sage' }
					>
						{ chipLabel( food, resolvingId ) }
					</Chip>
				</button>
			) ) }

			{ hasMore && (
				<Button
					variant="ghost"
					onClick={ handleLoadMore }
					disabled={ isLoadingMore }
					style={ {
						width: '100%',
						justifyContent: 'center',
						marginBottom: '8px',
					} }
				>
					{ isLoadingMore
						? __( 'Loading…', 'merodiet' )
						: __( 'Load more', 'merodiet' ) }
				</Button>
			) }
		</>
	);
}

function chipLabel(
	food: FoodSearchResult,
	resolvingId: number | null
): string {
	if ( resolvingId === food.fdcId ) {
		return __( 'Adding…', 'merodiet' );
	}

	return food.dataType === 'Branded'
		? __( 'Branded', 'merodiet' )
		: __( 'USDA', 'merodiet' );
}

function CustomFoodSearch( { onResolve }: FoodSearchProps ) {
	const [ query, setQuery ] = useState( '' );

	const foods = useSelect( ( select ) => {
		const store = select(
			CUSTOM_FOODS_STORE
		) as unknown as CustomFoodsStoreSelectors;

		return store.getCustomFoods();
	}, [] );

	const filtered = query.trim()
		? foods.filter( ( food ) =>
				food.name.toLowerCase().includes( query.trim().toLowerCase() )
		  )
		: foods;

	const handleSelect = ( food: CustomFood ) => {
		onResolve( {
			id: food.id,
			source: 'custom',
			source_id: food.id,
			description: food.name,
			data_type: 'Custom',
			nutrients: food.nutrients,
		} );
	};

	return (
		<>
			<div className="merodiet-field" style={ { marginBottom: '12px' } }>
				<input
					type="text"
					value={ query }
					onChange={ ( event ) => setQuery( event.target.value ) }
					placeholder={ __(
						'Search your custom foods…',
						'merodiet'
					) }
				/>
			</div>

			{ filtered.length === 0 && (
				<p style={ { fontSize: '12.5px', color: 'var(--ink-muted)' } }>
					{ foods.length === 0
						? __(
								'No custom foods yet — add one from the Food database screen.',
								'merodiet'
						  )
						: __( 'No matches.', 'merodiet' ) }
				</p>
			) }

			{ filtered.map( ( food ) => (
				<button
					key={ food.id }
					className={ styles.result }
					onClick={ () => handleSelect( food ) }
				>
					<div>
						<div className={ styles.name }>{ food.name }</div>
					</div>
					<Chip tone="clay">{ __( 'Custom', 'merodiet' ) }</Chip>
				</button>
			) ) }
		</>
	);
}
