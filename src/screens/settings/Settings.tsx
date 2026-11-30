import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';
import Panel, { PanelBody, PanelHead } from '../../components/ui/Panel';
import Button from '../../components/ui/Button';
import EmailTab from './EmailTab';
import { errorMessage, toast } from '../../utils/toast';
import styles from './Settings.module.css';

interface UsdaKeyState {
	is_set: boolean;
	masked: string | null;
}

interface DataRetentionState {
	delete_on_uninstall: boolean;
}

type SettingsTab = 'general' | 'email';

export default function Settings() {
	const [ activeTab, setActiveTab ] = useState< SettingsTab >( 'general' );
	const [ keyState, setKeyState ] = useState< UsdaKeyState | null >( null );
	const [ isReplacing, setIsReplacing ] = useState( false );
	const [ apiKeyInput, setApiKeyInput ] = useState( '' );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ retention, setRetention ] = useState< DataRetentionState | null >(
		null
	);
	const [ isSavingRetention, setIsSavingRetention ] = useState( false );

	useEffect( () => {
		apiFetch< DataRetentionState >( {
			path: '/merodiet/v1/settings/data-retention',
		} ).then( setRetention );
	}, [] );

	const handleRetentionChange = async ( deleteOnUninstall: boolean ) => {
		setIsSavingRetention( true );

		try {
			const result = await apiFetch< DataRetentionState >( {
				path: '/merodiet/v1/settings/data-retention',
				method: 'PUT',
				data: { delete_on_uninstall: deleteOnUninstall },
			} );

			setRetention( result );
			toast.success( __( 'Data setting saved.', 'merodiet' ) );
		} catch ( error ) {
			toast.error(
				errorMessage(
					error,
					__( 'Could not save the data setting.', 'merodiet' )
				)
			);
		} finally {
			setIsSavingRetention( false );
		}
	};

	useEffect( () => {
		apiFetch< UsdaKeyState >( {
			path: '/merodiet/v1/settings/usda-key',
		} ).then( setKeyState );
	}, [] );

	const handleSave = async ( event: React.FormEvent ) => {
		event.preventDefault();
		setIsSaving( true );

		try {
			const result = await apiFetch< UsdaKeyState >( {
				path: '/merodiet/v1/settings/usda-key',
				method: 'PUT',
				data: { api_key: apiKeyInput },
			} );

			setKeyState( result );
			setIsReplacing( false );
			setApiKeyInput( '' );
			toast.success( __( 'USDA API key saved.', 'merodiet' ) );
		} catch ( error ) {
			toast.error(
				errorMessage(
					error,
					__( 'Could not save the USDA API key.', 'merodiet' )
				)
			);
		} finally {
			setIsSaving( false );
		}
	};

	return (
		<>
			<div className="merodiet-topbar">
				<h1>{ __( 'Settings', 'merodiet' ) }</h1>
			</div>

			<div className={ styles.tabs }>
				<button
					className={ `${ styles.tab } ${
						'general' === activeTab ? styles.isActive : ''
					}` }
					onClick={ () => setActiveTab( 'general' ) }
				>
					{ __( 'General', 'merodiet' ) }
				</button>
				<button
					className={ `${ styles.tab } ${
						'email' === activeTab ? styles.isActive : ''
					}` }
					onClick={ () => setActiveTab( 'email' ) }
				>
					{ __( 'Email', 'merodiet' ) }
				</button>
			</div>

			{ 'general' === activeTab && (
				<Panel>
					<PanelHead>
						<h3>{ __( 'USDA FoodData Central', 'merodiet' ) }</h3>
					</PanelHead>
					<PanelBody>
						<p
							style={ {
								color: 'var(--ink-muted)',
								marginTop: 0,
							} }
						>
							{ __(
								'Optional — this key lets Simple Diet Plan search the full USDA FoodData Central database. Without one, search uses a built-in set of common foods. Get a free key at api.data.gov/signup.',
								'merodiet'
							) }
						</p>

						{ null === keyState && (
							<p>{ __( 'Loading…', 'merodiet' ) }</p>
						) }

						{ null !== keyState && ! isReplacing && (
							<div
								style={ {
									display: 'flex',
									alignItems: 'center',
									gap: '12px',
								} }
							>
								{ keyState.is_set ? (
									<span className="merodiet-mono">
										{ keyState.masked }
									</span>
								) : (
									<span
										style={ { color: 'var(--ink-muted)' } }
									>
										{ __( 'No key set', 'merodiet' ) }
									</span>
								) }
								<Button
									variant="ghost"
									onClick={ () => setIsReplacing( true ) }
								>
									{ keyState.is_set
										? __( 'Replace key', 'merodiet' )
										: __( 'Add key', 'merodiet' ) }
								</Button>
							</div>
						) }

						{ null !== keyState && isReplacing && (
							<form
								onSubmit={ handleSave }
								style={ {
									display: 'flex',
									gap: '10px',
									alignItems: 'flex-end',
								} }
							>
								<div
									className="merodiet-field"
									style={ { flex: 1, marginBottom: 0 } }
								>
									<label htmlFor="merodiet-usda-key">
										{ __( 'USDA API key', 'merodiet' ) }
									</label>
									<input
										id="merodiet-usda-key"
										type="text"
										value={ apiKeyInput }
										onChange={ ( event ) =>
											setApiKeyInput( event.target.value )
										}
										required
									/>
								</div>
								<Button
									variant="primary"
									type="submit"
									disabled={ isSaving }
								>
									{ __( 'Save', 'merodiet' ) }
								</Button>
								<Button
									variant="ghost"
									type="button"
									disabled={ isSaving }
									onClick={ () => {
										setIsReplacing( false );
										setApiKeyInput( '' );
									} }
								>
									{ __( 'Cancel', 'merodiet' ) }
								</Button>
							</form>
						) }
					</PanelBody>
				</Panel>
			) }

			{ 'general' === activeTab && (
				<Panel>
					<PanelHead>
						<h3>{ __( 'Data on uninstall', 'merodiet' ) }</h3>
					</PanelHead>
					<PanelBody>
						<p
							style={ {
								color: 'var(--ink-muted)',
								marginTop: 0,
							} }
						>
							{ __(
								'By default your clients, plans, logs and measurements are kept when you delete the plugin. Turn this on to permanently remove all Simple Diet Plan data when the plugin is deleted.',
								'merodiet'
							) }
						</p>
						<label
							htmlFor="merodiet-delete-on-uninstall"
							style={ {
								display: 'flex',
								alignItems: 'center',
								gap: '8px',
							} }
						>
							<input
								id="merodiet-delete-on-uninstall"
								type="checkbox"
								checked={ !! retention?.delete_on_uninstall }
								disabled={
									null === retention || isSavingRetention
								}
								onChange={ ( event ) =>
									handleRetentionChange(
										event.target.checked
									)
								}
							/>
							{ __(
								'Delete all Simple Diet Plan data when the plugin is deleted',
								'merodiet'
							) }
						</label>
					</PanelBody>
				</Panel>
			) }

			{ 'email' === activeTab && <EmailTab /> }
		</>
	);
}
