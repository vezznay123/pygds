/**
 * OAuth2 Authentication Functions for Pi Datametrics API
 */

/**
 * Returns the OAuth2 service
 * @return {OAuth2.Service} OAuth2 service
 */
function getOAuthService() {
  var scriptProperties = PropertiesService.getScriptProperties();
  var clientId = scriptProperties.getProperty('CLIENT_ID');
  var clientSecret = scriptProperties.getProperty('CLIENT_SECRET');

  return OAuth2.createService('piDatametrics')
    .setAuthorizationBaseUrl(AUTHORIZE_URL)
    .setTokenUrl(AUTH_URL)
    .setClientId(clientId)
    .setClientSecret(clientSecret)
    .setCallbackFunction('authCallback')
    .setPropertyStore(PropertiesService.getUserProperties())
    .setScope('') // Pi Datametrics doesn't use scopes
    .setParam('response_type', 'code')
    .setParam('grant_type', 'authorization_code');
}

/**
 * Handles the OAuth2 callback
 * @param {Object} request - The callback request
 * @return {HtmlOutput} HTML output
 */
function authCallback(request) {
  var service = getOAuthService();
  var authorized = service.handleCallback(request);

  if (authorized) {
    return HtmlService.createHtmlOutput('Success! You can close this tab and return to Looker Studio.');
  } else {
    return HtmlService.createHtmlOutput('Authorization failed. Please try again.');
  }
}

/**
 * Checks if the service is authorized
 * @return {boolean} True if authorized
 */
function isAuthValid() {
  var service = getOAuthService();
  return service.hasAccess();
}

/**
 * Resets the OAuth2 service
 */
function resetAuth() {
  var service = getOAuthService();
  service.reset();
}

/**
 * Gets the 3P authorization URLs for OAuth2
 * @return {string} Authorization URL
 */
function get3PAuthorizationUrls() {
  var service = getOAuthService();
  return service.getAuthorizationUrl();
}

/**
 * Gets the access token for API requests
 * @return {string} Access token
 */
function getAccessToken() {
  var service = getOAuthService();

  if (!service.hasAccess()) {
    throw new Error('User is not authenticated. Please authorize the connector.');
  }

  return service.getAccessToken();
}

/**
 * Alternative: Client Credentials flow for personal use
 * This can be used if you want to set up credentials directly
 * @return {string} Access token
 */
function getClientCredentialsToken() {
  var scriptProperties = PropertiesService.getScriptProperties();
  var clientId = scriptProperties.getProperty('CLIENT_ID');
  var clientSecret = scriptProperties.getProperty('CLIENT_SECRET');

  var payload = {
    'client_id': clientId,
    'client_secret': clientSecret,
    'grant_type': 'client_credentials'
  };

  var options = {
    'method': 'post',
    'payload': payload,
    'muteHttpExceptions': true
  };

  try {
    var response = UrlFetchApp.fetch(AUTH_URL, options);
    var result = JSON.parse(response.getContentText());

    if (result.access_token) {
      // Store token with expiration
      var userProperties = PropertiesService.getUserProperties();
      userProperties.setProperty('ACCESS_TOKEN', result.access_token);
      userProperties.setProperty('TOKEN_EXPIRES', Date.now() + (3600 * 1000)); // 1 hour

      return result.access_token;
    } else {
      throw new Error('Failed to obtain access token: ' + response.getContentText());
    }
  } catch (e) {
    throw new Error('Authentication failed: ' + e.message);
  }
}

/**
 * Gets a valid access token, refreshing if necessary
 * @return {string} Access token
 */
function getValidAccessToken() {
  var userProperties = PropertiesService.getUserProperties();
  var token = userProperties.getProperty('ACCESS_TOKEN');
  var expires = userProperties.getProperty('TOKEN_EXPIRES');

  // Check if token exists and is not expired
  if (token && expires && Date.now() < parseInt(expires)) {
    return token;
  }

  // Try OAuth2 first
  try {
    return getAccessToken();
  } catch (e) {
    // Fall back to client credentials
    return getClientCredentialsToken();
  }
}
