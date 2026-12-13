import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AutotouchApi implements ICredentialType {
	name = 'autotouchApi';

	displayName = 'Autotouch API';

	icon: Icon = {
		light: 'file:../nodes/Autotouch/autotouch.svg',
		dark: 'file:../nodes/Autotouch/autotouch.dark.svg',
	};

	documentationUrl = 'https://www.autotouch.ai/docs/api';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Scoped Developer API Key from Autotouch (Settings → Developer API Keys)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://app.autotouch.ai/api',
			url: '/auth/check',
			method: 'GET',
		},
	};
}
