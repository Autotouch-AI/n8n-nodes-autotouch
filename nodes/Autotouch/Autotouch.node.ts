import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeProperties,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://app.autotouch.ai/api';

const leadStatusOptions = [
	{ name: 'Bad Data', value: 'bad_data' },
	{ name: 'Contacting', value: 'contacting' },
	{ name: 'Converted', value: 'converted' },
	{ name: 'Customer', value: 'customer' },
	{ name: 'Do Not Contact', value: 'do_not_contact' },
	{ name: 'New', value: 'new' },
	{ name: 'Nurture', value: 'nurture' },
	{ name: 'Qualified', value: 'qualified' },
	{ name: 'Unqualified', value: 'unqualified' },
];

const leadAdditionalFields: INodeProperties[] = [
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Company Domain',
		name: 'company_domain',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Company Name',
		name: 'company_name',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Country',
		name: 'country',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@company.com',
		default: '',
	},
	{
		displayName: 'First Name',
		name: 'first_name',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Job Title',
		name: 'title',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Last Name',
		name: 'last_name',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Lead Status',
		name: 'lead_status',
		type: 'options',
		options: leadStatusOptions,
		default: 'new',
	},
	{
		displayName: 'LinkedIn URL',
		name: 'linkedin_url',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Notes',
		name: 'notes',
		type: 'string',
		typeOptions: { rows: 3 },
		default: '',
	},
	{
		displayName: 'Phone Number',
		name: 'phone_number',
		type: 'string',
		default: '',
	},
	{
		displayName: 'State',
		name: 'state',
		type: 'string',
		default: '',
	},
];

const companyAdditionalFields: INodeProperties[] = [
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Country',
		name: 'country',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Domain',
		name: 'domain',
		type: 'string',
		placeholder: 'acme.com',
		default: '',
	},
	{
		displayName: 'Employee Count',
		name: 'employee_count',
		type: 'number',
		default: 0,
	},
	{
		displayName: 'Industry',
		name: 'industry',
		type: 'string',
		default: '',
	},
	{
		displayName: 'LinkedIn URL',
		name: 'linkedin_url',
		type: 'string',
		default: '',
	},
	{
		displayName: 'Phone',
		name: 'phone',
		type: 'string',
		default: '',
	},
	{
		displayName: 'State',
		name: 'state',
		type: 'string',
		default: '',
	},
];

function stripEmpty(obj: IDataObject): IDataObject {
	const cleaned: IDataObject = {};
	for (const [key, value] of Object.entries(obj)) {
		if (value !== undefined && value !== null && value !== '') {
			cleaned[key] = value;
		}
	}
	return cleaned;
}

async function autotouchApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body?: IDataObject,
): Promise<IDataObject> {
	const options: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${endpoint}`,
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		json: true,
	};

	if (body !== undefined) {
		options.body = body;
	}

	return (await this.helpers.httpRequestWithAuthentication.call(
		this,
		'autotouchApi',
		options,
	)) as IDataObject;
}

export class Autotouch implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Autotouch',
		name: 'autotouch',
		icon: { light: 'file:autotouch.svg', dark: 'file:autotouch.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Manage B2B leads and companies in Autotouch',
		defaults: {
			name: 'Autotouch',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'autotouchApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Company',
						value: 'company',
					},
					{
						name: 'Lead',
						value: 'lead',
					},
				],
				default: 'lead',
			},

			// Lead Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['lead'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new lead',
						action: 'Create a lead',
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a lead by ID',
						action: 'Delete a lead',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a lead by ID',
						action: 'Get a lead',
					},
					{
						name: 'Get Many',
						value: 'getAll',
						description: 'Search and retrieve many leads',
						action: 'Get many leads',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a lead by ID',
						action: 'Update a lead',
					},
				],
				default: 'getAll',
			},

			// Company Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['company'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a new company',
						action: 'Create a company',
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a company by ID',
						action: 'Delete a company',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a company by ID',
						action: 'Get a company',
					},
					{
						name: 'Get Many',
						value: 'getAll',
						description: 'Search and retrieve many companies',
						action: 'Get many companies',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a company by ID',
						action: 'Update a company',
					},
				],
				default: 'getAll',
			},

			// Lead: ID field (get, update, delete)
			{
				displayName: 'Lead ID',
				name: 'leadId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['get', 'update', 'delete'],
					},
				},
				description: 'Unique identifier of the lead',
			},

			// Lead: Create fields
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['create'],
					},
				},
				options: leadAdditionalFields,
			},

			// Lead: Update fields
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['update'],
					},
				},
				options: leadAdditionalFields,
			},

			// Lead: Get Many fields
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 100,
				},
				default: 50,
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['getAll'],
					},
				},
				description: 'Max number of results to return',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['lead'],
						operation: ['getAll'],
					},
				},
				options: [
					{
						displayName: 'Cursor',
						name: 'cursor',
						type: 'string',
						default: '',
						description: 'Optional pagination cursor from a previous query',
					},
					{
						displayName: 'Search Query',
						name: 'search',
						type: 'string',
						default: '',
						description: 'Optional text query matching name, email, title, or company',
					},
				],
			},

			// Company: ID field (get, update, delete)
			{
				displayName: 'Company ID',
				name: 'companyId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['get', 'update', 'delete'],
					},
				},
				description: 'Unique identifier of the company',
			},

			// Company: Create fields
			{
				displayName: 'Company Name',
				name: 'name',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['create'],
					},
				},
				description: 'Name of the company',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['create'],
					},
				},
				options: companyAdditionalFields,
			},

			// Company: Update fields
			{
				displayName: 'Update Fields',
				name: 'updateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['update'],
					},
				},
				options: [
					{
						displayName: 'Company Name',
						name: 'name',
						type: 'string',
						default: '',
					},
					...companyAdditionalFields.filter((f) => f.name !== 'domain'),
				],
			},

			// Company: Get Many fields
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 100,
				},
				default: 50,
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['getAll'],
					},
				},
				description: 'Max number of results to return',
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['company'],
						operation: ['getAll'],
					},
				},
				options: [
					{
						displayName: 'Cursor',
						name: 'cursor',
						type: 'string',
						default: '',
						description: 'Optional pagination cursor from a previous query',
					},
					{
						displayName: 'Qualified Only',
						name: 'qualifiedOnly',
						type: 'boolean',
						default: false,
						description: 'Whether to return only qualified companies',
					},
					{
						displayName: 'Search Query',
						name: 'search',
						type: 'string',
						default: '',
						description: 'Optional text query matching company name or domain',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				if (resource === 'lead') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter(
							'additionalFields',
							i,
						) as IDataObject;
						const body = stripEmpty(additionalFields);
						const response = await autotouchApiRequest.call(this, 'POST', '/leads/', body);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'get') {
						const leadId = this.getNodeParameter('leadId', i) as string;
						const response = await autotouchApiRequest.call(
							this,
							'GET',
							`/leads/${encodeURIComponent(leadId)}`,
						);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'update') {
						const leadId = this.getNodeParameter('leadId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body = stripEmpty(updateFields);
						const response = await autotouchApiRequest.call(
							this,
							'PUT',
							`/leads/${encodeURIComponent(leadId)}`,
							body,
						);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'delete') {
						const leadId = this.getNodeParameter('leadId', i) as string;
						const response = await autotouchApiRequest.call(this, 'POST', '/leads/delete', {
							selection: { mode: 'ids', ids: [leadId] },
						});
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'getAll') {
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalOptions = this.getNodeParameter(
							'additionalOptions',
							i,
						) as IDataObject;
						const pagination: IDataObject = { limit };
						if (additionalOptions.cursor) {
							pagination.cursor = additionalOptions.cursor;
						}
						const body: IDataObject = { pagination };
						if (additionalOptions.search) {
							body.search = additionalOptions.search;
						}
						const response = await autotouchApiRequest.call(this, 'POST', '/leads/query', body);
						const leads = (response.leads as IDataObject[] | undefined) ?? [];
						for (const lead of leads) {
							returnData.push({ json: lead, pairedItem: { item: i } });
						}
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`Unsupported lead operation: ${operation}`,
							{ itemIndex: i },
						);
					}
				} else if (resource === 'company') {
					if (operation === 'create') {
						const name = this.getNodeParameter('name', i) as string;
						const additionalFields = this.getNodeParameter(
							'additionalFields',
							i,
						) as IDataObject;
						const body = stripEmpty({ name, ...additionalFields });
						const response = await autotouchApiRequest.call(this, 'POST', '/companies/', body);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'get') {
						const companyId = this.getNodeParameter('companyId', i) as string;
						const response = await autotouchApiRequest.call(
							this,
							'GET',
							`/companies/${encodeURIComponent(companyId)}`,
						);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'update') {
						const companyId = this.getNodeParameter('companyId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body = stripEmpty(updateFields);
						const response = await autotouchApiRequest.call(
							this,
							'PATCH',
							`/companies/${encodeURIComponent(companyId)}`,
							body,
						);
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'delete') {
						const companyId = this.getNodeParameter('companyId', i) as string;
						const response = await autotouchApiRequest.call(this, 'POST', '/companies/delete', {
							selection: { mode: 'ids', ids: [companyId] },
						});
						returnData.push({ json: response, pairedItem: { item: i } });
					} else if (operation === 'getAll') {
						const limit = this.getNodeParameter('limit', i) as number;
						const additionalOptions = this.getNodeParameter(
							'additionalOptions',
							i,
						) as IDataObject;
						const body: IDataObject = {
							qualified_only: Boolean(additionalOptions.qualifiedOnly),
							limit,
						};
						if (additionalOptions.search) {
							body.search = additionalOptions.search;
						}
						if (additionalOptions.cursor) {
							body.cursor = additionalOptions.cursor;
						}
						const response = await autotouchApiRequest.call(
							this,
							'POST',
							'/companies/query',
							body,
						);
						const companies = (response.companies as IDataObject[] | undefined) ?? [];
						for (const company of companies) {
							returnData.push({ json: company, pairedItem: { item: i } });
						}
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`Unsupported company operation: ${operation}`,
							{ itemIndex: i },
						);
					}
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported resource: ${resource}`, {
						itemIndex: i,
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error instanceof Error ? error.message : String(error) },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
