/**
 * API Helper Functions for Pi Datametrics API
 */

/**
 * Makes an authenticated API request
 * @param {string} endpoint - API endpoint
 * @param {Object} params - Query parameters
 * @return {Object} API response data
 */
function makeApiRequest(endpoint, params) {
  var accessToken = getValidAccessToken();
  var url = API_BASE_URL + endpoint;

  // Add query parameters
  if (params) {
    var queryString = Object.keys(params).map(function(key) {
      var value = params[key];
      if (Array.isArray(value)) {
        return value.map(function(v) {
          return encodeURIComponent(key + '[]') + '=' + encodeURIComponent(v);
        }).join('&');
      }
      return encodeURIComponent(key) + '=' + encodeURIComponent(value);
    }).join('&');

    url += '?' + queryString;
  }

  var options = {
    'method': 'get',
    'headers': {
      'Authorization': 'Bearer ' + accessToken
    },
    'muteHttpExceptions': true
  };

  try {
    var response = UrlFetchApp.fetch(url, options);
    var responseCode = response.getResponseCode();
    var responseText = response.getContentText();

    if (responseCode === 200) {
      var result = JSON.parse(responseText);

      // Check for API errors in meta
      if (result.meta && result.meta.errors) {
        throw new Error('API Error: ' + JSON.stringify(result.meta.errors));
      }

      return result.data || [];
    } else if (responseCode === 401) {
      // Token expired, try to refresh
      resetAuth();
      throw new Error('Authentication expired. Please reconnect the data source.');
    } else {
      throw new Error('API request failed with status ' + responseCode + ': ' + responseText);
    }
  } catch (e) {
    cc.newUserError()
      .setDebugText('Error fetching data from Pi Datametrics API: ' + e.message)
      .setText('Failed to fetch data. Please check your configuration and try again.')
      .throwException();
  }
}

/**
 * Gets list of accounts
 * @return {Array} List of accounts
 */
function getAccounts() {
  return makeApiRequest('/accounts');
}

/**
 * Gets list of workspaces for an account
 * @param {string} accountId - Account ID
 * @return {Array} List of workspaces
 */
function getWorkspaces(accountId) {
  return makeApiRequest('/accounts/' + accountId + '/workspaces');
}

/**
 * Gets list of search engines
 * @return {Array} List of search engines
 */
function getSearchEngines() {
  return makeApiRequest('/search-engines');
}

/**
 * Gets list of sites for a workspace
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @return {Array} List of sites
 */
function getSites(accountId, workspaceId) {
  return makeApiRequest('/accounts/' + accountId + '/workspaces/' + workspaceId + '/sites');
}

/**
 * Gets workspace details
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @return {Object} Workspace details
 */
function getWorkspaceDetails(accountId, workspaceId) {
  return makeApiRequest('/accounts/' + accountId + '/workspaces/' + workspaceId);
}

/**
 * Formats date based on workspace tracking frequency
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} frequency - Tracking frequency (daily, weekly, monthly)
 * @return {string} Formatted date
 */
function formatDateForFrequency(date, frequency) {
  var dateObj = new Date(date);

  switch(frequency) {
    case 'daily':
      return Utilities.formatDate(dateObj, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    case 'weekly':
      // Calculate week number
      var onejan = new Date(dateObj.getFullYear(), 0, 1);
      var week = Math.ceil((((dateObj - onejan) / 86400000) + onejan.getDay() + 1) / 7);
      return Utilities.formatDate(dateObj, Session.getScriptTimeZone(), 'yyyy') + '-W' +
             (week < 10 ? '0' + week : week);
    case 'monthly':
      return Utilities.formatDate(dateObj, Session.getScriptTimeZone(), 'yyyy-MM');
    default:
      return date;
  }
}

/**
 * Gets bulk search results data
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @param {string} searchEngineId - Search Engine ID
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Object} request - Full request object
 * @return {Array} Formatted data rows
 */
function getBulkSearchResultsData(accountId, workspaceId, searchEngineId, date, request) {
  // Get workspace details to determine tracking frequency
  var workspace = getWorkspaceDetails(accountId, workspaceId);
  var formattedDate = formatDateForFrequency(date, workspace.trackingFrequency || 'daily');

  var params = {
    'search-engine-id': searchEngineId,
    'period': formattedDate,
    'number-of-results': 100
  };

  var endpoint = '/accounts/' + accountId + '/workspaces/' + workspaceId + '/search-data/bulk-search-results';
  var data = makeApiRequest(endpoint, params);

  // Transform data into flat rows
  var rows = [];
  data.forEach(function(termData) {
    var searchTerm = termData.searchTerm;
    var tracked = termData.tracked || false;

    if (termData.results && termData.results.length > 0) {
      termData.results.forEach(function(result) {
        rows.push({
          searchTerm: searchTerm,
          url: result.url || '',
          feature: result.feature || '',
          title: result.title || '',
          position: result.position || 0,
          date: date.replace(/-/g, ''),
          tracked: tracked
        });
      });
    } else {
      // Add row even if no results
      rows.push({
        searchTerm: searchTerm,
        url: '',
        feature: '',
        title: '',
        position: 0,
        date: date.replace(/-/g, ''),
        tracked: tracked
      });
    }
  });

  return rows;
}

/**
 * Gets search volume data
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @param {string} startDate - Start date in YYYY-MM-DD format
 * @param {string} endDate - End date in YYYY-MM-DD format
 * @param {Object} request - Full request object
 * @return {Array} Formatted data rows
 */
function getSearchVolumeData(accountId, workspaceId, startDate, endDate, request) {
  // Format dates to monthly periods
  var startPeriod = startDate.substring(0, 7); // YYYY-MM
  var endPeriod = endDate.substring(0, 7);     // YYYY-MM

  var params = {
    'start-period': startPeriod,
    'end-period': endPeriod
  };

  var endpoint = '/accounts/' + accountId + '/workspaces/' + workspaceId + '/volume-data/bulk-search-volume';
  var data = makeApiRequest(endpoint, params);

  // Transform data into flat rows
  var rows = [];
  data.forEach(function(termData) {
    if (termData.status === 'available' && termData['monthly-volume']) {
      Object.keys(termData['monthly-volume']).forEach(function(period) {
        rows.push({
          searchTerm: termData['search-term'],
          searchVolume: termData['monthly-volume'][period] || 0,
          cpc: termData.cpc || 0,
          competition: termData.competition || 0,
          currency: termData.currency || 'USD',
          status: termData.status,
          period: period.replace(/-/g, '')
        });
      });
    }
  });

  return rows;
}

/**
 * Gets visibility index data
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Object} request - Full request object
 * @return {Array} Formatted data rows
 */
function getVisibilityIndexData(accountId, workspaceId, date, request) {
  // First get list of visibility indexes
  var endpoint = '/accounts/' + accountId + '/workspaces/' + workspaceId + '/visibility-indexes';
  var indexes = makeApiRequest(endpoint);

  if (!indexes || indexes.length === 0) {
    return [];
  }

  // Get workspace details to determine tracking frequency
  var workspace = getWorkspaceDetails(accountId, workspaceId);
  var formattedDate = formatDateForFrequency(date, workspace.trackingFrequency || 'daily');

  // Get data for the first visibility index
  var indexId = indexes[0].id;
  var params = {
    'period': formattedDate
  };

  endpoint = '/accounts/' + accountId + '/workspaces/' + workspaceId +
             '/visibility-indexes/' + indexId + '/site-scores';
  var data = makeApiRequest(endpoint, params);

  // Transform data into rows
  var rows = [];
  data.forEach(function(siteData) {
    rows.push({
      siteId: siteData['site-id'] || '',
      visibility: siteData.visibility || 0,
      movement: siteData.movement || 0,
      volatility: siteData.volatility || 0,
      date: date.replace(/-/g, '')
    });
  });

  return rows;
}

/**
 * Gets returning site URLs data
 * @param {string} accountId - Account ID
 * @param {string} workspaceId - Workspace ID
 * @param {string} searchEngineId - Search Engine ID
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Object} request - Full request object
 * @return {Array} Formatted data rows
 */
function getReturningSiteUrlsData(accountId, workspaceId, searchEngineId, date, request) {
  // Get list of sites first
  var sites = getSites(accountId, workspaceId);

  if (!sites || sites.length === 0) {
    return [];
  }

  // Get workspace details to determine tracking frequency
  var workspace = getWorkspaceDetails(accountId, workspaceId);
  var formattedDate = formatDateForFrequency(date, workspace.trackingFrequency || 'daily');

  // Get data for the first site
  var siteId = sites[0].id;
  var params = {
    'site-id': siteId,
    'search-engine-id': searchEngineId,
    'period': formattedDate
  };

  var endpoint = '/accounts/' + accountId + '/workspaces/' + workspaceId + '/search-data/returning-site-urls';
  var data = makeApiRequest(endpoint, params);

  // Transform data into flat rows
  var rows = [];
  data.forEach(function(urlData) {
    var url = urlData.url;
    if (urlData.results && urlData.results.length > 0) {
      urlData.results.forEach(function(result) {
        rows.push({
          url: url,
          searchTerm: result.searchTerm || '',
          position: result.position || 0,
          feature: result.feature || '',
          title: result.title || '',
          date: date.replace(/-/g, '')
        });
      });
    }
  });

  return rows;
}
