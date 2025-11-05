/**
 * Pi Datametrics Looker Studio Connector
 *
 * This connector allows you to fetch data from Pi Datametrics API
 * into Google Looker Studio for visualization and reporting.
 */

// Configuration constants
var API_BASE_URL = 'https://app.pi-datametrics.com/api';
var AUTH_URL = 'https://app.pi-datametrics.com/api/auth';
var AUTHORIZE_URL = 'https://app.pi-datametrics.com/api-admin/authorise';

/**
 * Returns the authentication method required by the connector
 * @return {Object} Authentication configuration
 */
function getAuthType() {
  var response = {
    type: 'OAUTH2'
  };
  return response;
}

/**
 * Checks if the current user is an admin
 * @return {boolean}
 */
function isAdminUser() {
  return false;
}

/**
 * Returns the configuration fields for the connector
 * @param {Object} request - Configuration request
 * @return {Object} Configuration object
 */
function getConfig(request) {
  var config = cc.getConfig();

  config.newInfo()
    .setId('instructions')
    .setText('Configure your Pi Datametrics data source. First select an account, then a workspace, and finally the type of data you want to retrieve.');

  // Account selection
  if (request.configParams === undefined || !request.configParams.account) {
    config.newSelectSingle()
      .setId('account')
      .setName('Account')
      .setHelpText('Select the Pi Datametrics account')
      .setIsDynamic(true);
  } else {
    config.newInfo()
      .setId('accountSelected')
      .setText('Account: ' + request.configParams.account);

    // Workspace selection
    if (!request.configParams.workspace) {
      config.newSelectSingle()
        .setId('workspace')
        .setName('Workspace')
        .setHelpText('Select a workspace from your account')
        .setIsDynamic(true);
    } else {
      config.newInfo()
        .setId('workspaceSelected')
        .setText('Workspace: ' + request.configParams.workspace);

      // Data type selection
      config.newSelectSingle()
        .setId('dataType')
        .setName('Data Type')
        .setHelpText('Select the type of data to retrieve')
        .addOption(config.newOptionBuilder()
          .setLabel('Bulk Search Results')
          .setValue('bulk_search_results'))
        .addOption(config.newOptionBuilder()
          .setLabel('Search Volume Data')
          .setValue('search_volume'))
        .addOption(config.newOptionBuilder()
          .setLabel('Visibility Index Site Scores')
          .setValue('visibility_index'))
        .addOption(config.newOptionBuilder()
          .setLabel('Returning Site URLs')
          .setValue('returning_site_urls'))
        .setAllowOverride(true);

      // Search Engine selection
      config.newSelectSingle()
        .setId('searchEngine')
        .setName('Search Engine')
        .setHelpText('Select search engine')
        .setIsDynamic(true)
        .setAllowOverride(true);

      // Date range
      config.newInfo()
        .setId('dateInfo')
        .setText('Date will be automatically determined based on your report date range');
    }
  }

  config.setDateRangeRequired(true);

  return config.build();
}

/**
 * Builds dynamic select options based on current configuration
 * @param {Object} request - Configuration request
 * @return {Object} Dynamic options
 */
function getDynamicConfig(request) {
  var configParams = request.configParams;
  var response = {
    schema: []
  };

  if (!configParams.account) {
    // Return account list
    var accounts = getAccounts();
    var accountOptions = accounts.map(function(account) {
      return {
        label: account.name,
        value: account.id.toString()
      };
    });

    response = {
      schema: [{
        name: 'account',
        label: 'Account',
        type: 'SELECT_SINGLE',
        options: accountOptions
      }]
    };
  } else if (!configParams.workspace) {
    // Return workspace list
    var workspaces = getWorkspaces(configParams.account);
    var workspaceOptions = workspaces.map(function(workspace) {
      return {
        label: workspace.name,
        value: workspace.id.toString()
      };
    });

    response = {
      schema: [{
        name: 'workspace',
        label: 'Workspace',
        type: 'SELECT_SINGLE',
        options: workspaceOptions
      }]
    };
  } else if (!configParams.searchEngine) {
    // Return search engine list
    var searchEngines = getSearchEngines();
    var searchEngineOptions = searchEngines.map(function(engine) {
      return {
        label: engine.name,
        value: engine.id.toString()
      };
    });

    response = {
      schema: [{
        name: 'searchEngine',
        label: 'Search Engine',
        type: 'SELECT_SINGLE',
        options: searchEngineOptions
      }]
    };
  }

  return response;
}

/**
 * Returns the schema for the selected data type
 * @param {Object} request - Schema request
 * @return {Object} Schema object
 */
function getSchema(request) {
  var dataType = request.configParams.dataType;
  var schema = [];

  switch(dataType) {
    case 'bulk_search_results':
      schema = getBulkSearchResultsSchema();
      break;
    case 'search_volume':
      schema = getSearchVolumeSchema();
      break;
    case 'visibility_index':
      schema = getVisibilityIndexSchema();
      break;
    case 'returning_site_urls':
      schema = getReturningSiteUrlsSchema();
      break;
    default:
      schema = getBulkSearchResultsSchema();
  }

  return {schema: schema};
}

/**
 * Fetches data from Pi Datametrics API
 * @param {Object} request - Data request
 * @return {Object} Data object
 */
function getData(request) {
  var dataType = request.configParams.dataType;
  var accountId = request.configParams.account;
  var workspaceId = request.configParams.workspace;
  var searchEngineId = request.configParams.searchEngine;

  // Parse date range
  var startDate = request.dateRange.startDate;
  var endDate = request.dateRange.endDate;

  var data;
  var schema;

  switch(dataType) {
    case 'bulk_search_results':
      data = getBulkSearchResultsData(accountId, workspaceId, searchEngineId, endDate, request);
      schema = getBulkSearchResultsSchema();
      break;
    case 'search_volume':
      data = getSearchVolumeData(accountId, workspaceId, startDate, endDate, request);
      schema = getSearchVolumeSchema();
      break;
    case 'visibility_index':
      data = getVisibilityIndexData(accountId, workspaceId, endDate, request);
      schema = getVisibilityIndexSchema();
      break;
    case 'returning_site_urls':
      data = getReturningSiteUrlsData(accountId, workspaceId, searchEngineId, endDate, request);
      schema = getReturningSiteUrlsSchema();
      break;
    default:
      data = [];
      schema = getBulkSearchResultsSchema();
  }

  // Filter schema based on requested fields
  var requestedFieldIds = request.fields.map(function(field) {
    return field.name;
  });

  var filteredSchema = schema.filter(function(field) {
    return requestedFieldIds.indexOf(field.name) >= 0;
  });

  // Format data rows
  var rows = data.map(function(row) {
    var values = [];
    requestedFieldIds.forEach(function(fieldId) {
      values.push(row[fieldId] || '');
    });
    return {values: values};
  });

  return {
    schema: filteredSchema,
    rows: rows
  };
}

/**
 * Schema definitions for different data types
 */

function getBulkSearchResultsSchema() {
  var fields = cc.getFields();
  var types = cc.FieldType;

  fields.newDimension()
    .setId('searchTerm')
    .setName('Search Term')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('url')
    .setName('URL')
    .setType(types.URL);

  fields.newDimension()
    .setId('feature')
    .setName('SERP Feature')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('title')
    .setName('Title')
    .setType(types.TEXT);

  fields.newMetric()
    .setId('position')
    .setName('Position')
    .setType(types.NUMBER);

  fields.newDimension()
    .setId('date')
    .setName('Date')
    .setType(types.YEAR_MONTH_DAY);

  fields.newMetric()
    .setId('tracked')
    .setName('Tracked')
    .setType(types.BOOLEAN);

  return fields.build();
}

function getSearchVolumeSchema() {
  var fields = cc.getFields();
  var types = cc.FieldType;

  fields.newDimension()
    .setId('searchTerm')
    .setName('Search Term')
    .setType(types.TEXT);

  fields.newMetric()
    .setId('searchVolume')
    .setName('Search Volume')
    .setType(types.NUMBER);

  fields.newMetric()
    .setId('cpc')
    .setName('CPC')
    .setType(types.CURRENCY_USD);

  fields.newMetric()
    .setId('competition')
    .setName('Competition')
    .setType(types.NUMBER);

  fields.newDimension()
    .setId('currency')
    .setName('Currency')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('status')
    .setName('Status')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('period')
    .setName('Period')
    .setType(types.YEAR_MONTH);

  return fields.build();
}

function getVisibilityIndexSchema() {
  var fields = cc.getFields();
  var types = cc.FieldType;

  fields.newDimension()
    .setId('siteId')
    .setName('Site ID')
    .setType(types.TEXT);

  fields.newMetric()
    .setId('visibility')
    .setName('Visibility')
    .setType(types.NUMBER);

  fields.newMetric()
    .setId('movement')
    .setName('Movement')
    .setType(types.NUMBER);

  fields.newMetric()
    .setId('volatility')
    .setName('Volatility')
    .setType(types.NUMBER);

  fields.newDimension()
    .setId('date')
    .setName('Date')
    .setType(types.YEAR_MONTH_DAY);

  return fields.build();
}

function getReturningSiteUrlsSchema() {
  var fields = cc.getFields();
  var types = cc.FieldType;

  fields.newDimension()
    .setId('url')
    .setName('URL')
    .setType(types.URL);

  fields.newDimension()
    .setId('searchTerm')
    .setName('Search Term')
    .setType(types.TEXT);

  fields.newMetric()
    .setId('position')
    .setName('Position')
    .setType(types.NUMBER);

  fields.newDimension()
    .setId('feature')
    .setName('SERP Feature')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('title')
    .setName('Title')
    .setType(types.TEXT);

  fields.newDimension()
    .setId('date')
    .setName('Date')
    .setType(types.YEAR_MONTH_DAY);

  return fields.build();
}

/**
 * Global connector object
 */
var cc = DataStudioApp.createCommunityConnector();
