import type { ProviderActions } from './providers/providerActions';
import type { ProviderControls } from './providers/providerControls';
import type { ProviderDisplay } from './providers/providerDisplay';
import type { ProviderParameters } from './providers/providerParameters';
import type { ProviderShortcuts } from './providers/providerShortcuts';
import type { ProviderTimer } from './providers/providerTimer';

export type LibreReaderProviders = {
	actions: ProviderActions;
	controls: ProviderControls;
	display: ProviderDisplay;
	parameters: ProviderParameters;
	shortcuts: ProviderShortcuts;
	timer: ProviderTimer;
};
